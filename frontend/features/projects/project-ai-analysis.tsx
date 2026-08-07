"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { aiService } from "@/services";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type { ProjectDashboard } from "@/types";

export function ProjectAIAnalysis({ project }: { project: ProjectDashboard }) {
  const { getApiToken } = useApiToken();
  const [activeTab, setActiveTab] = useState<"estimate" | "recommend" | null>(null);

  const { data: aiStatus } = useQuery({
    queryKey: ["ai-status"],
    queryFn: async () => {
      const token = await getApiToken();
      return aiService.status(token!);
    },
    refetchInterval: (query) => (query.state.data?.model_loaded ? false : 5000),
  });

  const estimateMutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      const meta = typeof window !== "undefined" ? sessionStorage.getItem(`byoh-project-meta-${project.id}`) : null;
      const parsed = meta ? JSON.parse(meta) : {};
      const scope = parsed.project_scope ?? project.project_scope ?? "full_build";
      return aiService.estimate(
        {
          plot_size: project.plot_size,
          built_up_area: project.built_up_area,
          floors: project.floors,
          city: project.city,
          budget: project.budget,
          project_scope: scope,
          category_ids: project.categories?.map((c) => c.category_id) ?? [],
          work_area: undefined,
          service_quantities: parsed.service_quantities ?? project.scope_data?.service_quantities ?? [],
          categories: project.categories?.map((c) => c.name) ?? [],
        },
        token!
      );
    },
    onSuccess: () => setActiveTab("estimate"),
  });

  const recommendMutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      return aiService.recommend(
        {
          project_id: project.id,
          budget: project.budget,
          construction_stage: project.construction_stage,
        },
        token!
      );
    },
    onSuccess: () => setActiveTab("recommend"),
  });

  const isLoading = estimateMutation.isPending || recommendMutation.isPending;
  const error = estimateMutation.error || recommendMutation.error;
  const modelReady = aiStatus?.model_loaded;
  const ollamaUp = aiStatus?.reachable;

  return (
    <div className="solid-card rounded-2xl p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[var(--primary-muted)] p-2 text-[var(--primary)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">AI Analysis</h2>
            <p className="text-sm text-[var(--muted)]">
              {modelReady
                ? "Powered by Ollama · Qwen2.5 1.5B · Ready"
                : ollamaUp
                  ? "Loading AI model — first run may take ~30s"
                  : "Ollama offline — quick estimates still available"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={isLoading}
            onClick={() => estimateMutation.mutate()}
          >
            {estimateMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Cost Estimate"
            )}
          </Button>
          <Button size="sm" disabled={isLoading} onClick={() => recommendMutation.mutate()}>
            {recommendMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Get Recommendations"
            )}
          </Button>
        </div>
      </div>

      {isLoading && (
        <p className="mt-4 rounded-xl border border-[var(--primary)]/20 bg-[var(--primary-muted)] p-3 text-sm text-[var(--foreground)]">
          {modelReady
            ? "Analyzing your project…"
            : "Loading Qwen2.5 into memory — please wait. This only happens once per session."}
        </p>
      )}

      {!ollamaUp && aiStatus !== undefined && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          Start Ollama, then run <code className="rounded bg-black/20 px-1">ollama run qwen2.5:1.5b</code> to enable
          live AI. Quick estimates work without it.
        </p>
      )}

      {error && (
        <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
          {(error as Error).message || "AI analysis failed."}
        </p>
      )}

      {activeTab === "estimate" && estimateMutation.data && (
        <div className="mt-6 space-y-4 border-t border-[var(--border)] pt-6">
          <p className="text-sm text-[var(--muted)]">
            {project.city} · {project.built_up_area.toLocaleString()} sqft · {project.floors} floor(s) · Budget{" "}
            {formatCurrency(project.budget)}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-[var(--muted)]">AI Total Estimate</span>
            <span className="text-2xl font-bold text-[var(--primary)]">
              {formatCurrency(estimateMutation.data.total_estimate)}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(estimateMutation.data.breakdown).map(([key, value]) => (
              <div key={key} className="flex justify-between rounded-lg bg-[var(--surface)] px-3 py-2 text-sm">
                <span className="capitalize text-[var(--muted)]">{key.replace(/-/g, " ")}</span>
                <span>{formatCurrency(value)}</span>
              </div>
            ))}
          </div>
          <p className="text-sm text-[var(--muted)]">{estimateMutation.data.notes}</p>
          {estimateMutation.data.methodology && (
            <p className="rounded-xl bg-[var(--muted-bg)] p-3 text-xs text-[var(--muted)]">
              {estimateMutation.data.methodology}
            </p>
          )}
          <p className="text-xs text-[var(--muted)]">
            Confidence: {Math.round(estimateMutation.data.confidence * 100)}%
          </p>
        </div>
      )}

      {activeTab === "recommend" && recommendMutation.data && (
        <div className="mt-6 space-y-4 border-t border-[var(--border)] pt-6">
          <p className="text-sm text-[var(--muted)]">{recommendMutation.data.summary}</p>
          <div className="space-y-3">
            {recommendMutation.data.recommendations.map((rec, i) => (
              <div key={i} className="rounded-xl bg-[var(--surface)] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{rec.category}</span>
                  <Badge
                    variant={
                      rec.priority === "high" ? "danger" : rec.priority === "medium" ? "warning" : "default"
                    }
                  >
                    {rec.priority}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">{rec.reason}</p>
                <p className="mt-2 text-sm text-[var(--primary)]">Est. {formatCurrency(rec.estimated_cost)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
