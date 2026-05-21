---
id: repository-fetch
name: Repository Fetch
version: 1.0.0
description: Open a local repository or fetch a GitHub repository in read-only mode.
user_invocable: false
always: false
requires:
  bins: [bash, python3, git]
  env: [GITHUB_TOKEN, RUN_ID]
primary_env: GITHUB_TOKEN
input_path: /tmp/repository-intake_${RUN_ID}.json
output_path: /tmp/repository-fetch_${RUN_ID}.json
depends_on: [repository-intake]
---

## Purpose

Get a readable local workspace path for the repository without changing repository contents.

## I/O Contract

- **Input:** /tmp/repository-intake_${RUN_ID}.json, JSON object with normalized `repository` details from `repository-intake`.
- **Output:** /tmp/repository-fetch_${RUN_ID}.json, JSON object with `repository`, `workspace`, and `metadata`. `workspace` includes a read-only local path. `metadata` includes source details that were directly observed during fetch, such as repository name, source type, repository URL, local path, selected ref, and privacy hints when they can be determined.
- **DB Write:** none.

## Notes

For GitHub input, use `GITHUB_TOKEN` only when it is available. Private repositories are supported only when credentials are provided. This skill must stay read-only.
