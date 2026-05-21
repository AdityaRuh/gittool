#!/usr/bin/env bash
set -euo pipefail

INPUT_FILE="${INPUT_FILE:-/dev/stdin}"
OUTPUT_FILE="${OUTPUT_FILE:-/tmp/report-storage_${RUN_ID}.json}"
PROJECT_ROOT="${PROJECT_ROOT:-$(pwd)}"
WRITER="${PROJECT_ROOT}/scripts/data_writer.py"

if [[ ! -f "$WRITER" ]]; then
  python3 - "$OUTPUT_FILE" <<'PY'
import json
import sys
from pathlib import Path

Path(sys.argv[1]).write_text(json.dumps({
  "stored": False,
  "reason": "data_writer.py not found"
}, indent=2) + "\n")
PY
  exit 0
fi

if [[ -z "${PG_CONNECTION_STRING:-}" ]]; then
  python3 - "$OUTPUT_FILE" <<'PY'
import json
import sys
from pathlib import Path

Path(sys.argv[1]).write_text(json.dumps({
  "stored": False,
  "reason": "PG_CONNECTION_STRING not set"
}, indent=2) + "\n")
PY
  exit 0
fi

python3 - "$INPUT_FILE" "$OUTPUT_FILE" "$WRITER" <<'PY'
import json
import subprocess
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

input_path, output_path, writer = sys.argv[1:4]


def load_payload(path: str):
    if path == "/dev/stdin":
        raw = sys.stdin.read()
    else:
        raw = Path(path).read_text()
    return json.loads(raw or "{}")


def write_output(data):
    Path(output_path).write_text(json.dumps(data, indent=2) + "\n")


def stable_repo_name(repository):
    return (
        repository.get("repository_name")
        or repository.get("name")
        or repository.get("repo")
        or repository.get("full_name")
        or repository.get("repository_url")
        or repository.get("local_path")
        or "unknown-repository"
    )


def stable_repo_url(repository):
    return (
        repository.get("repository_url")
        or repository.get("url")
        or repository.get("clone_url")
        or repository.get("html_url")
        or repository.get("local_path")
        or "unknown-repository"
    )


def stable_source_type(repository):
    return (
        repository.get("source_type")
        or ("github" if repository.get("repository_url") or repository.get("clone_url") or repository.get("html_url") else None)
        or ("local" if repository.get("local_path") else None)
        or "unknown"
    )


def boolish(value):
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in {"1", "true", "yes", "y"}
    return bool(value)


def now_iso():
    return datetime.now(timezone.utc).isoformat()


def parse_json_output(raw_stdout, context):
    try:
        return json.loads(raw_stdout)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"{context} returned invalid JSON: {exc}") from exc


def run_writer(args, context):
    proc = subprocess.run(
        ["python3", writer, *args],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0:
        stderr = (proc.stderr or "").strip()
        stdout = (proc.stdout or "").strip()
        redacted = stderr or stdout or "command failed without output"
        if len(redacted) > 500:
            redacted = redacted[:500] + "..."
        raise RuntimeError(f"{context} failed: {redacted}")
    return parse_json_output(proc.stdout or "{}", context)


payload = load_payload(input_path)
repository = payload.get("repository") or {}
analysis = payload.get("analysis") or {}
report = payload.get("report") or payload
comparison = payload.get("comparison") or {}

repository_name = stable_repo_name(repository)
repository_url = stable_repo_url(repository)
source_type = stable_source_type(repository)
trigger_type = repository.get("trigger_type") or payload.get("trigger_type") or "manual"
timestamp = now_iso()

repository_record = {
    "id": str(uuid.uuid4()),
    "source_type": source_type,
    "repository_name": repository_name,
    "repository_url": repository_url,
    "is_private": boolish(repository.get("is_private")),
    "metadata": {
        "repository": repository,
        "analysis_metadata": analysis.get("metadata") if isinstance(analysis, dict) else None,
    },
    "created_at": timestamp,
    "updated_at": timestamp,
}

repo_write = run_writer([
    "write",
    "--table", "result_repositories",
    "--records", json.dumps([repository_record]),
    "--conflict", "source_type,repository_url",
    "--run-id", str(repository.get("run_id") or payload.get("run_id") or "")
], "repository write")

repo_query = run_writer([
    "query",
    "--table", "result_repositories",
    "--where", json.dumps({
        "source_type": source_type,
        "repository_url": repository_url,
    }),
    "--order-by", "updated_at DESC",
    "--limit", "1",
], "repository lookup")

records = repo_query.get("records") or []
if not records:
    write_output({
        "stored": False,
        "reason": "repository lookup returned no record after write",
        "repository": {
            "source_type": source_type,
            "repository_url": repository_url,
        }
    })
    sys.exit(0)

stored_repository = records[0]
repository_id = stored_repository.get("id")
if not repository_id:
    write_output({
        "stored": False,
        "reason": "repository record is missing id",
        "repository": stored_repository,
    })
    sys.exit(0)

report_record = {
    "id": str(uuid.uuid4()),
    "repository_id": repository_id,
    "trigger_type": trigger_type,
    "report_title": report.get("report_title") or f"Repository report: {repository_name}",
    "report_content": report.get("report_content") or "No report content provided.",
    "project_summary": report.get("project_summary"),
    "tech_stack": report.get("tech_stack"),
    "architecture_summary": report.get("architecture_summary"),
    "workflows_summary": report.get("workflows_summary"),
    "code_quality_risks": report.get("code_quality_risks"),
    "setup_instructions": report.get("setup_instructions"),
    "security_findings": report.get("security_findings"),
    "testing_cicd_summary": report.get("testing_cicd_summary"),
    "created_at": timestamp,
}

report_write = run_writer([
    "write",
    "--table", "result_reports",
    "--records", json.dumps([report_record]),
    "--conflict", "id",
    "--run-id", str(repository.get("run_id") or payload.get("run_id") or "")
], "report write")

comparison_write = None
comparison_record = None
previous_report_id = comparison.get("previous_report_id") or comparison.get("prior_report_id")
has_meaningful_comparison = bool(comparison) and bool(previous_report_id)

if has_meaningful_comparison:
    comparison_record = {
        "id": str(uuid.uuid4()),
        "repository_id": repository_id,
        "previous_report_id": previous_report_id,
        "current_report_id": report_record["id"],
        "comparison_summary": comparison.get("comparison_summary"),
        "comparison_data": comparison,
        "created_at": timestamp,
    }
    comparison_write = run_writer([
        "write",
        "--table", "result_report_comparisons",
        "--records", json.dumps([comparison_record]),
        "--conflict", "id",
        "--run-id", str(repository.get("run_id") or payload.get("run_id") or "")
    ], "comparison write")

write_output({
    "stored": True,
    "repository": {
        "id": repository_id,
        "source_type": stored_repository.get("source_type"),
        "repository_url": stored_repository.get("repository_url"),
        "repository_name": stored_repository.get("repository_name"),
    },
    "report": {
        "id": report_record["id"],
        "title": report_record["report_title"],
    },
    "comparison": {
        "stored": bool(comparison_write),
        "id": comparison_record["id"] if comparison_record else None,
        "previous_report_id": previous_report_id,
        "current_report_id": report_record["id"],
    },
    "writer_results": {
        "repository_write": repo_write,
        "report_write": report_write,
        "comparison_write": comparison_write,
    }
})
PY
