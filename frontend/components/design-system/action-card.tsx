"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { HoverLift } from "./motion";

export function ActionCard({
  href,
  onClick,
  icon,
  title,
  description,
  gradient,
  className,
}: {
  href?: string;
  onClick?: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient?: string;
  className?: string;
}) {
  const content = (
    <HoverLift>
      <div
        className={cn(
          "group relative overflow-hidden rounded-2xl border border-[var(--border)] p-5 transition-all",
          "bg-[var(--card-solid)] hover:border-[var(--primary)]/30",
          className
        )}
      >
        {gradient && (
          <div
            className={cn(
              "pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-20 blur-2xl",
              gradient
            )}
          />
        )}
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-muted)] text-[var(--primary)]">
            {icon}
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--primary)]" />
        </div>
        <h3 className="relative mt-4 font-semibold">{title}</h3>
        <p className="relative mt-1 text-sm text-[var(--muted)]">{description}</p>
      </div>
    </HoverLift>
  );

  if (href) return <Link href={href}>{content}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className="w-full text-left">{content}</button>;
  return content;
}

export function PageHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 text-[var(--muted)]">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
