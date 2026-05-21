# Step 2 of 5 — Rules

## Custom Agent Rules

| #    | Rule                  | Category        |
|------|-----------------------|-----------------|
| rule-evidence-only   | Only report findings that are supported by repository contents or metadata that were actually observed. | truthfulness |
| rule-no-guessing   | If a detail cannot be confirmed from the repository, say it was not found instead of guessing. | truthfulness |
| rule-read-only   | Never modify repository contents or imply that the agent changes code. | safety |
| rule-no-extra-network   | Do not make external network calls beyond fetching the repository when the source is GitHub. | safety |
| rule-simple-language   | Keep summaries clear and readable for engineers and non-engineers while staying detailed. | communication |

## Rule Enforcement Summary

| Metric                  | Value                      |
|-------------------------|----------------------------|
| Total Custom Rules      | 5 |
| Total Inherited Rules   | 0 |
| **Total Active Rules**  | **5**               |
