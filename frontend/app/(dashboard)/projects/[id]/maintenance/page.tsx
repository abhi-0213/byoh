"use client";

import { use } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Wrench } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge, SeverityBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export default function MaintenancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = Number(id);
  const { getApiToken } = useApiToken();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["maintenance", projectId],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.maintenance(projectId, token!);
    },
  });

  const enableMutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      return companionService.enableMaintenance(projectId, token!);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["maintenance", projectId] }),
  });

  return (
    <ModuleLayout title="Maintenance Mode" subtitle="Post-completion home care — never miss a service again." backHref={`/projects/${id}`}>
      {!data?.maintenance_mode && (
        <ModuleCard className="bg-gradient-to-br from-teal-500/10 to-cyan-500/5">
          <p className="text-sm">Switch to Maintenance Mode when your project is complete to track ongoing home care.</p>
          <Button className="mt-4" onClick={() => enableMutation.mutate()} disabled={enableMutation.isPending}>
            <Wrench className="h-4 w-4" /> Enable Maintenance Mode
          </Button>
        </ModuleCard>
      )}
      {isLoading ? <div className="h-64 skeleton rounded-xl" /> : data && (
        <FadeIn>
          <div className="space-y-3">
            {data.items.map((item) => (
              <ModuleCard key={item.task} className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Wrench className="h-5 w-5 text-[var(--primary)]" />
                  <div>
                    <p className="font-medium">{item.task}</p>
                    <p className="text-xs text-[var(--muted)]">{item.frequency} · Next: {item.next_due}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <SeverityBadge severity={item.priority === "high" ? "high" : "medium"} />
                  <span className="text-sm">{formatCurrency(item.estimated_cost)}</span>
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
