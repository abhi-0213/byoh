"use client";

import { Sparkles, Palette, Calculator, TrendingDown, Calendar, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";

type WidgetType = "cost" | "design" | "material" | "budget" | "timeline";

const WIDGETS: { id: WidgetType; title: string; icon: React.ReactNode; description: string }[] = [
  { id: "cost", title: "AI Cost Estimator", icon: <Calculator className="h-5 w-5" />, description: "Get instant construction cost breakdown" },
  { id: "design", title: "AI Design Generator", icon: <Palette className="h-5 w-5" />, description: "Visualize rooms in your preferred style" },
  { id: "material", title: "AI Material Advisor", icon: <Sparkles className="h-5 w-5" />, description: "Best materials for your climate & budget" },
  { id: "budget", title: "AI Budget Optimizer", icon: <TrendingDown className="h-5 w-5" />, description: "Reduce costs without compromising quality" },
  { id: "timeline", title: "AI Timeline Planner", icon: <Calendar className="h-5 w-5" />, description: "Realistic project schedule" },
];

function mockResponse(type: WidgetType, budget: number) {
  switch (type) {
    case "cost":
      return {
        summary: "Estimated total construction cost based on your project parameters.",
        data: { structure: budget * 0.45, finishing: budget * 0.35, mep: budget * 0.12, contingency: budget * 0.08 },
      };
    case "design":
      return {
        summary: "Modern open-plan living with warm neutrals and natural light.",
        data: { style: "Modern Minimal", palette: ["Warm White", "Oak Wood", "Charcoal Accent"], rooms: 4 },
      };
    case "material":
      return {
        summary: "Recommended materials optimized for Indian climate and durability.",
        data: { flooring: "Vitrified Tiles (800×800)", paint: "Low-VOC Emulsion", roofing: "RCC with waterproofing" },
      };
    case "budget":
      return {
        summary: "Potential savings of ₹4.2L identified without quality compromise.",
        data: { savings: 420000, tips: ["Bulk tile purchase", "Standard modular kitchen", "Phased landscaping"] },
      };
    case "timeline":
      return {
        summary: "Realistic 11-month construction timeline for your project.",
        data: { months: 11, phases: ["Foundation: 6w", "Structure: 12w", "Finishing: 16w", "Handover: 2w"] },
      };
  }
}

export function AIWidgetsPanel({ budget = 5000000 }: { budget?: number }) {
  const [active, setActive] = useState<WidgetType | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof mockResponse> | null>(null);

  const runWidget = (type: WidgetType) => {
    setActive(type);
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      setResult(mockResponse(type, budget));
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-[var(--primary)]" />
        <h3 className="font-semibold">AI Companion</h3>
        <span className="rounded-full bg-[var(--primary-muted)] px-2 py-0.5 text-xs text-[var(--primary)]">Beta</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {WIDGETS.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => runWidget(w.id)}
            className={cn(
              "rounded-xl border p-4 text-left transition-all hover:border-[var(--primary)]/40 hover:bg-[var(--primary-muted)]",
              active === w.id ? "border-[var(--primary)] bg-[var(--primary-muted)]" : "border-[var(--border)] bg-[var(--card-solid)]"
            )}
          >
            <div className="text-[var(--primary)]">{w.icon}</div>
            <p className="mt-2 text-sm font-medium">{w.title}</p>
            <p className="mt-0.5 text-xs text-[var(--muted)]">{w.description}</p>
          </button>
        ))}
      </div>
      {active && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-5">
          {loading ? (
            <div className="flex items-center gap-3 text-[var(--muted)]">
              <Loader2 className="h-5 w-5 animate-spin text-[var(--primary)]" />
              AI is analyzing your project...
            </div>
          ) : result ? (
            <div>
              <p className="text-sm">{result.summary}</p>
              <div className="mt-4 space-y-2">
                {Object.entries(result.data).map(([key, val]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="capitalize text-[var(--muted)]">{key.replace(/_/g, " ")}</span>
                    <span className="font-medium">
                      {typeof val === "number" && key !== "months" && key !== "rooms"
                        ? formatCurrency(val)
                        : Array.isArray(val)
                          ? val.join(", ")
                          : String(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function AIWidgetsCompact({ budget }: { budget?: number }) {
  return (
    <div className="glass-card rounded-2xl p-5">
      <AIWidgetsPanel budget={budget} />
    </div>
  );
}
