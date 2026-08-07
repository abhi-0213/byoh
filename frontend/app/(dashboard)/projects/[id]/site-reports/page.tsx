"use client";

import { use, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Cloud, Plus } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SiteReportsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = Number(id);
  const { getApiToken } = useApiToken();
  const qc = useQueryClient();
  const [workToday, setWorkToday] = useState("");
  const [workTomorrow, setWorkTomorrow] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["site-reports", projectId],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.siteReports(projectId, token!);
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      return companionService.createSiteReport(projectId, {
        report_date: new Date().toISOString().slice(0, 10),
        work_today: workToday,
        work_tomorrow: workTomorrow,
        weather: "Clear, 32°C",
        progress_pct: 40,
        timeline_impact: "none",
      }, token!);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site-reports", projectId] });
      setWorkToday("");
      setWorkTomorrow("");
    },
  });

  return (
    <ModuleLayout title="Daily Site Report" subtitle="Today's work, tomorrow's plan, weather & timeline impact." backHref={`/projects/${id}`}>
      <ModuleCard>
        <h3 className="font-semibold">Log today&apos;s work</h3>
        <div className="mt-4 space-y-3">
          <Input placeholder="Today's work completed…" value={workToday} onChange={(e) => setWorkToday(e.target.value)} />
          <Input placeholder="Tomorrow's planned work…" value={workTomorrow} onChange={(e) => setWorkTomorrow(e.target.value)} />
          <Button onClick={() => createMutation.mutate()} disabled={!workToday || createMutation.isPending}>
            <Plus className="h-4 w-4" /> Add Report
          </Button>
        </div>
      </ModuleCard>

      {isLoading ? <div className="h-40 skeleton rounded-xl" /> : (
        <FadeIn>
          <div className="mt-6 space-y-4">
            {data?.length ? data.map((r) => (
              <ModuleCard key={r.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{r.report_date}</p>
                  <span className="flex items-center gap-1 text-sm text-[var(--muted)]"><Cloud className="h-4 w-4" /> {r.weather}</span>
                </div>
                <p className="mt-3 text-sm"><strong>Today:</strong> {r.work_today || "—"}</p>
                <p className="mt-1 text-sm"><strong>Tomorrow:</strong> {r.work_tomorrow || "—"}</p>
                <p className="mt-2 text-xs text-[var(--muted)]">Progress: {r.progress_pct}% · Timeline impact: {r.timeline_impact}</p>
              </ModuleCard>
            )) : (
              <p className="text-sm text-[var(--muted)]">No site reports yet. Log your first daily update above.</p>
            )}
          </div>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
