"use client";

import { ProgressRing } from "@/components/design-system/progress-ring";
import { cn } from "@/lib/utils";
import type { HealthMetric } from "@/types/companion";

const statusColors = {
  excellent: "from-emerald-500 to-teal-500",
  good: "from-blue-500 to-cyan-500",
  warning: "from-amber-500 to-orange-500",
  critical: "from-rose-500 to-red-500",
};

export function HealthGauges({
  overall,
  metrics,
}: {
  overall: number;
  metrics: HealthMetric[];
}) {
  return (
    <div className="space-y-8">
      <div className="flex justify-center">
        <ProgressRing value={overall} size={140} label="Home Health" sublabel="Overall score" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => (
          <div key={m.label} className="solid-card rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{m.label}</p>
              <span className={cn("rounded-full bg-gradient-to-r px-2 py-0.5 text-xs font-bold text-white", statusColors[m.status])}>
                {m.score}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--muted-bg)]">
              <div
                className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-700", statusColors[m.status])}
                style={{ width: `${m.score}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-[var(--muted)]">{m.insight}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MiniGauge({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <ProgressRing value={value} size={72} strokeWidth={6} />
      <p className="mt-2 text-xs text-[var(--muted)]">{label}</p>
    </div>
  );
}
