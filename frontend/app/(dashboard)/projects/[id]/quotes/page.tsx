"use client";

import { use, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, FileUp, Upload } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export default function QuotesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = Number(id);
  const { getApiToken } = useApiToken();
  const qc = useQueryClient();
  const [filename, setFilename] = useState("vendor-quotation.pdf");

  const { data: quotes } = useQuery({
    queryKey: ["quotes", projectId],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.quotes(projectId, token!);
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const token = await getApiToken();
      return companionService.analyzeQuote(projectId, filename, token!);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["quotes", projectId] }),
  });

  const latest = analyzeMutation.data ?? quotes?.[0];
  const analysis = latest?.analysis as Record<string, unknown> | undefined;

  return (
    <ModuleLayout title="AI Quote Analyzer" subtitle="Upload quotations — spot hidden charges and unfair pricing." backHref={`/projects/${id}`}>
      <ModuleCard>
        <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-[var(--border)] p-8">
          <Upload className="h-10 w-10 text-[var(--muted)]" />
          <p className="mt-3 font-medium">Upload quotation PDF</p>
          <p className="text-sm text-[var(--muted)]">Mock analysis — demonstrates final AI vision</p>
          <input type="text" value={filename} onChange={(e) => setFilename(e.target.value)} className="mt-4 rounded-lg border border-[var(--border)] px-3 py-2 text-sm" placeholder="filename.pdf" />
          <Button className="mt-4" onClick={() => analyzeMutation.mutate()} disabled={analyzeMutation.isPending}>
            <FileUp className="h-4 w-4" /> {analyzeMutation.isPending ? "Analyzing…" : "Analyze Quote"}
          </Button>
        </div>
      </ModuleCard>

      {analysis && (
        <FadeIn>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ModuleCard><p className="text-sm text-[var(--muted)]">Total</p><p className="text-xl font-bold">{formatCurrency(analysis.total_cost as number)}</p></ModuleCard>
            <ModuleCard><p className="text-sm text-[var(--muted)]">Labour</p><p className="text-xl font-bold">{formatCurrency(analysis.labour_cost as number)}</p></ModuleCard>
            <ModuleCard><p className="text-sm text-[var(--muted)]">Material</p><p className="text-xl font-bold">{formatCurrency(analysis.material_cost as number)}</p></ModuleCard>
            <ModuleCard><p className="text-sm text-[var(--muted)]">vs Market</p><p className="text-xl font-bold text-rose-600">+{(analysis.market_comparison as { difference_pct: number })?.difference_pct}%</p></ModuleCard>
          </div>
          <ModuleCard className="mt-4">
            <h3 className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4 text-amber-500" /> Suspicious Items</h3>
            <ul className="mt-3 space-y-2">
              {(analysis.suspicious_items as Array<{ item: string; flag: string }>)?.map((s) => (
                <li key={s.item} className="rounded-lg bg-rose-500/5 p-3 text-sm"><strong>{s.item}</strong> — {s.flag}</li>
              ))}
            </ul>
            <p className="mt-4 rounded-lg bg-[var(--primary-muted)] p-3 text-sm">{String(analysis.recommendation)}</p>
          </ModuleCard>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
