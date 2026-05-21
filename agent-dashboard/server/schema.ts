// server/schema.ts — AUTO-GENERATED from .openclaw/result-schema.yml.
// Do not edit by hand. Re-run scaffold_agent_dashboard to regenerate.
//
// One TypeScript type per result_* table the agent declares + a ResultTables
// index. Platform-injected columns (created_at, updated_at, run_id, org_id,
// agent_id) are appended after agent-declared columns.

/** Stores repository-level metadata for analyzed repositories. */
export type ResultRepositories = {
  /** Primary key */
  id: string;
  /** GitHub or local filesystem */
  source_type: string;
  /** Repository name */
  repository_name: string;
  /** GitHub URL or local path reference */
  repository_url: string;
  /** Whether the repository is private */
  is_private: boolean;
  /** Repository metadata */
  metadata: unknown | null;
  /** Run identifier injected by the runtime writer. */
  run_id: string | null;
  /** Timestamp injected by the runtime writer when the record is stored. */
  computed_at: string | null;
  /** Record creation time */
  created_at: string;
  /** Last update time */
  updated_at: string;
  /** Org id (platform-managed). */
  org_id: string | null;
  /** Agent id (platform-managed). */
  agent_id: string | null;
};

/** Stores generated read-only analysis reports. */
export type ResultReports = {
  /** Primary key */
  id: string;
  /** References result_repositories.id */
  repository_id: string;
  /** User submit, scheduled re-analysis, or webhook */
  trigger_type: string;
  /** Report title */
  report_title: string;
  /** Detailed combined report */
  report_content: string;
  /** Project summary and purpose */
  project_summary: string | null;
  /** Tech stack and dependencies */
  tech_stack: unknown | null;
  /** Architecture and folder structure */
  architecture_summary: string | null;
  /** Key workflows and entry points */
  workflows_summary: string | null;
  /** Code quality and risk findings */
  code_quality_risks: string | null;
  /** Setup and run instructions found in repo */
  setup_instructions: string | null;
  /** Security and secrets risk findings */
  security_findings: string | null;
  /** Testing and CI/CD overview */
  testing_cicd_summary: string | null;
  /** Run identifier injected by the runtime writer. */
  run_id: string | null;
  /** Timestamp injected by the runtime writer when the record is stored. */
  computed_at: string | null;
  /** Report creation time */
  created_at: string;
  /** ISO timestamp (platform-managed). */
  updated_at: string | null;
  /** Org id (platform-managed). */
  org_id: string | null;
  /** Agent id (platform-managed). */
  agent_id: string | null;
};

/** Stores comparisons between reports over time. */
export type ResultReportComparisons = {
  /** Primary key */
  id: string;
  /** References result_repositories.id */
  repository_id: string;
  /** References result_reports.id */
  previous_report_id: string;
  /** References result_reports.id */
  current_report_id: string;
  /** Detailed comparison over time */
  comparison_summary: string | null;
  /** Structured comparison data */
  comparison_data: unknown | null;
  /** Run identifier injected by the runtime writer. */
  run_id: string | null;
  /** Timestamp injected by the runtime writer when the record is stored. */
  computed_at: string | null;
  /** Comparison creation time */
  created_at: string;
  /** ISO timestamp (platform-managed). */
  updated_at: string | null;
  /** Org id (platform-managed). */
  org_id: string | null;
  /** Agent id (platform-managed). */
  agent_id: string | null;
};

export type ResultTables = {
  result_repositories: ResultRepositories;
  result_reports: ResultReports;
  result_report_comparisons: ResultReportComparisons;
};
