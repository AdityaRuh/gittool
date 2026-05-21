#!/usr/bin/env bash
set -euo pipefail

INPUT_FILE="${INPUT_FILE:-/dev/stdin}"
OUTPUT_FILE="${OUTPUT_FILE:-/tmp/report-generation_${RUN_ID}.json}"

python3 - "$INPUT_FILE" "$OUTPUT_FILE" <<'PY'
import json
import sys
from pathlib import Path

input_path, output_path = sys.argv[1:3]

if input_path == "/dev/stdin":
    raw = sys.stdin.read()
else:
    raw = Path(input_path).read_text()

payload = json.loads(raw or "{}")
repository = payload.get('repository') or {}
analysis = payload.get('analysis') or payload
comparison = payload.get('comparison') or {}

repo_label = repository.get('repository_url') or repository.get('local_path') or 'repository'
report_title = f"Repository report: {repo_label}"

sections = [
    ('Project summary', analysis.get('project_summary')),
    ('Tech stack', json.dumps(analysis.get('tech_stack'), indent=2)),
    ('Architecture', json.dumps(analysis.get('architecture'), indent=2)),
    ('Workflows and entry points', json.dumps(analysis.get('workflows'), indent=2)),
    ('Setup instructions', json.dumps(analysis.get('setup_instructions'), indent=2)),
    ('Testing and CI/CD', json.dumps(analysis.get('testing_cicd'), indent=2)),
    ('Code quality and risk signals', json.dumps(analysis.get('code_quality_risks'), indent=2)),
    ('Security and secrets risk signals', json.dumps(analysis.get('security_findings'), indent=2)),
    ('Historical comparison', json.dumps(comparison, indent=2)),
]
report_content = "\n\n".join(f"## {title}\n{text if text else 'Not found.'}" for title, text in sections)

result = {
    'report_title': report_title,
    'report_content': report_content,
    'project_summary': analysis.get('project_summary'),
    'tech_stack': analysis.get('tech_stack'),
    'architecture_summary': json.dumps(analysis.get('architecture'), indent=2),
    'workflows_summary': json.dumps(analysis.get('workflows'), indent=2),
    'code_quality_risks': json.dumps(analysis.get('code_quality_risks'), indent=2),
    'setup_instructions': json.dumps(analysis.get('setup_instructions'), indent=2),
    'security_findings': json.dumps(analysis.get('security_findings'), indent=2),
    'testing_cicd_summary': json.dumps(analysis.get('testing_cicd'), indent=2),
    'chat_summary': {
        'title': report_title,
        'project_summary': analysis.get('project_summary'),
        'comparison_summary': comparison.get('comparison_summary'),
    },
}

Path(output_path).write_text(json.dumps(result, indent=2) + '\n')
PY
