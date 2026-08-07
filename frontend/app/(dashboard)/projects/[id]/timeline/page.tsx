"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Circle } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, AiBadge, StatusPill } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { ProgressRing } from "@/components/design-system/progress-ring";
import { cn } from "@/lib/utils";

export default function TimelinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();

  const { data, isLoading } = useQuery({
    queryKey: ["timeline", id],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.timeline(Number(id), token!);
    },
  });

  return (
    <ModuleLayout title="Construction Timeline" subtitle="Amazon-style progress tracking — see exactly where you are." backHref={`/projects/${id}`}>
      {isLoading ? <div className="h-96 skeleton rounded-2xl" /> : data && (
        <FadeIn>
          <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start">
            <ProgressRing value={data.overall_progress} size={120} label="Overall" />
            <div className="flex-1 space-y-0">
              {data.stages.map((stage, i) => (
                <div key={stage.slug} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full",
                      stage.status === "completed" ? "bg-emerald-500 text-white" :
                      stage.status === "in_progress" ? "bg-[var(--primary)] text-white" : "border-2 border-[var(--border)]"
                    )}>
                      {stage.status === "completed" ? <Check className="h-4 w-4" /> : <Circle className="h-3 w-3" />}
                    </div>
                    {i < data.stages.length - 1 && <div className="w-0.5 flex-1 bg-[var(--border)] min-h-[2rem]" />}
                  </div>
                  <div className="pb-8 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium">{stage.name}</h3>
                      <StatusPill status={stage.status} />
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="h-2 flex-1 max-w-xs rounded-full bg-[var(--muted-bg)]">
                        <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${stage.progress}%` }} />
                      </div>
                      <span className="text-xs text-[var(--muted)]">{stage.progress}% · {stage.estimated_days}d</span>
                    </div>
                  </div>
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
