---
id: report-generation
name: Report Generation
version: 1.0.0
description: Compile repository findings into a final detailed read-only report payload.
user_invocable: false
always: false
requires:
  bins: [bash, python3]
  env: [RUN_ID]
primary_env: RUN_ID
input_path: /tmp/report-comparison_${RUN_ID}.json
output_path: /tmp/report-generation_${RUN_ID}.json
depends_on: [repository-analysis, report-comparison]
---

## Purpose

Turn structured analysis and optional historical comparison data into the final report fields used by chat, dashboard, and storage.

## I/O Contract

- **Input:** /tmp/report-comparison_${RUN_ID}.json, or an equivalent JSON payload containing `repository`, `analysis`, and optional `comparison` objects.
- **Output:** /tmp/report-generation_${RUN_ID}.json, JSON object with `report_title`, `report_content`, dashboard summary fields, and chat-friendly summary snippets.
- **DB Write:** none.

## Notes

The report must stay evidence-based and should say when a detail was not found.
