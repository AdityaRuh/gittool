#!/usr/bin/env bash
set -euo pipefail

INPUT_FILE="${INPUT_FILE:-/dev/stdin}"
OUTPUT_FILE="${OUTPUT_FILE:-/tmp/repository-analysis_${RUN_ID}.json}"

python3 - "$INPUT_FILE" "$OUTPUT_FILE" <<'PY'
import json
import os
import re
import subprocess
import sys
from pathlib import Path

input_path, output_path = sys.argv[1:3]

if input_path == "/dev/stdin":
    raw = sys.stdin.read()
else:
    raw = Path(input_path).read_text()

payload = json.loads(raw or "{}")
repository = payload.get("repository") or {}
workspace = payload.get("workspace") or {}
metadata = payload.get("metadata") or {}
repo_path = Path(workspace.get("path", "")).resolve()

if not repo_path.exists() or not repo_path.is_dir():
    raise SystemExit("Workspace path does not exist or is not a directory.")


def read_text(path: Path, limit: int = 20000):
    try:
        return path.read_text(errors="ignore")[:limit]
    except Exception:
        return ""


def command(*args: str) -> str:
    result = subprocess.run(args, cwd=repo_path, capture_output=True, text=True)
    if result.returncode != 0:
        return ""
    return result.stdout.strip()


def rel(path: Path) -> str:
    try:
        return str(path.relative_to(repo_path))
    except Exception:
        return str(path)

root_entries = sorted([p.name for p in repo_path.iterdir()])[:50]
files = [p for p in repo_path.rglob('*') if p.is_file()]
file_names = {p.name for p in files}

readme = next((p for p in [repo_path / 'README.md', repo_path / 'README', repo_path / 'readme.md'] if p.exists()), None)
readme_text = read_text(readme) if readme else ""
package_json = repo_path / 'package.json'
pyproject = repo_path / 'pyproject.toml'
requirements = repo_path / 'requirements.txt'
go_mod = repo_path / 'go.mod'
cargo_toml = repo_path / 'Cargo.toml'
dockerfile = repo_path / 'Dockerfile'
compose = repo_path / 'docker-compose.yml'
github_workflows = sorted((repo_path / '.github' / 'workflows').glob('*.y*ml')) if (repo_path / '.github' / 'workflows').exists() else []

summary_lines = []
if readme_text:
    lines = [line.strip() for line in readme_text.splitlines() if line.strip()]
    title = lines[0].lstrip('#').strip() if lines else ''
    intro = next((line for line in lines[1:8] if not line.startswith('#')), '')
    if title:
        summary_lines.append(title)
    if intro:
        summary_lines.append(intro)
project_summary = ' '.join(summary_lines) if summary_lines else 'Not found in repository files reviewed.'

tech_stack = []
dependencies = {}
if package_json.exists():
    data = json.loads(read_text(package_json, 50000) or '{}')
    tech_stack.append('Node.js')
    if data.get('dependencies') or data.get('devDependencies'):
        dependencies['package.json'] = sorted(list((data.get('dependencies') or {}).keys()) + list((data.get('devDependencies') or {}).keys()))[:100]
    if data.get('packageManager'):
        tech_stack.append(data['packageManager'])
if pyproject.exists() or requirements.exists():
    tech_stack.append('Python')
    if requirements.exists():
        dependencies['requirements.txt'] = [line.strip() for line in read_text(requirements, 20000).splitlines() if line.strip() and not line.startswith('#')][:100]
if go_mod.exists():
    tech_stack.append('Go')
if cargo_toml.exists():
    tech_stack.append('Rust')
if dockerfile.exists() or compose.exists():
    tech_stack.append('Docker')
tech_stack = sorted(dict.fromkeys(tech_stack))

architecture = {
    'top_level_entries': root_entries,
    'notable_directories': [name for name in root_entries if name not in {'.git', '.github', 'node_modules', '__pycache__'}][:20],
}

workflow_signals = []
entry_points = []
if package_json.exists():
    data = json.loads(read_text(package_json, 50000) or '{}')
    scripts = data.get('scripts') or {}
    if scripts:
        workflow_signals.append({'source': 'package.json:scripts', 'scripts': scripts})
        for key in ('start', 'dev', 'build', 'test'):
            if key in scripts:
                entry_points.append(f'package.json script: {key}')
if (repo_path / 'Makefile').exists():
    workflow_signals.append({'source': 'Makefile', 'path': 'Makefile'})
    entry_points.append('Makefile')
for wf in github_workflows[:20]:
    workflow_signals.append({'source': 'github_actions', 'path': rel(wf)})

setup_instructions = []
if readme_text:
    for line in readme_text.splitlines():
        if re.search(r'(install|setup|run|start|usage|getting started)', line, re.I):
            setup_instructions.append(line.strip())
setup_instructions = setup_instructions[:40]

ci_cd = {
    'github_actions': [rel(p) for p in github_workflows[:20]],
    'docker': [name for name, p in [('Dockerfile', dockerfile), ('docker-compose.yml', compose)] if p.exists()],
}

security_findings = []
secret_hits = []
secret_pattern = re.compile(r'(api[_-]?key|secret|token|password)', re.I)
for path in files:
    if path.stat().st_size > 200000:
        continue
    if path.name.startswith('.env'):
        security_findings.append(f'Environment file present: {rel(path)}')
    text = read_text(path, 4000)
    if not text:
        continue
    if secret_pattern.search(path.name):
        secret_hits.append(rel(path))
security_findings.extend([f'Secret-related filename signal: {p}' for p in secret_hits[:20]])
if not security_findings:
    security_findings.append('No obvious secret or environment-file signal found in reviewed filenames.')

code_quality_risks = []
if not readme:
    code_quality_risks.append('README not found in reviewed root files.')
if not github_workflows:
    code_quality_risks.append('No GitHub Actions workflow found.')
if not any(name in file_names for name in ['package.json', 'pyproject.toml', 'requirements.txt', 'go.mod', 'Cargo.toml']):
    code_quality_risks.append('No common dependency manifest found in reviewed files.')
if not code_quality_risks:
    code_quality_risks.append('No obvious repository-level quality signal was found in the reviewed files.')

result = {
    'repository': repository,
    'metadata': metadata,
    'project_summary': project_summary,
    'tech_stack': {
        'languages_and_platforms': tech_stack,
        'dependencies': dependencies,
    },
    'architecture': architecture,
    'workflows': {
        'entry_points': entry_points,
        'signals': workflow_signals,
    },
    'setup_instructions': setup_instructions,
    'testing_cicd': ci_cd,
    'code_quality_risks': code_quality_risks,
    'security_findings': security_findings,
    'evidence': {
        'readme': rel(readme) if readme else None,
        'manifests_present': [name for name in ['package.json', 'pyproject.toml', 'requirements.txt', 'go.mod', 'Cargo.toml'] if (repo_path / name).exists()],
        'github_workflows': [rel(p) for p in github_workflows[:20]],
    },
    'comparison_ready_sections': {
        'project_summary': project_summary,
        'tech_stack': tech_stack,
        'architecture_entries': root_entries,
        'entry_points': entry_points,
        'setup_instructions': setup_instructions,
        'testing_cicd': ci_cd,
        'code_quality_risks': code_quality_risks,
        'security_findings': security_findings,
    },
}

Path(output_path).write_text(json.dumps(result, indent=2) + '\n')
PY
