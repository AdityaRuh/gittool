# Workflow — End-to-End Process Flow

Executed by the [Lobster runtime](https://github.com/openclaw/lobster) via `lobster run workflows/main.yaml`.
Steps run **sequentially** in the order shown below.

This workflow has no runtime approval gates.

## Workflow Steps

1. **provision-schema** → `run: python3 scripts/data_writer.py provision` (timeout_ms=30000)
2. **repository_intake** → skill `repository-intake`
3. **repository_fetch** → skill `repository-fetch` (stdin=$repository_intake)
4. **repository_analysis** → skill `repository-analysis` (stdin=$repository_fetch)
5. **report_comparison** → skill `report-comparison` (stdin=$repository_analysis)
6. **report_generation** → skill `report-generation` (stdin=$report_comparison)
7. **report_storage** → skill `report-storage` (stdin=$report_generation)

## Diagram

```
provision-schema → repository_intake → repository_fetch → repository_analysis → report_comparison → report_generation → report_storage
```
