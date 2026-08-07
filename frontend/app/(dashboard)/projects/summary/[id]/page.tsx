"use client";

import { use, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Sparkles, Info } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { aiService, projectService } from "@/services";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/design-system/motion";
import { estimateDurationMonths, HOME_STYLES, CONSTRUCTION_JOURNEY } from "@/lib/mock-data";
import {
  estimatePartialProjectDays,
  formatDurationBreakdown,
  formatDurationLabel,
} from "@/lib/service-duration";
import { formatPartialScopeSummary } from "@/lib/partial-project";
import { formatCurrency } from "@/lib/utils";
import type { ProjectScope } from "@/types";

export default function ProjectSummaryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();
  const [styleLabel, setStyleLabel] = useState("Modern");
  const [projectScope, setProjectScope] = useState<ProjectScope>("full_build");
  const [serviceQuantities, setServiceQuantities] = useState<
    Array<{ slug: string; details?: Record<string, string | number | string[]> }>
  >([]);

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ["project-dashboard", id],
    queryFn: async () => {
      const token = await getApiToken();
      return projectService.getDashboard(Number(id), token!);
    },
  });

  const { data: estimate, isLoading: estimateLoading } = useQuery({
    queryKey: ["project-estimate", id, dashboard?.id],
    enabled: !!dashboard,
    queryFn: async () => {
      const token = await getApiToken();
      const meta = sessionStorage.getItem(`byoh-project-meta-${id}`);
      const parsed = meta ? JSON.parse(meta) : {};
      const scope: ProjectScope = dashboard!.project_scope ?? parsed.project_scope ?? "full_build";
      const storedQty =
        dashboard!.scope_data?.service_quantities ??
        parsed.service_quantities ??
        [];
      return aiService.estimate(
        {
          plot_size: dashboard!.plot_size,
          built_up_area: dashboard!.built_up_area,
          floors: dashboard!.floors,
          city: dashboard!.city,
          budget: dashboard!.budget ?? undefined,
          project_scope: scope,
          category_ids: dashboard!.categories.map((c) => c.category_id),
          work_area: undefined,
          service_quantities: storedQty,
          categories: dashboard!.categories.map((c) => c.name),
        },
        token!
      );
    },
  });

  useEffect(() => {
    if (dashboard?.project_scope) setProjectScope(dashboard.project_scope);
    const meta = sessionStorage.getItem(`byoh-project-meta-${id}`);
    const parsed = meta ? JSON.parse(meta) : {};
    if (parsed.preferred_style) {
      setStyleLabel(HOME_STYLES.find((s) => s.id === parsed.preferred_style)?.label ?? "Modern");
    }
    if (parsed.project_scope) setProjectScope(parsed.project_scope);
    const qty =
      dashboard?.scope_data?.service_quantities ??
      parsed.service_quantities;
    if (qty) setServiceQuantities(qty);
  }, [id, dashboard]);

  if (isLoading || !dashboard) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="h-12 skeleton rounded-xl" />
        <div className="h-80 skeleton rounded-2xl" />
      </div>
    );
  }

  const isPartial = projectScope === "partial_work";

  const durationItems =
    serviceQuantities.length > 0
      ? serviceQuantities
      : dashboard.categories.map((c) => ({ slug: c.slug }));

  const durationDays = isPartial
    ? estimatePartialProjectDays(durationItems)
    : estimateDurationMonths(dashboard.built_up_area, dashboard.floors) * 30;

  const durationLabel = isPartial
    ? formatDurationLabel(durationDays)
    : `${estimateDurationMonths(dashboard.built_up_area, dashboard.floors)} months`;

  const durationBreakdown = isPartial ? formatDurationBreakdown(durationItems) : [];

  const nextStage =
    CONSTRUCTION_JOURNEY.find((s) => s.id === dashboard.construction_stage) ?? CONSTRUCTION_JOURNEY[0];

  return (
    <div className="mx-auto max-w-2xl">
      <FadeIn>
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--primary-muted)] to-[var(--card-solid)] p-8 shadow-[var(--shadow-lg)]"
        >
          <div className="flex items-center gap-2 text-sm text-[var(--primary)]">
            <Sparkles className="h-4 w-4" />
            {isPartial ? "Service Estimate Ready" : "AI Plan Generated"}
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">{dashboard.name}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-[var(--muted)]">
            <MapPin className="h-4 w-4" /> {dashboard.city}
            {isPartial
              ? ` · ${formatPartialScopeSummary(dashboard.categories, serviceQuantities, dashboard.built_up_area)}`
              : ` · ${dashboard.built_up_area.toLocaleString()} sqft · ${styleLabel}`}
          </p>

          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-5">
            <p className="text-sm text-[var(--muted)]">Your Plan</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {dashboard.categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="rounded-full bg-[var(--primary-muted)] px-3 py-1 text-sm text-[var(--primary)] hover:opacity-80"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-5">
              <p className="text-sm text-[var(--muted)]">{estimate ? "Estimated Cost" : "Your Budget"}</p>
              <p className="mt-1 text-2xl font-bold">
                {estimateLoading ? "…" : formatCurrency(estimate?.total_estimate ?? dashboard.budget ?? null)}
              </p>
              {!estimateLoading && estimate && dashboard.budget != null && dashboard.budget > 0 && (
                <p className="mt-1 text-xs text-[var(--muted)]">Your budget: {formatCurrency(dashboard.budget)}</p>
              )}
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-5">
              <p className="text-sm text-[var(--muted)]">Estimated Duration</p>
              <p className="mt-1 text-2xl font-bold">{durationLabel}</p>
              {isPartial && durationBreakdown.length > 0 && (
                <p className="mt-2 text-xs text-[var(--muted)]">
                  {durationBreakdown.map((d) => {
                    const name = dashboard.categories.find((c) => c.slug === d.slug)?.name ?? d.slug;
                    return `${name}: ${d.label}`;
                  }).join(" · ")}
                </p>
              )}
            </div>
          </div>

          {estimate && (
            <div className="mt-4 space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-5">
              <p className="text-sm font-medium">Cost breakdown</p>
              {Object.entries(estimate.breakdown).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm">
                  <span className="capitalize text-[var(--muted)]">{key}</span>
                  <span>{formatCurrency(value)}</span>
                </div>
              ))}
              {estimate.methodology && (
                <div className="mt-3 flex gap-2 rounded-xl bg-[var(--muted-bg)] p-3 text-xs text-[var(--muted)]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>{estimate.methodology}</span>
                </div>
              )}
              <p className="text-xs text-[var(--muted)]">{estimate.notes}</p>
            </div>
          )}

          {!isPartial && (
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-5">
              <p className="text-sm text-[var(--muted)]">Next Step</p>
              <p className="mt-1 text-xl font-semibold capitalize">{nextStage.title}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">{nextStage.description}</p>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={`/projects/${id}`} className="flex-1">
              <Button className="w-full" size="lg">
                Open Project Dashboard <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            {dashboard.categories[0] && (
              <Link href={`/categories/${dashboard.categories[0].slug}`} className="flex-1">
                <Button variant="secondary" className="w-full" size="lg">
                  Start with {dashboard.categories[0].name}
                </Button>
              </Link>
            )}
          </div>
        </motion.div>
      </FadeIn>
    </div>
  );
}
