"use client";

import { use, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { ProgressRing } from "@/components/design-system/progress-ring";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default function RoadmapPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = Number(id);
  const { getApiToken } = useApiToken();
  const qc = useQueryClient();
  const [openPhase, setOpenPhase] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["roadmap", projectId],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.roadmap(projectId, token!);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ itemId, completed }: { itemId: number; completed: boolean }) => {
      const token = await getApiToken();
      return companionService.toggleChecklist(itemId, completed, token!);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["roadmap", projectId] }),
  });

  return (
    <ModuleLayout
      title={data?.roadmap_type === "partial_work" ? "Service Roadmap" : "AI Home Roadmap"}
      subtitle={
        data?.roadmap_type === "partial_work"
          ? data.scope_summary
            ? `Focused plan for ${data.scope_summary} — not a full home build.`
            : "Focused plan for your selected work only."
          : "Complete construction plan — from permissions to handover."
      }
      backHref={`/projects/${id}`}
      badge={data?.roadmap_type === "partial_work" ? "Partial Work" : "Full Build"}
    >
      {isLoading ? (
        <div className="h-96 skeleton rounded-2xl" />
      ) : data && (
        <FadeIn>
          <div className="grid gap-6 lg:grid-cols-4">
            <ModuleCard className="lg:col-span-1 flex flex-col items-center">
              <ProgressRing value={data.overall_progress} size={100} label="Progress" />
              <p className="mt-4 text-sm text-[var(--muted)]">{data.total_duration_days} days estimated</p>
              <p className="text-lg font-bold">{formatCurrency(data.total_budget)}</p>
              <p className="text-xs text-[var(--muted)]">
                {data.roadmap_type === "partial_work" ? "Service estimate" : "Total budget estimate"}
              </p>
            </ModuleCard>
            <div className="lg:col-span-3 space-y-4">
              {Object.entries(data.phases).map(([phase, stages]) => (
                <div key={phase} className="solid-card rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenPhase(openPhase === phase ? null : phase)}
                    className="flex w-full items-center justify-between p-4 text-left hover:bg-[var(--muted-bg)]/50"
                  >
                    <span className="font-semibold">{phase}</span>
                    <span className="flex items-center gap-2 text-sm text-[var(--muted)]">
                      {stages.length} stages
                      {openPhase === phase ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </span>
                  </button>
                  {openPhase === phase && (
                    <div className="border-t border-[var(--border)] p-4 space-y-4">
                      {stages.map((stage) => (
                        <div key={stage.id} className="rounded-xl border border-[var(--border)] p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h4 className="font-medium">{stage.name}</h4>
                              <p className="mt-1 text-sm text-[var(--muted)]">{stage.description}</p>
                            </div>
                            <div className="text-right text-sm">
                              <p className="font-medium">{formatCurrency(stage.estimated_budget)}</p>
                              <p className="text-[var(--muted)]">{stage.estimated_duration_days} days</p>
                            </div>
                          </div>
                          <div className="mt-3 h-1.5 rounded-full bg-[var(--muted-bg)]">
                            <div className="h-full rounded-full bg-[var(--primary)] transition-all" style={{ width: `${stage.progress}%` }} />
                          </div>
                          <ul className="mt-4 space-y-2">
                            {stage.checklist_items.map((item) => (
                              <li key={item.id}>
                                <button
                                  type="button"
                                  onClick={() => toggleMutation.mutate({ itemId: item.id, completed: !item.completed })}
                                  className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm hover:bg-[var(--muted-bg)]"
                                >
                                  <span className={cn(
                                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                                    item.completed ? "border-emerald-500 bg-emerald-500 text-white" : "border-[var(--border)]"
                                  )}>
                                    {item.completed && <Check className="h-3 w-3" />}
                                  </span>
                                  <span className={item.completed ? "text-[var(--muted)] line-through" : ""}>{item.title}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
