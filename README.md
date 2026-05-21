# 🧠 RepoInsight AI Agent

Analyzes a GitHub or local repository and produces a detailed read-only report covering structure, stack, workflows, risks, setup, tests, and comparisons over time.

## Quick Start

```bash
git clone git@github.com:${GITHUB_OWNER}/repoinsight-ai-agent.git
cd repoinsight-ai-agent

# 1. Configure
cp .env.example .env
# Edit .env with your credentials (see "Required Environment Variables" below)

# 2. One-shot setup: validates env, installs deps, provisions DB, registers cron
chmod +x setup.sh
./setup.sh
```

## Manual Setup (if you prefer step-by-step)

```bash
cp .env.example .env             # then edit it
set -a; source .env; set +a       # load vars into the current shell
bash check-environment.sh         # verify everything required is set
bash install-dependencies.sh      # pip install psycopg2-binary, pyyaml
python3 scripts/data_writer.py provision   # create tables in your schema
openclaw cron add --file cron/scheduled-reanalysis.json
```

## Running

```bash
bash test-workflow.sh             # run every skill in order locally (smoke test)
openclaw cron run --name scheduled-reanalysis    # trigger manually
openclaw cron list                # see registered jobs
openclaw cron runs                # see run history
```

## Required Environment Variables

| Variable | Description |
|----------|-------------|
| `GITHUB_TOKEN` | GitHub personal access token |

## Skills

| Skill | Mode | Description |
|-------|------|-------------|
| `data-writer` | Auto | Provision, write, and query the agent database schema via scripts/data_writer.py. Use for all PostgreSQL operations and any result-table persistence. |
| `result-query` | User-invocable | Read stored records from the agent result tables for inspection and follow-up questions. |
| `github-action` | User-invocable | Git branch + PR workflow for syncing agent changes to GitHub. Creates feature branches, commits changes, and opens pull requests against main. NEVER pushes to main directly. MANDATORY for every agent. |
| `repository-intake` | Auto | Normalize repository source details from a trigger payload. |
| `repository-fetch` | Auto | Open a local repository or fetch a GitHub repository in read-only mode. |
| `repository-analysis` | Auto | Inspect a repository and extract evidence-based findings in read-only mode. |
| `report-comparison` | Auto | Compare current repository findings with a prior report. |
| `report-generation` | Auto | Compile repository findings into a final detailed read-only report payload. |
| `report-storage` | Auto | Persist repository metadata, reports, and comparison records. |

## Scheduled Jobs

| Job Name | Schedule | Notes |
|----------|----------|-------|
| `scheduled-reanalysis` | `0 9 * * *` | Timezone: UTC |


## Workflow Approvals

This agent has no runtime approval gates configured.

## Architecture

- **Runtime**: OpenClaw AI agent framework
- **Data Layer**: PostgreSQL via `scripts/data_writer.py`
- **Scheduling**: OpenClaw cron
- **Schema**: `org_{org_id}_a_repoinsight_ai_agent`

## Directory Structure

```
repoinsight-ai-agent/
├── README.md
├── openclaw.json
├── result-schema.yml
├── env-manifest.yml
├── .env.example
├── requirements.txt
├── .gitignore
├── check-environment.sh
├── install-dependencies.sh
├── test-workflow.sh
├── cron/
├── workflows/
├── scripts/
│   ├── data_writer.py
│   └── github_action.py
├── skills/
└── workspace/
    ├── SOUL.md
    ├── 01_IDENTITY.md
    ├── 02_RULES.md
    ├── 03_SKILLS.md
    ├── 04_TRIGGERS.md
    ├── 05_ACCESS.md
    ├── 06_WORKFLOW.md
    └── 07_REVIEW.md
```
