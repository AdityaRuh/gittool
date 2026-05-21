---
id: report-storage
name: Report Storage
version: 1.0.0
description: Store repository records, reports, and report comparisons.
user_invocable: false
always: false
requires:
  bins: [bash, python3]
  env: [PG_CONNECTION_STRING, RUN_ID]
primary_env: PG_CONNECTION_STRING
input_path: /tmp/report-generation_${RUN_ID}.json
output_path: /tmp/report-storage_${RUN_ID}.json
depends_on: [report-generation]
---

## Purpose

Store repository metadata, generated reports, and comparison records with the approved writer script.

## I/O Contract

- **Input:** /tmp/report-generation_${RUN_ID}.json, or an equivalent JSON payload with `repository`, `analysis`, `report`, and optional `comparison` objects.
- **Output:** /tmp/report-storage_${RUN_ID}.json, JSON with stored repository/report identifiers, comparison status, and writer results.
- **DB Write:** `result_repositories` upsert on `source_type,repository_url`; `result_reports` insert/upsert by `id`; `result_report_comparisons` insert/upsert by `id` when a prior report id is present.

## Notes

Use `${PROJECT_ROOT}/scripts/data_writer.py` only. Use `PG_CONNECTION_STRING` for database access. Keep repository handling read-only and store only report data and metadata already present in the payload.
