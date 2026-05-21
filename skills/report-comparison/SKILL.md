---
id: report-comparison
name: Report Comparison
version: 1.0.0
description: Compare current repository findings with a prior report.
user_invocable: false
always: false
requires:
  bins: [bash, python3]
  env: [RUN_ID]
primary_env: RUN_ID
input_path: /tmp/repository-analysis_${RUN_ID}.json
output_path: /tmp/report-comparison_${RUN_ID}.json
depends_on: [repository-analysis]
---

## Purpose

Produce a simple historical comparison between the current analysis and a prior report when one is available.

## I/O Contract

- **Input:** /tmp/repository-analysis_${RUN_ID}.json, or an equivalent JSON payload that includes current analysis plus optional prior report data under a field such as `prior_report` or `previous_report`.
- **Output:** /tmp/report-comparison_${RUN_ID}.json, JSON object with `has_prior_report`, `comparison_summary`, and structured section changes for stable historical review.
- **DB Write:** none.

## Notes

If no prior report is provided, return a clear no-prior-report result instead of inventing a comparison.
