"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge, SeverityBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";

export default function RemindersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();

  const { data, isLoading } = useQuery({
    queryKey: ["reminders", id],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.reminders(Number(id), token!);
    },
  });

  return (
    <ModuleLayout title="AI Reminders" subtitle="Intelligent alerts before costly mistakes happen." backHref={`/projects/${id}`}>
      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 skeleton rounded-xl" />)}</div>
      ) : (
        <FadeIn>
          <div className="space-y-3">
            {data?.map((r) => (
              <ModuleCard key={r.id} className="flex gap-4">
                <Bell className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium">{r.title}</h3>
                    <SeverityBadge severity={r.priority === "critical" ? "high" : r.priority} />
                  </div>
                  <p className="mt-1 text-sm text-[var(--muted)]">{r.message}</p>
                  {r.due_date && <p className="mt-2 text-xs text-[var(--primary)]">Due: {r.due_date}</p>}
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
