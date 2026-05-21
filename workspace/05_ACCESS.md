# Step 5 of 5 — Access

## User Access

### Authorized Teams

| Team               | Access Level | Members (approx) |
|--------------------|-------------|-------------------|
| Engineering | run and review reports | Engineers and technical stakeholders who need repository understanding. |

### Restricted From

| Team / Role          | Reason                          |
|----------------------|---------------------------------|
| Anyone seeking code modification or write access | The agent is strictly read-only and does not change repositories. |

## HiTL Approvers

| Skill                | Action                         | Approver             | Fallback Approver    |
|----------------------|--------------------------------|----------------------|----------------------|
| None | No HiTL steps — fully automated | N/A | N/A |

## Model Configuration

| Field                | Value                          |
|----------------------|--------------------------------|
| **Primary Model**    | gpt-5   |
| **Fallback Model**   | gpt-5-mini  |

## Token Budget

| Field                  | Value                  |
|------------------------|------------------------|
| **Monthly Budget**     | 2500000 tokens |
| **Alert Threshold**    | 2000000 tokens |
| **Auto-Pause on Limit**| No |

## Security & Permissions

| Permission                         | Allowed    |
|------------------------------------|------------|
| Read GitHub repositories when credentials are provided | ✅ |
| Read local filesystem repositories | ✅ |
| Write PostgreSQL result tables through the approved writer | ✅ |
| Modify repository contents | ❌ |
| Publish code changes or create pull requests | ❌ |
| Make external network calls beyond repository fetch | ❌ |
