"use client";

import { Check, Circle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";
import { FadeIn } from "./motion";

export interface TimelineStage {
  id: string;
  title: string;
  description: string;
  duration: string;
  costPct: number;
  status: "completed" | "active" | "upcoming";
  checklist?: string[];
}

export function ConstructionTimeline({
  stages,
  totalBudget,
}: {
  stages: TimelineStage[];
  totalBudget: number;
}) {
  return (
    <div className="relative space-y-0">
      {stages.map((stage, i) => (
        <FadeIn key={stage.id} delay={i * 0.03}>
          <div className="relative flex gap-4 pb-8 last:pb-0">
            {i < stages.length - 1 && (
              <div
                className={cn(
                  "absolute left-[15px] top-8 h-[calc(100%-8px)] w-0.5",
                  stage.status === "completed" ? "bg-[var(--primary)]" : "bg-[var(--border)]"
                )}
              />
            )}
            <div className="relative z-10 shrink-0">
              {stage.status === "completed" ? (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-white">
                  <Check className="h-4 w-4" />
                </div>
              ) : stage.status === "active" ? (
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[var(--primary)] bg-[var(--primary-muted)]">
                  <Clock className="h-4 w-4 text-[var(--primary)]" />
                </div>
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card-solid)]">
                  <Circle className="h-3 w-3 text-[var(--muted)]" />
                </div>
              )}
            </div>
            <div
              className={cn(
                "flex-1 rounded-2xl border p-4 transition-all",
                stage.status === "active"
                  ? "border-[var(--primary)] bg-[var(--primary-muted)] shadow-[var(--shadow-glow)]"
                  : "border-[var(--border)] bg-[var(--card-solid)]"
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-semibold">{stage.title}</h4>
                  <p className="mt-1 text-sm text-[var(--muted)]">{stage.description}</p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                    stage.status === "completed" && "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                    stage.status === "active" && "bg-[var(--primary-muted)] text-[var(--primary)]",
                    stage.status === "upcoming" && "bg-[var(--muted-bg)] text-[var(--muted)]"
                  )}
                >
                  {stage.status}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--muted)]">
                <span>⏱ {stage.duration}</span>
                <span>💰 ~{formatCurrency(totalBudget * stage.costPct)}</span>
              </div>
              {stage.checklist && stage.status !== "upcoming" && (
                <ul className="mt-3 space-y-1.5 border-t border-[var(--border)] pt-3">
                  {stage.checklist.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm">
                      <span className="text-[var(--primary)]">○</span>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </FadeIn>
      ))}
    </div>
  );
}
