#!/usr/bin/env bash
set -euo pipefail

INPUT_FILE="${INPUT_FILE:-/dev/stdin}"
OUTPUT_FILE="${OUTPUT_FILE:-/tmp/repository-fetch_${RUN_ID}.json}"
WORK_ROOT="/tmp/repository-fetch_${RUN_ID}"
mkdir -p "$WORK_ROOT"

python3 - "$INPUT_FILE" "$OUTPUT_FILE" "$WORK_ROOT" <<'PY'
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.parse import urlparse

input_path, output_path, work_root = sys.argv[1:4]

if input_path == "/dev/stdin":
    raw = sys.stdin.read()
else:
    raw = Path(input_path).read_text()

payload = json.loads(raw or "{}")
repository = payload.get("repository") or {}
source_type = repository.get("source_type")
ref = repository.get("ref")
work_root_path = Path(work_root)
workspace_path = work_root_path / "workspace"

if workspace_path.exists():
    shutil.rmtree(workspace_path)

metadata = {
    "source_type": source_type,
    "ref": ref,
}

if source_type == "local-filesystem":
    local_path = repository.get("local_path")
    if not local_path:
        raise SystemExit("Local repository input is missing local_path.")
    repo_path = Path(local_path).expanduser().resolve()
    if not repo_path.exists() or not repo_path.is_dir():
        raise SystemExit("Local repository path does not exist or is not a directory.")
    workspace_path = repo_path
    metadata.update({
        "local_path": str(repo_path),
        "repository_name": repo_path.name,
    })
elif source_type == "github":
    repo_url = repository.get("repository_url")
    if not repo_url:
        raise SystemExit("GitHub repository input is missing repository_url.")
    parsed = urlparse(repo_url if repo_url.startswith("http") else "https://github.com/" + repo_url.split("github.com:", 1)[-1].lstrip("/"))
    repo_name = Path(parsed.path.rstrip("/")).name.replace(".git", "") or "repository"
    clone_url = repo_url
    token = os.environ.get("GITHUB_TOKEN", "")
    if repo_url.startswith("https://") and token:
        clone_url = repo_url.replace("https://", f"https://x-access-token:{token}@", 1)
    cmd = ["git", "clone", "--depth", "1"]
    if ref:
        cmd += ["--branch", ref]
    cmd += [clone_url, str(workspace_path)]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        err = (result.stderr or result.stdout or "git clone failed").strip()
        redacted = err.replace(token, "[REDACTED]") if token else err
        raise SystemExit(f"GitHub fetch failed: {redacted}")
    metadata.update({
        "repository_url": repo_url,
        "repository_name": repo_name,
        "workspace_mode": "cloned_snapshot",
        "is_private": bool(token) if token else None,
    })
else:
    raise SystemExit("Unsupported repository source type.")

result = {
    "repository": repository,
    "workspace": {
        "path": str(workspace_path),
        "read_only": True,
    },
    "metadata": metadata,
}
Path(output_path).write_text(json.dumps(result, indent=2) + "\n")
PY
