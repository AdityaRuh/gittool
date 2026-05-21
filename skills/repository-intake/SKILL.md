---
id: repository-intake
name: Repository Intake
version: 1.0.0
description: Normalize repository source details from a trigger payload.
user_invocable: false
always: false
requires:
  bins: [bash, python3]
  env: [RUN_ID]
primary_env: RUN_ID
input_path: /tmp/repository-intake_input_${RUN_ID}.json
output_path: /tmp/repository-intake_${RUN_ID}.json
depends_on: []
---

## Purpose

Normalize repository details from chat, dashboard, schedule, or webhook input into one simple repository object for the rest of the workflow.

## I/O Contract

- **Input:** /tmp/repository-intake_input_${RUN_ID}.json, JSON object with trigger context and repository source details. Expected fields may include `trigger_type`, `delivery_targets`, `github_url`, `repo_url`, `local_path`, `repository_url`, `source_type`, `ref`, and `credentials` metadata.
- **Output:** /tmp/repository-intake_${RUN_ID}.json, JSON object with `repository` containing `source_type`, `repository_url` or `local_path`, optional `ref`, `trigger_type`, `delivery_targets`, and any provided read-only access metadata copied through without adding new claims.
- **DB Write:** none.

## Notes

Only normalize values that are present in the input. If the input does not clearly identify a GitHub URL or local path, return an error instead of guessing.
