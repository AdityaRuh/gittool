---
id: repository-analysis
name: Repository Analysis
version: 1.0.0
description: Inspect a repository and extract evidence-based findings in read-only mode.
user_invocable: false
always: false
requires:
  bins: [bash, python3, rg, sed, file]
  env: [RUN_ID]
primary_env: RUN_ID
input_path: /tmp/repository-fetch_${RUN_ID}.json
output_path: /tmp/repository-analysis_${RUN_ID}.json
depends_on: [repository-fetch]
---

## Purpose

Analyze repository contents and produce structured findings only from files and metadata that are actually present.

## I/O Contract

- **Input:** /tmp/repository-fetch_${RUN_ID}.json, JSON object with `repository`, `workspace.path`, and fetch `metadata`.
- **Output:** /tmp/repository-analysis_${RUN_ID}.json, JSON object with repository-evidenced findings for `project_summary`, `tech_stack`, `architecture`, `workflows`, `setup_instructions`, `testing_cicd`, `code_quality_risks`, `security_findings`, and `evidence`. It may also include `comparison_ready_sections` for later historical comparison.
- **DB Write:** none.

## Notes

This skill must stay read-only. It should state when something was not found instead of guessing. Historical comparison support depends on stable section keys in the output.
