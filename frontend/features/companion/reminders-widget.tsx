"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Bell, ChevronRight } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { FadeIn } from "@/components/design-system/motion";
import { SeverityBadge } from "@/components/design-system/module-layout";

export function RemindersWidget() {
  const { getApiToken } = useApiToken();
  const { data: reminders, isLoading } = useQuery({
    queryKey: ["dashboard-reminders"],
    queryFn: async () => {
      const token = await getApiToken();
      if (!token) return [];
      return companionService.dashboardReminders(token);
    },
  });

  return (
    <FadeIn>
      <div className="solid-card rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-semibold">
            <Bell className="h-4 w-4 text-[var(--primary)]" /> AI Reminders
          </h3>
          <Link href="/companion" className="text-xs text-[var(--primary)] hover:underline">
            View all
          </Link>
        </div>
        {isLoading ? (
          <div className="mt-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 skeleton rounded-xl" />
            ))}
          </div>
        ) : !reminders?.length ? (
          <p className="mt-4 text-sm text-[var(--muted)]">Create a project to receive intelligent reminders.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {reminders.slice(0, 4).map((r) => (
              <li key={r.id} className="flex items-start gap-3 rounded-xl border border-[var(--border)] p-3">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{r.title}</p>
                    <SeverityBadge severity={r.priority === "critical" ? "high" : r.priority} />
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)] line-clamp-2">{r.message}</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </FadeIn>
  );
}
