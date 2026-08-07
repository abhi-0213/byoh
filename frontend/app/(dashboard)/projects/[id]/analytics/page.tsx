"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { ProgressRing } from "@/components/design-system/progress-ring";
import { formatCurrency } from "@/lib/utils";

export default function AnalyticsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();

  const { data, isLoading } = useQuery({
    queryKey: ["analytics", id],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.analytics(Number(id), token!);
    },
  });

  return (
    <ModuleLayout title="Analytics Dashboard" subtitle="Budget, progress, spending & timeline — beautifully visualized." backHref={`/projects/${id}`}>
      {isLoading ? <div className="h-96 skeleton rounded-2xl" /> : data && (
        <FadeIn>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ModuleCard className="flex flex-col items-center"><ProgressRing value={data.budget_used_pct} size={80} label="Budget Used" /></ModuleCard>
            <ModuleCard><p className="text-sm text-[var(--muted)]">Remaining</p><p className="text-2xl font-bold">{formatCurrency(data.budget_remaining)}</p></ModuleCard>
            <ModuleCard><p className="text-sm text-[var(--muted)]">Progress</p><p className="text-2xl font-bold">{data.construction_progress}%</p></ModuleCard>
            <ModuleCard><p className="text-sm text-[var(--muted)]">Upcoming Payments</p><p className="text-2xl font-bold">{data.upcoming_payments.length}</p></ModuleCard>
          </div>

          <ModuleCard className="mt-6">
            <h3 className="font-semibold">Category Spending</h3>
            <div className="mt-4 space-y-4">
              {data.category_spending.map((c) => (
                <div key={c.category}>
                  <div className="flex justify-between text-sm">
                    <span>{c.category}</span>
                    <span>{formatCurrency(c.spent)} / {formatCurrency(c.budget)}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-[var(--muted-bg)]">
                    <div className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]" style={{ width: `${Math.min(100, (c.spent / c.budget) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </ModuleCard>

          <ModuleCard className="mt-6">
            <h3 className="font-semibold">Upcoming Payments</h3>
            <ul className="mt-4 space-y-3">
              {data.upcoming_payments.map((p) => (
                <li key={p.label} className="flex justify-between rounded-lg bg-[var(--muted-bg)] px-4 py-3 text-sm">
                  <span>{p.label}</span>
                  <span className="font-medium">{formatCurrency(p.amount)} · {p.due}</span>
                </li>
              ))}
            </ul>
          </ModuleCard>

          <ModuleCard className="mt-6">
            <h3 className="font-semibold">Timeline — Planned vs Actual</h3>
            <div className="mt-4 flex h-32 items-end gap-3">
              {data.timeline_data.map((d) => (
                <div key={d.month} className="flex flex-1 flex-col items-center gap-1">
                  <div className="flex w-full gap-0.5 items-end justify-center h-24">
                    <div className="w-3 rounded-t bg-[var(--primary)]/40" style={{ height: `${d.planned}%` }} title={`Planned ${d.planned}%`} />
                    <div className="w-3 rounded-t bg-[var(--primary)]" style={{ height: `${d.actual}%` }} title={`Actual ${d.actual}%`} />
                  </div>
                  <span className="text-[10px] text-[var(--muted)]">{d.month}</span>
                </div>
              ))}
            </div>
          </ModuleCard>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
