"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, PiggyBank } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { formatCurrency } from "@/lib/utils";

export default function BudgetOptimizerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();

  const { data, isLoading } = useQuery({
    queryKey: ["budget-optimizer", id],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.budgetOptimizer(Number(id), token!);
    },
  });

  return (
    <ModuleLayout title="Budget Optimizer" subtitle="Smart savings without compromising quality." backHref={`/projects/${id}`}>
      {isLoading ? <div className="h-64 skeleton rounded-2xl" /> : data && (
        <FadeIn>
          <ModuleCard className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5">
            <div className="flex items-center gap-3">
              <PiggyBank className="h-8 w-8 text-emerald-600" />
              <div>
                <p className="text-sm text-[var(--muted)]">Total potential saving</p>
                <p className="text-3xl font-bold text-emerald-600">{formatCurrency(data.total_potential_saving)}</p>
              </div>
            </div>
          </ModuleCard>
          <div className="mt-6 space-y-4">
            {data.suggestions.map((s) => (
              <ModuleCard key={s.category}>
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--primary)]">{s.category}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded-lg bg-[var(--muted-bg)] px-3 py-1">{s.current_choice}</span>
                  <ArrowRight className="h-4 w-4 text-[var(--muted)]" />
                  <span className="rounded-lg bg-emerald-500/10 px-3 py-1 font-medium text-emerald-700">{s.suggested_choice}</span>
                </div>
                <p className="mt-3 text-sm text-[var(--muted)]">{s.reason}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <span className="font-bold text-emerald-600">Save {formatCurrency(s.estimated_saving)}</span>
                  <span className="text-[var(--muted)]">Quality impact: {s.quality_impact}</span>
                </div>
              </ModuleCard>
            ))}
          </div>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
