"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FadeIn } from "@/components/design-system/motion";
import { PageHeader } from "@/components/design-system/action-card";
import { cn } from "@/lib/utils";

export function ModuleLayout({
  title,
  subtitle,
  backHref,
  children,
  className,
  badge,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  children: React.ReactNode;
  className?: string;
  badge?: string;
}) {
  return (
    <div className={cn("space-y-8 pb-8", className)}>
      {backHref && (
        <Link href={backHref} className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)]">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
      )}
      <FadeIn>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <PageHeader title={title} subtitle={subtitle} />
          {badge && (
            <span className="rounded-full bg-[var(--primary-muted)] px-3 py-1 text-xs font-medium text-[var(--primary)]">
              {badge}
            </span>
          )}
        </div>
      </FadeIn>
      {children}
    </div>
  );
}

export function ModuleCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("solid-card rounded-2xl border border-[var(--border)] p-6 shadow-[var(--shadow-sm)]", className)}>
      {children}
    </div>
  );
}

export function AiBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-indigo-500/10 to-violet-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--primary)]">
      AI Preview
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: string }) {
  const colors = {
    low: "bg-emerald-500/10 text-emerald-600",
    medium: "bg-amber-500/10 text-amber-600",
    high: "bg-rose-500/10 text-rose-600",
    critical: "bg-rose-500/15 text-rose-700",
  };
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium capitalize", colors[severity as keyof typeof colors] ?? colors.medium)}>
      {severity}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    completed: "bg-emerald-500/10 text-emerald-600",
    in_progress: "bg-blue-500/10 text-blue-600",
    upcoming: "bg-amber-500/10 text-amber-600",
    pending: "bg-[var(--muted-bg)] text-[var(--muted)]",
  };
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", map[status] ?? map.pending)}>
      {status.replace("_", " ")}
    </span>
  );
}
