# Step 3 of 5 — Skills

## Added Skills

| #    | Skill ID                  | Skill Name               | Mode   | Risk Level | Description                |
|------|---------------------------|--------------------------|--------|------------|----------------------------|
| S1   | `data-writer` | Data Writer | Auto | Low | Provision, write, and query the agent database schema via scripts/data_writer.py. Use for all PostgreSQL operations and any result-table persistence. |
| S2   | `result-query` | Result Query | Auto | Low | Read stored records from the agent result tables for inspection and follow-up questions. |
| S3   | `github-action` | GitHub Action | Auto | Low | Git branch + PR workflow for syncing agent changes to GitHub. Creates feature branches, commits changes, and opens pull requests against main. NEVER pushes to main directly. MANDATORY for every agent. |
| S4   | `repository-intake` | Repository Intake | Auto | Low | Normalize repository source details from a trigger payload. |
| S5   | `repository-fetch` | Repository Fetch | Auto | Low | Open a local repository or fetch a GitHub repository in read-only mode. |
| S6   | `repository-analysis` | Repository Analysis | Auto | Low | Inspect a repository and extract evidence-based findings in read-only mode. |
| S7   | `report-comparison` | Report Comparison | Auto | Low | Compare current repository findings with a prior report. |
| S8   | `report-generation` | Report Generation | Auto | Low | Compile repository findings into a final detailed read-only report payload. |
| S9   | `report-storage` | Report Storage | Auto | Low | Persist repository metadata, reports, and comparison records. |

## Skill Dependencies (Execution Order)

```
data-writer
result-query
github-action
repository-intake
repository-fetch
repository-analysis
report-comparison
report-generation
report-storage
```

## Execution Mode Summary

| Mode  | Count          |
|-------|----------------|
| HiTL  | 0              |
| Auto  | 9 |
