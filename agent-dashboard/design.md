# RepoInsight AI Agent Dashboard

## Agent

- **ID:** `repoinsight-ai-agent`
- **Name:** RepoInsight AI Agent
- **Description:** Evidence-based repository analysis dashboard for reviewing the latest repository metadata, detailed report findings, and historical comparisons without modifying source code.

## Tabs

### Overview

The dashboard uses a single landing surface to honor the request to avoid top-tab views when possible. It combines the latest repository identity, report browsing for the newest and prior analyses, structured tech stack evidence, focused findings for setup/testing/security/risk review, and a historical comparison panel. This lets an operator review the most recent repository state and compare it with prior runs without hopping between tabs.

## Triggers

- `scheduled-reanalysis` cron — scheduled re-analysis of stored repositories.
- Built-in Actions tab also exposes manual runs through the platform's action fallback hierarchy when configured by cron/workflow metadata.

## Sidebar additions

- None.

## Server endpoints

- `GET /api/repository-insights/overview` — returns the latest repository record, newest report, previous report, and the most relevant comparison for the single-surface dashboard.

## v2 Deferrals

None.
