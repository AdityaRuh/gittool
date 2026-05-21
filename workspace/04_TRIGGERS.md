# Step 4 of 5 — Triggers

## Active Triggers

### manual-submit — Runs when a user submits a GitHub or local repository for analysis.

| Field       | Value                              |
|-------------|------------------------------------|
| **Type**    | manual                     |
| **Status**  | active                   |

**Sample User Queries This Trigger Handles:**

- "Analyze this GitHub repository and produce a detailed read-only report."
- "Analyze this local repository and compare it with the last report."

---

### scheduled-reanalysis — Runs scheduled re-analysis for historical comparisons.

| Field       | Value                              |
|-------------|------------------------------------|
| **Type**    | cron                     |
| **Status**  | active                   |
| **Frequency**   | Every day at 09:00 UTC                       |
| **Cron**        | `0 9 * * *`                        |

---

### repository-event — Runs after a repository event to refresh the analysis report.

| Field       | Value                              |
|-------------|------------------------------------|
| **Type**    | webhook                     |
| **Status**  | active                   |
| **Channel** | chat |

