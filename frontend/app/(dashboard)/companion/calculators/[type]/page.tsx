"use client";

import { use, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { companionService } from "@/services";
import { formatCurrency } from "@/lib/utils";

const LABELS: Record<string, string> = {
  tiles: "Tiles",
  paint: "Paint",
  granite: "Granite",
  "false-ceiling": "False Ceiling",
  wallpaper: "Wallpaper",
  wood: "Wood",
  "electrical-wiring": "Electrical Wiring",
  "plumbing-pipes": "Plumbing Pipes",
};

export default function CalculatorPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = use(params);
  const [length, setLength] = useState("12");
  const [width, setWidth] = useState("10");
  const [wastage, setWastage] = useState("10");
  const [grade, setGrade] = useState("standard");

  const mutation = useMutation({
    mutationFn: () =>
      companionService.calculateMaterial({
        calc_type: type,
        length_ft: Number(length),
        width_ft: Number(width),
        wastage_pct: Number(wastage),
        grade,
      }),
  });

  return (
    <ModuleLayout
      title={`${LABELS[type] ?? type} Calculator`}
      subtitle="Estimated quantities with market-rate cost range."
      backHref="/companion/calculators"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <ModuleCard>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-[var(--muted)]">Length (ft)</label>
              <Input type="number" value={length} onChange={(e) => setLength(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-sm text-[var(--muted)]">Width (ft)</label>
              <Input type="number" value={width} onChange={(e) => setWidth(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-sm text-[var(--muted)]">Wastage %</label>
              <Input type="number" value={wastage} onChange={(e) => setWastage(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-sm text-[var(--muted)]">Grade</label>
              <select value={grade} onChange={(e) => setGrade(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border)] bg-transparent px-3 py-2 text-sm">
                <option value="economy">Economy</option>
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
                <option value="luxury">Luxury</option>
              </select>
            </div>
            <Button onClick={() => mutation.mutate()} disabled={mutation.isPending} className="w-full">
              {mutation.isPending ? "Calculating…" : "Calculate"}
            </Button>
          </div>
        </ModuleCard>

        {mutation.data && (
          <FadeIn>
            <ModuleCard>
              <h3 className="font-semibold">Results</h3>
              <p className="mt-4 text-3xl font-bold">
                {mutation.data.quantity} <span className="text-lg font-normal text-[var(--muted)]">{mutation.data.unit}</span>
              </p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Estimated cost: {formatCurrency(mutation.data.estimated_cost_min)} – {formatCurrency(mutation.data.estimated_cost_max)}
              </p>
              <p className="mt-4 text-sm text-[var(--muted)]">{mutation.data.notes}</p>
            </ModuleCard>
          </FadeIn>
        )}
      </div>
      <AiBadge />
    </ModuleLayout>
  );
}
