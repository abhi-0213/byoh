"use client";

import { useQuery } from "@tanstack/react-query";
import { Lightbulb } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge, SeverityBadge } from "@/components/design-system/module-layout";
import { FadeIn, StaggerList, StaggerItem } from "@/components/design-system/motion";

export default function ForgettingPage() {
  const { getApiToken } = useApiToken();
  const { data, isLoading } = useQuery({
    queryKey: ["forgetting"],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.forgetting(token!);
    },
  });

  return (
    <ModuleLayout
      title="What Am I Forgetting?"
      subtitle="Wenestu's signature feature — proactive reminders before expensive retrofits."
      backHref="/companion"
      badge="Signature Feature"
    >
      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-20 skeleton rounded-xl" />)}</div>
      ) : data && (
        <FadeIn>
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
            <div className="flex gap-3">
              <Lightbulb className="h-5 w-5 shrink-0 text-amber-500" />
              <p className="text-sm">{data.intro}</p>
            </div>
          </div>
          <StaggerList className="mt-6 space-y-3">
            {data.items.map((item) => (
              <StaggerItem key={item.item}>
                <ModuleCard className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium">{item.item}</h3>
                      <SeverityBadge severity={item.urgency === "Critical" ? "high" : item.urgency === "High" ? "medium" : "low"} />
                      <span className="rounded-full bg-[var(--muted-bg)] px-2 py-0.5 text-[10px] text-[var(--muted)]">{item.category}</span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--muted)]">Plan during: {item.when_to_plan}</p>
                  </div>
                  <p className="text-sm font-medium text-rose-600">{item.cost_if_missed}</p>
                </ModuleCard>
              </StaggerItem>
            ))}
          </StaggerList>
          <p className="mt-6 text-sm text-[var(--muted)]">{data.proactive_tip}</p>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
