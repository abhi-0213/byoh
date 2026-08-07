"use client";

import { use, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Camera, Upload } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge, SeverityBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/design-system/progress-ring";

export default function InspectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();
  const [note, setNote] = useState("Bathroom tile work — ground floor");

  const mutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      return companionService.inspect(token!, note);
    },
  });

  return (
    <ModuleLayout title="AI Quality Inspector" subtitle="Upload construction photos for instant quality analysis." backHref={`/projects/${id}`}>
      <ModuleCard>
        <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-[var(--border)] p-8">
          <Camera className="h-10 w-10 text-[var(--muted)]" />
          <p className="mt-3 font-medium">Upload site photo</p>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} className="mt-4 w-full max-w-md rounded-xl border border-[var(--border)] bg-transparent p-3 text-sm" rows={2} placeholder="Describe the area…" />
          <Button className="mt-4" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            <Upload className="h-4 w-4" /> {mutation.isPending ? "Inspecting…" : "Run AI Inspection"}
          </Button>
        </div>
      </ModuleCard>

      {mutation.data && (
        <FadeIn>
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <ProgressRing value={mutation.data.overall_score} size={120} label="Quality Score" />
            <div className="flex-1">
              <p className="text-sm">{mutation.data.summary}</p>
              <h3 className="mt-4 font-semibold">Issues Found</h3>
              <ul className="mt-2 space-y-2">
                {mutation.data.issues.map((issue) => (
                  <li key={issue.issue} className="rounded-xl border border-[var(--border)] p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm">{issue.issue}</span>
                      <SeverityBadge severity={issue.severity} />
                      <span className="text-xs text-[var(--muted)]">{Math.round(issue.confidence * 100)}% confidence</span>
                    </div>
                    <p className="mt-1 text-sm text-[var(--muted)]">{issue.recommendation}</p>
                  </li>
                ))}
              </ul>
              <h3 className="mt-4 font-semibold text-emerald-600">Passed Checks</h3>
              <ul className="mt-2 space-y-1">
                {mutation.data.passed_checks.map((c) => (
                  <li key={c} className="text-sm text-[var(--muted)]">✓ {c}</li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
