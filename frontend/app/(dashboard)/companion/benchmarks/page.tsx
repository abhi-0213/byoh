"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Input } from "@/components/ui/input";
import { companionService } from "@/services";
import { formatCurrency } from "@/lib/utils";

export default function BenchmarksPage() {
  const [city, setCity] = useState("Hyderabad");
  const [area, setArea] = useState("1800");

  const { data, isLoading } = useQuery({
    queryKey: ["benchmarks", city, area],
    queryFn: () => companionService.benchmarks(city, Number(area)),
  });

  return (
    <ModuleLayout
      title="Cost Benchmarks"
      subtitle="Anonymous comparison with similar homes in your city — know if you're paying fair."
      backHref="/companion"
      badge="Market Data"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm text-[var(--muted)]">City</label>
          <Input value={city} onChange={(e) => setCity(e.target.value)} className="mt-1" />
        </div>
        <div>
          <label className="text-sm text-[var(--muted)]">Built-up area (sq ft)</label>
          <Input type="number" value={area} onChange={(e) => setArea(e.target.value)} className="mt-1" />
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 skeleton rounded-2xl" />
      ) : data && (
        <FadeIn>
          <p className="text-sm text-[var(--muted)]">Based on {data.sample_size.toLocaleString()} anonymous projects · {data.built_up_area} sqft · {data.city}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {data.metrics.map((m) => (
              <ModuleCard key={m.label}>
                <p className="text-sm text-[var(--muted)]">{m.label}</p>
                <p className="mt-1 text-2xl font-bold">{formatCurrency(m.value)}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{m.percentile}th percentile vs similar homes</p>
                <div className="mt-3 h-2 rounded-full bg-[var(--muted-bg)]">
                  <div className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]" style={{ width: `${m.percentile}%` }} />
                </div>
              </ModuleCard>
            ))}
          </div>
          <ModuleCard className="mt-6">
            <h3 className="font-semibold">Cost Trend (₹/sqft)</h3>
            <div className="mt-4 flex h-32 items-end gap-2">
              {(data.charts.construction_cost_trend as Array<{ month: string; avg: number }>).map((d) => (
                <div key={d.month} className="flex flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t bg-gradient-to-t from-[var(--primary)] to-[var(--accent)]" style={{ height: `${(d.avg / 1900) * 100}%` }} />
                  <span className="text-[10px] text-[var(--muted)]">{d.month}</span>
                </div>
              ))}
            </div>
          </ModuleCard>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
