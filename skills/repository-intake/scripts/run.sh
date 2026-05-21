#!/usr/bin/env bash
set -euo pipefail

INPUT_FILE="${INPUT_FILE:-/dev/stdin}"
OUTPUT_FILE="${OUTPUT_FILE:-/tmp/repository-intake_${RUN_ID}.json}"

python3 - "$INPUT_FILE" "$OUTPUT_FILE" <<'PY'
import json
import os
import sys
from pathlib import Path

input_path = sys.argv[1]
output_path = sys.argv[2]

if input_path == "/dev/stdin":
    raw = sys.stdin.read()
else:
    raw = Path(input_path).read_text()

payload = json.loads(raw or "{}")

trigger_type = payload.get("trigger_type") or payload.get("trigger") or "manual"
delivery_targets = payload.get("delivery_targets") or payload.get("channels") or []

repo_url = (
    payload.get("repository_url")
    or payload.get("repo_url")
    or payload.get("github_url")
)
local_path = payload.get("local_path") or payload.get("path")
source_type = payload.get("source_type")

if not source_type:
    if isinstance(repo_url, str) and repo_url.startswith(("https://github.com/", "git@github.com:")):
        source_type = "github"
    elif isinstance(local_path, str) and local_path:
        source_type = "local-filesystem"

if source_type not in {"github", "local-filesystem"}:
    raise SystemExit("Could not determine repository source type from input.")

repository = {
    "source_type": source_type,
    "trigger_type": trigger_type,
    "delivery_targets": delivery_targets,
}

if source_type == "github":
    if not repo_url:
        raise SystemExit("GitHub repository input is missing repository_url.")
    repository["repository_url"] = repo_url
else:
    if not local_path:
        raise SystemExit("Local repository input is missing local_path.")
    repository["local_path"] = local_path

if payload.get("ref"):
    repository["ref"] = payload["ref"]

if payload.get("credentials") is not None:
    repository["credentials"] = payload["credentials"]

result = {"repository": repository}
Path(output_path).write_text(json.dumps(result, indent=2) + "\n")
PY
