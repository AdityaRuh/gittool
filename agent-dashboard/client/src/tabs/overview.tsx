import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ScrollArea,
  Separator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@ruh-ai/ruh-design-system";
import {
  AlertTriangle,
  ArrowRight,
  Clock3,
  FolderTree,
  GitCompareArrows,
  Lock,
  PlayCircle,
  SearchCheck,
  TestTube2
} from "lucide-react";

import { apiBaseUrl } from "@/lib/api";
import type {
  ResultReportComparisons,
  ResultReports,
  ResultRepositories
} from "../../../server/schema";

type RepoMetadata = {
  primary_language?: string;
  default_branch?: string;
  stars?: number;
  open_pull_requests?: number;
  open_issues?: number;
  last_commit_at?: string;
  ci_provider?: string;
  package_managers?: string[];
  key_directories?: string[];
};

type TechStackItem = {
  name: string;
  category: string;
  confidence?: string;
};

type ComparisonData = {
  stack_changes?: string[];
  workflow_changes?: string[];
  risk_changes?: string[];
  testing_changes?: string[];
};

type OverviewPayload = {
  repository: ResultRepositories | null;
  latestReport: ResultReports | null;
  previousReport: ResultReports | null;
  latestComparison: ResultReportComparisons | null;
};

// Stub data — preview fallback + cold-start initial render.
const stubRepositories: ResultRepositories[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    source_type: "github",
    repository_name: "acme/platform-api",
    repository_url: "https://github.com/acme/platform-api",
    is_private: true,
    metadata: {
      primary_language: "TypeScript",
      default_branch: "main",
      stars: 214,
      open_pull_requests: 7,
      open_issues: 19,
      last_commit_at: "2026-05-20T16:40:00Z",
      ci_provider: "GitHub Actions",
      package_managers: ["bun", "npm"],
      key_directories: ["apps/api", "packages/core", ".github/workflows"]
    },
    run_id: "run-001",
    computed_at: "2026-05-21T09:00:00Z",
    created_at: "2026-04-18T10:00:00Z",
    updated_at: "2026-05-21T09:00:00Z",
    org_id: "org-demo",
    agent_id: "repoinsight-ai-agent"
  }
];

// Stub data — preview fallback + cold-start initial render.
const stubReports: ResultReports[] = [
  {
    id: "22222222-2222-4222-8222-222222222222",
    repository_id: "11111111-1111-4111-8111-111111111111",
    trigger_type: "scheduled re-analysis",
    report_title: "Platform API — weekly evidence review",
    report_content:
      "The repository is a TypeScript monorepo centered on a Bun-powered API service. Entry points are concentrated in apps/api with shared validation and domain logic in packages/core. CI coverage exists for lint, typecheck, and tests, but deployment rollout evidence is split across multiple workflows.",
    project_summary:
      "Internal platform API for provisioning tenants, syncing usage data, and exposing admin workflows to downstream tools.",
    tech_stack: [
      { name: "TypeScript", category: "language", confidence: "high" },
      { name: "Bun", category: "runtime", confidence: "high" },
      { name: "PostgreSQL", category: "database", confidence: "medium" },
      { name: "GitHub Actions", category: "ci", confidence: "high" }
    ],
    architecture_summary:
      "Repository is organized as a monorepo with service code in apps/api, shared schemas in packages/core, and delivery workflows under .github/workflows.",
    workflows_summary:
      "Primary entry points are scheduled sync jobs, webhook handlers, and an admin-triggered backfill command exposed through the API service.",
    code_quality_risks:
      "Several service modules exceed 500 lines and mix transport, validation, and persistence concerns. Duplicate environment parsing appears in multiple commands.",
    setup_instructions:
      "README documents Bun install, environment bootstrap, database migration, and local API startup. Seed data instructions exist but are split between README and scripts/bootstrap.ts.",
    security_findings:
      "Repository contains strict secret-loading via environment variables, but sample env docs reference long-lived tokens and there is no explicit secret scanning workflow evidence.",
    testing_cicd_summary:
      "Vitest and integration tests are present. GitHub Actions runs lint, typecheck, and tests on push, with a separate deploy workflow gated by branch conditions.",
    run_id: "run-001",
    computed_at: "2026-05-21T09:00:00Z",
    created_at: "2026-05-21T09:00:00Z",
    updated_at: "2026-05-21T09:00:00Z",
    org_id: "org-demo",
    agent_id: "repoinsight-ai-agent"
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    repository_id: "11111111-1111-4111-8111-111111111111",
    trigger_type: "scheduled re-analysis",
    report_title: "Platform API — prior weekly evidence review",
    report_content:
      "Last week's run identified the same Bun monorepo shape with less complete CI coverage and fewer test helpers around scheduled jobs.",
    project_summary:
      "Platform API supporting tenant operations and automation jobs.",
    tech_stack: [
      { name: "TypeScript", category: "language", confidence: "high" },
      { name: "Bun", category: "runtime", confidence: "high" },
      { name: "GitHub Actions", category: "ci", confidence: "high" }
    ],
    architecture_summary:
      "Monorepo with apps and shared packages.",
    workflows_summary:
      "Webhook handlers and scheduled jobs drive the service.",
    code_quality_risks:
      "Large route files and thin test coverage around cron flows.",
    setup_instructions:
      "README covered install and run steps.",
    security_findings:
      "Environment-based secrets with no documented rotation evidence.",
    testing_cicd_summary:
      "CI ran lint and tests, but typecheck evidence was inconsistent.",
    run_id: "run-000",
    computed_at: "2026-05-14T09:00:00Z",
    created_at: "2026-05-14T09:00:00Z",
    updated_at: "2026-05-14T09:00:00Z",
    org_id: "org-demo",
    agent_id: "repoinsight-ai-agent"
  }
];

// Stub data — preview fallback + cold-start initial render.
const stubReportComparisons: ResultReportComparisons[] = [
  {
    id: "44444444-4444-4444-8444-444444444444",
    repository_id: "11111111-1111-4111-8111-111111111111",
    previous_report_id: "33333333-3333-4333-8333-333333333333",
    current_report_id: "22222222-2222-4222-8222-222222222222",
    comparison_summary:
      "Current analysis shows stronger CI evidence, clearer package boundaries, and one newly documented setup step, while code quality risks remain concentrated in large service modules.",
    comparison_data: {
      stack_changes: ["PostgreSQL usage is now explicit in migration and seed scripts."],
      workflow_changes: ["Deploy workflow is now separated from PR validation workflow."],
      risk_changes: ["Large service modules remain unchanged; duplicate env parsing still present."],
      testing_changes: ["Typecheck step added to primary CI workflow."]
    },
    run_id: "run-001",
    computed_at: "2026-05-21T09:00:00Z",
    created_at: "2026-05-21T09:00:00Z",
    updated_at: "2026-05-21T09:00:00Z",
    org_id: "org-demo",
    agent_id: "repoinsight-ai-agent"
  }
];

const stubOverview: OverviewPayload = {
  repository: stubRepositories[0],
  latestReport: stubReports[0],
  previousReport: stubReports[1],
  latestComparison: stubReportComparisons[0]
};

function formatDate(value: string | null | undefined) {
  if (!value) return "Not available";
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function extractMetadata(metadata: unknown): RepoMetadata {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return {};
  }

  return metadata as RepoMetadata;
}

function extractTechStack(value: unknown): TechStackItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is TechStackItem => {
    return !!item && typeof item === "object" && "name" in item && "category" in item;
  });
}

function extractComparisonData(value: unknown): ComparisonData {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  return value as ComparisonData;
}

function splitParagraphs(value: string | null | undefined) {
  if (!value) return [];
  return value
    .split(/\n+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function OverviewTab() {
  const { data = stubOverview } = useQuery<OverviewPayload>({
    queryKey: ["repoinsight-overview"],
    queryFn: async () => {
      const response = await fetch(`${apiBaseUrl}/api/repository-insights/overview`);
      const payload = (await response.json()) as { overview: OverviewPayload };
      return payload.overview;
    },
    placeholderData: stubOverview,
    enabled: !!apiBaseUrl
  });

  const repository = data.repository ?? stubOverview.repository;
  const latestReport = data.latestReport ?? stubOverview.latestReport;
  const previousReport = data.previousReport ?? stubOverview.previousReport;
  const latestComparison = data.latestComparison ?? stubOverview.latestComparison;

  const metadata = useMemo(() => extractMetadata(repository?.metadata), [repository?.metadata]);
  const stack = useMemo(() => extractTechStack(latestReport?.tech_stack), [latestReport?.tech_stack]);
  const comparisonData = useMemo(
    () => extractComparisonData(latestComparison?.comparison_data),
    [latestComparison?.comparison_data]
  );

  const riskParagraphs = splitParagraphs(latestReport?.code_quality_risks);
  const setupParagraphs = splitParagraphs(latestReport?.setup_instructions);
  const testingParagraphs = splitParagraphs(latestReport?.testing_cicd_summary);
  const securityParagraphs = splitParagraphs(latestReport?.security_findings);
  const workflowParagraphs = splitParagraphs(latestReport?.workflows_summary);

  return (
    <section className="flex flex-col gap-6 p-6">
      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.95fr]">
        <Card>
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{repository?.source_type ?? "repository"}</Badge>
                  <Badge variant={repository?.is_private ? "destructive" : "outline"}>
                    {repository?.is_private ? "Private" : "Public"}
                  </Badge>
                  <Badge variant="outline">{latestReport?.trigger_type ?? "manual"}</Badge>
                </div>
                <CardTitle className="text-2xl">{repository?.repository_name ?? "Repository report"}</CardTitle>
                <p className="m-0 max-w-3xl text-sm text-muted-foreground">
                  {latestReport?.project_summary ??
                    "Evidence-based repository summary, setup guidance, workflow map, and risk review."}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-right text-xs text-muted-foreground">
                <div>Latest analysis</div>
                <div className="mt-1 text-sm font-medium text-foreground">
                  {formatDate(latestReport?.created_at)}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-border/70 bg-background/60 p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                <FolderTree size={14} /> Primary language
              </div>
              <p className="mt-3 text-lg font-semibold">{metadata.primary_language ?? "Not found"}</p>
              <p className="m-0 text-xs text-muted-foreground">Default branch: {metadata.default_branch ?? "Unknown"}</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/60 p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                <PlayCircle size={14} /> Workflows found
              </div>
              <p className="mt-3 text-lg font-semibold">{workflowParagraphs.length || 1}</p>
              <p className="m-0 text-xs text-muted-foreground">Entry points and automation paths summarized from the latest run</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/60 p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                <AlertTriangle size={14} /> Risk signals
              </div>
              <p className="mt-3 text-lg font-semibold">{riskParagraphs.length || 1}</p>
              <p className="m-0 text-xs text-muted-foreground">Code quality and security observations grounded in repo evidence</p>
            </div>
            <div className="rounded-xl border border-border/70 bg-background/60 p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                <GitCompareArrows size={14} /> Historical context
              </div>
              <p className="mt-3 text-lg font-semibold">{latestComparison ? "Available" : "First run"}</p>
              <p className="m-0 text-xs text-muted-foreground">Previous report: {previousReport?.report_title ?? "No prior report"}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Repository facts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="m-0 text-xs uppercase tracking-[0.16em] text-muted-foreground">Reference</p>
                <p className="mt-1 break-all font-medium">{repository?.repository_url ?? "Not available"}</p>
              </div>
              <div>
                <p className="m-0 text-xs uppercase tracking-[0.16em] text-muted-foreground">Last commit seen</p>
                <p className="mt-1 font-medium">{formatDate(metadata.last_commit_at)}</p>
              </div>
              <div>
                <p className="m-0 text-xs uppercase tracking-[0.16em] text-muted-foreground">CI provider</p>
                <p className="mt-1 font-medium">{metadata.ci_provider ?? "Not confirmed"}</p>
              </div>
              <div>
                <p className="m-0 text-xs uppercase tracking-[0.16em] text-muted-foreground">Package managers</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {(metadata.package_managers ?? ["Not found"]).map((manager) => (
                    <Badge key={manager} variant="outline">
                      {manager}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <Separator />
            <div>
              <p className="m-0 text-xs uppercase tracking-[0.16em] text-muted-foreground">Key directories</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(metadata.key_directories ?? ["No directory summary found"]).map((directory) => (
                  <Badge key={directory} variant="secondary">
                    {directory}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Report browsing</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Report</TableHead>
                  <TableHead>Trigger</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[latestReport, previousReport].filter(Boolean).map((report) => (
                  <TableRow key={report?.id}>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="m-0 font-medium">{report?.report_title}</p>
                        <p className="m-0 line-clamp-2 text-xs text-muted-foreground">{report?.project_summary}</p>
                      </div>
                    </TableCell>
                    <TableCell>{report?.trigger_type}</TableCell>
                    <TableCell>{formatDate(report?.created_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tech stack snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stack.length ? (
              stack.map((item) => (
                <div
                  key={`${item.category}-${item.name}`}
                  className="flex items-center justify-between rounded-xl border border-border/70 bg-background/60 px-4 py-3"
                >
                  <div>
                    <p className="m-0 font-medium">{item.name}</p>
                    <p className="m-0 text-xs text-muted-foreground">{item.category}</p>
                  </div>
                  <Badge variant="outline">{item.confidence ?? "observed"}</Badge>
                </div>
              ))
            ) : (
              <p className="m-0 text-sm text-muted-foreground">The latest report did not store a structured stack snapshot.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Historical comparison</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="m-0 text-sm text-muted-foreground">
              {latestComparison?.comparison_summary ??
                "Comparison data will appear here after the second analysis run for a repository."}
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-border/70 p-4">
                <p className="m-0 flex items-center gap-2 font-medium"><ArrowRight size={14} /> Stack changes</p>
                <ul className="mt-3 space-y-2 pl-4 text-sm text-muted-foreground">
                  {(comparisonData.stack_changes ?? ["No stack changes captured yet."]).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-border/70 p-4">
                <p className="m-0 flex items-center gap-2 font-medium"><Clock3 size={14} /> Workflow changes</p>
                <ul className="mt-3 space-y-2 pl-4 text-sm text-muted-foreground">
                  {(comparisonData.workflow_changes ?? ["No workflow changes captured yet."]).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-border/70 p-4">
                <p className="m-0 flex items-center gap-2 font-medium"><AlertTriangle size={14} /> Risk changes</p>
                <ul className="mt-3 space-y-2 pl-4 text-sm text-muted-foreground">
                  {(comparisonData.risk_changes ?? ["No risk changes captured yet."]).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-border/70 p-4">
                <p className="m-0 flex items-center gap-2 font-medium"><TestTube2 size={14} /> Testing changes</p>
                <ul className="mt-3 space-y-2 pl-4 text-sm text-muted-foreground">
                  {(comparisonData.testing_changes ?? ["No testing changes captured yet."]).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Focused findings</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="multiple" className="w-full">
              <AccordionItem value="architecture">
                <AccordionTrigger>
                  <span className="flex items-center gap-2"><FolderTree size={14} /> Architecture</span>
                </AccordionTrigger>
                <AccordionContent>
                  <p className="m-0 text-sm text-muted-foreground">{latestReport?.architecture_summary ?? "No architecture summary stored yet."}</p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="setup">
                <AccordionTrigger>
                  <span className="flex items-center gap-2"><PlayCircle size={14} /> Setup guidance</span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {(setupParagraphs.length ? setupParagraphs : ["No setup instructions were captured."]).map((item) => (
                      <p key={item} className="m-0">{item}</p>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="testing">
                <AccordionTrigger>
                  <span className="flex items-center gap-2"><TestTube2 size={14} /> Testing and CI</span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {(testingParagraphs.length ? testingParagraphs : ["No testing summary was captured."]).map((item) => (
                      <p key={item} className="m-0">{item}</p>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="risks">
                <AccordionTrigger>
                  <span className="flex items-center gap-2"><SearchCheck size={14} /> Code quality risks</span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {(riskParagraphs.length ? riskParagraphs : ["No risk summary was captured."]).map((item) => (
                      <p key={item} className="m-0">{item}</p>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="security">
                <AccordionTrigger>
                  <span className="flex items-center gap-2"><Lock size={14} /> Security findings</span>
                </AccordionTrigger>
                <AccordionContent>
                  <ScrollArea className="h-32 pr-4">
                    <div className="space-y-2 text-sm text-muted-foreground">
                      {(securityParagraphs.length ? securityParagraphs : ["No security findings were captured."]).map((item) => (
                        <p key={item} className="m-0">{item}</p>
                      ))}
                    </div>
                  </ScrollArea>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

export default OverviewTab;
