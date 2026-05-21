#!/usr/bin/env bash
set -euo pipefail

INPUT_FILE="${INPUT_FILE:-/dev/stdin}"
OUTPUT_FILE="${OUTPUT_FILE:-/tmp/report-comparison_${RUN_ID}.json}"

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
current = payload.get('analysis') or payload
prior = payload.get('prior_report') or payload.get('previous_report')

if not prior:
    result = {
        'has_prior_report': False,
        'comparison_summary': 'No prior report was provided for comparison.',
        'changes': {},
    }
else:
    current_sections = current.get('comparison_ready_sections') or {}
    prior_sections = prior.get('comparison_ready_sections') or prior.get('comparison_data') or {}
    changes = {}
    for key in sorted(set(current_sections) | set(prior_sections)):
        if current_sections.get(key) != prior_sections.get(key):
            changes[key] = {
                'previous': prior_sections.get(key),
                'current': current_sections.get(key),
            }
    result = {
        'has_prior_report': True,
        'comparison_summary': 'Changes were found between the current analysis and the prior report.' if changes else 'No section changes were found between the current analysis and the prior report.',
        'changes': changes,
    }

Path(output_path).write_text(json.dumps(result, indent=2) + '\n')
PY
