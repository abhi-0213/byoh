"use client";

import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  IndianRupee,
  Sparkles,
  Users,
  LayoutGrid,
} from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { projectService } from "@/services";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/ui/card";
import { ProgressRing } from "@/components/design-system/progress-ring";
import { PageHeader } from "@/components/design-system/action-card";
import { FadeIn } from "@/components/design-system/motion";
import { ConstructionTimeline, type TimelineStage } from "@/components/design-system/timeline";
import { AIWidgetsCompact } from "@/components/design-system/ai-widgets";
import { ProjectAIAnalysis } from "@/features/projects/project-ai-analysis";
import { DeleteProjectButton } from "@/features/projects/delete-project-button";
import { CompanionModuleGrid } from "@/features/companion/module-grid";
import { CONSTRUCTION_JOURNEY } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function ProjectDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();
  const [tab, setTab] = useState<"overview" | "journey" | "companion">("overview");

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["project-dashboard", id],
    queryFn: async () => {
      const token = await getApiToken();
      return projectService.getDashboard(Number(id), token!);
    },
  });

  if (isLoading || !dashboard) {
    return <div className="space-y-4"><div className="h-10 w-64 skeleton rounded-xl" /><div className="h-72 skeleton rounded-2xl" /></div>;
  }

  const stageIdx = CONSTRUCTION_JOURNEY.findIndex((s) =>
    dashboard.construction_stage === "planning" ? s.id === "foundation" : s.id === dashboard.construction_stage
  );

  const timelineStages: TimelineStage[] = CONSTRUCTION_JOURNEY.map((s, i) => ({
    ...s,
    status: i < stageIdx ? "completed" : i === stageIdx ? "active" : "upcoming",
    checklist: i === stageIdx ? ["Review vendor quotes", "Schedule site visit", "Confirm materials"] : undefined,
  }));

  const recommendations =
    dashboard.categories.length > 0
      ? dashboard.categories.slice(0, 3).map((c) => `Get quotes for ${c.name}`)
      : [
          "Focus on MEP work before false ceiling",
          "Get 3 quotes for modular kitchen",
          "Schedule waterproofing before monsoon",
        ];

  return (
    <div className="space-y-8">
      <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)]">
        <ArrowLeft className="h-4 w-4" /> All Projects
      </Link>

      <FadeIn>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{dashboard.name}</h1>
            <p className="mt-1 text-[var(--muted)]">{dashboard.city} · {dashboard.built_up_area} sqft · {dashboard.floors} floor(s)</p>
          </div>
          <div className="flex flex-col gap-3 sm:items-end">
            <ProgressRing value={dashboard.progress} size={100} label="Complete" />
            <DeleteProjectButton projectId={dashboard.id} projectName={dashboard.name} />
          </div>
        </div>
      </FadeIn>

      <div className="flex gap-2 rounded-xl bg-[var(--muted-bg)] p-1">
        {(["overview", "journey", "companion"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium capitalize transition-all ${tab === t ? "bg-[var(--card-solid)] shadow-sm" : "text-[var(--muted)]"}`}
          >
            {t === "overview" ? "Overview" : t === "journey" ? "Journey" : "AI Companion"}
          </button>
        ))}
      </div>

      {tab === "companion" ? (
        <div>
          <PageHeader title="Project AI Modules" subtitle="Every tool you need to build smarter and avoid costly mistakes." />
          <CompanionModuleGrid projectId={dashboard.id} filter="project" />
        </div>
      ) : tab === "overview" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Budget" value={formatCurrency(dashboard.budget)} icon={<IndianRupee className="h-4 w-4" />} sub={dashboard.budget ? undefined : "Not set — see AI estimate"} />
            <MetricCard label="Progress" value={`${dashboard.progress}%`} sub="Overall completion" />
            <MetricCard label="Categories" value={String(dashboard.categories_count)} icon={<LayoutGrid className="h-4 w-4" />} />
            <MetricCard
              label="Expected Handover"
              value={dashboard.expected_completion ? formatDate(dashboard.expected_completion) : "TBD"}
              icon={<Calendar className="h-4 w-4" />}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="solid-card rounded-2xl p-6">
              <h3 className="font-semibold">Your Plan</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">Services you selected when creating this project</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {dashboard.categories.length > 0 ? (
                  dashboard.categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/categories/${cat.slug}`}
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-sm hover:border-[var(--primary)] hover:text-[var(--primary)]"
                    >
                      {cat.name}
                    </Link>
                  ))
                ) : (
                  <Link href="/projects/new" className="text-sm text-[var(--primary)]">
                    Add services via a new project →
                  </Link>
                )}
              </div>
            </div>
            <div className="solid-card rounded-2xl p-6">
              <h3 className="flex items-center gap-2 font-semibold">
                <Sparkles className="h-4 w-4 text-[var(--primary)]" /> Today&apos;s Recommendations
              </h3>
              <ul className="mt-4 space-y-3">
                {recommendations.map((r) => (
                  <li key={r} className="flex gap-3 text-sm">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="solid-card rounded-2xl p-6">
              <h3 className="font-semibold">Upcoming Tasks</h3>
              <ul className="mt-4 space-y-3">
                {dashboard.upcoming_tasks.map((task, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-xs">{i + 1}</span>
                    {task}
                  </li>
                ))}
              </ul>
            </div>
            <div className="solid-card rounded-2xl p-6">
              <h3 className="font-semibold">Recent Activity</h3>
              <ul className="mt-4 space-y-2">
                {dashboard.recent_activities.map((a, i) => (
                  <li key={i} className="text-sm text-[var(--muted)]">{a}</li>
                ))}
              </ul>
            </div>
          </div>

          <ProjectAIAnalysis project={dashboard} />

          <div className="flex flex-wrap gap-3">
            {dashboard.categories[0] ? (
              <Link href={`/categories/${dashboard.categories[0].slug}`}>
                <Button>Start with {dashboard.categories[0].name}</Button>
              </Link>
            ) : (
              <Link href="/categories"><Button>Browse Categories</Button></Link>
            )}
            <Link href={`/projects/${id}/roadmap`}><Button variant="secondary">View AI Roadmap</Button></Link>
            <Link href="/vendors"><Button variant="secondary"><Users className="h-4 w-4" /> Find Professionals</Button></Link>
            <Link href="/inspiration"><Button variant="ghost">Get Inspiration</Button></Link>
          </div>
        </>
      ) : (
        <div className="solid-card rounded-2xl p-6">
          <PageHeader title="Construction Journey" subtitle="Your complete build roadmap from foundation to handover" />
          <ConstructionTimeline stages={timelineStages} totalBudget={dashboard.budget} />
        </div>
      )}

      <AIWidgetsCompact budget={dashboard.budget} />
    </div>
  );
}
