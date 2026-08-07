"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, AiBadge } from "@/components/design-system/module-layout";
import { HealthGauges } from "@/components/design-system/health-gauges";
import { FadeIn } from "@/components/design-system/motion";

export default function HealthPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();

  const { data, isLoading } = useQuery({
    queryKey: ["health", id],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.health(Number(id), token!);
    },
  });

  return (
    <ModuleLayout title="Home Health Score" subtitle="Budget, timeline, quality, documentation — at a glance." backHref={`/projects/${id}`}>
      {isLoading ? <div className="h-80 skeleton rounded-2xl" /> : data && (
        <FadeIn><HealthGauges overall={data.overall_score} metrics={data.metrics} /></FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
