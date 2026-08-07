"use client";

import { use } from "react";
import { useMutation } from "@tanstack/react-query";
import { Compass, Upload } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/design-system/progress-ring";

export default function VastuPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();

  const mutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      return companionService.vastu(token!);
    },
  });

  return (
    <ModuleLayout title="Vastu Assistant" subtitle="Optional floor plan analysis — suggestions, not rules." backHref={`/projects/${id}`} badge="Optional">
      <ModuleCard>
        <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-[var(--border)] p-8">
          <Compass className="h-10 w-10 text-amber-500" />
          <p className="mt-3 font-medium">Upload floor plan</p>
          <p className="text-sm text-[var(--muted)]">Mock Vastu analysis — for guidance only</p>
          <Button className="mt-4" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            <Upload className="h-4 w-4" /> {mutation.isPending ? "Analyzing…" : "Analyze Vastu"}
          </Button>
        </div>
      </ModuleCard>
      {mutation.data && (
        <FadeIn>
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <ProgressRing value={mutation.data.overall_score} size={100} label="Vastu Score" />
            <div className="flex-1">
              <p className="text-sm">{mutation.data.summary}</p>
              <div className="mt-4 space-y-3">
                {mutation.data.rooms.map((room) => (
                  <ModuleCard key={room.room}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-medium">{room.room}</h3>
                      <span className="text-sm font-bold">{room.score}/100</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">Current: {room.current} · Ideal: {room.ideal}</p>
                    <p className="mt-2 text-sm">{room.suggestion}</p>
                  </ModuleCard>
                ))}
              </div>
            </div>
          </div>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
