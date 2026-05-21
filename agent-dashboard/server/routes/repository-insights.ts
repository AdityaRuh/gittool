import { Hono } from "hono";

import { sql } from "../db";
import type {
  ResultReportComparisons,
  ResultReports,
  ResultRepositories
} from "../schema";

export const route = new Hono();

route.get("/repository-insights/overview", async (c) => {
  const repositories = await sql<ResultRepositories[]>`
    SELECT * FROM result_repositories
    ORDER BY updated_at DESC
    LIMIT 1
  `;

  const repository = repositories[0] ?? null;

  if (!repository) {
    return c.json({
      overview: {
        repository: null,
        latestReport: null,
        previousReport: null,
        latestComparison: null
      }
    });
  }

  const reports = await sql<ResultReports[]>`
    SELECT * FROM result_reports
    WHERE repository_id = ${repository.id}
    ORDER BY created_at DESC
    LIMIT 2
  `;

  const latestReport = reports[0] ?? null;
  const previousReport = reports[1] ?? null;

  const comparisons = latestReport
    ? await sql<ResultReportComparisons[]>`
        SELECT * FROM result_report_comparisons
        WHERE repository_id = ${repository.id}
          AND current_report_id = ${latestReport.id}
        ORDER BY created_at DESC
        LIMIT 1
      `
    : [];

  return c.json({
    overview: {
      repository,
      latestReport,
      previousReport,
      latestComparison: comparisons[0] ?? null
    }
  });
});
