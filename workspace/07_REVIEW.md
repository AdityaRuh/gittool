# Review — Final Summary Before Save

## Agent Card

| Field              | Value                          |
|--------------------|--------------------------------|
| **Name**           | 🧠 RepoInsight AI Agent |
| **ID**             | `repoinsight-ai-agent`           |
| **Version**        | 1.0.0 |
| **Scope**          | Analyzes a GitHub or local repository and produces a detailed read-only report covering structure, stack, workflows, risks, setup, tests, and comparisons over time.      |
| **Tone**           | Clear, detailed, evidence-based, simple, minimal, and readable by engineers and non-engineers.             |
| **Model**          | gpt-5 (primary), gpt-5-mini (fallback) |
| **Token Budget**   | 2500000 tokens/month |

## Skills Summary

| Skill                     | Mode         |
|---------------------------|--------------|
| Data Writer | 🟢 Auto |
| Result Query | 🟢 Auto |
| GitHub Action | 🟢 Auto |
| Repository Intake | 🟢 Auto |
| Repository Fetch | 🟢 Auto |
| Repository Analysis | 🟢 Auto |
| Report Comparison | 🟢 Auto |
| Report Generation | 🟢 Auto |
| Report Storage | 🟢 Auto |

## Post-Save Checklist

- [ ] Confirm env-manifest.yml lists PG_CONNECTION_STRING, ORG_ID, AGENT_ID, RUN_ID, and GITHUB_TOKEN with the expected metadata.
- [ ] Confirm workflows/main.yaml references only the approved packaged skills and contains no approval steps.
- [ ] Confirm result-schema.yml covers repositories, reports, and report comparisons.
- [ ] Run the OpenClaw validator and review any packaging errors before handoff.
- [ ] If environment values are available, run bash test-workflow.sh and confirm the workflow wiring passes.
