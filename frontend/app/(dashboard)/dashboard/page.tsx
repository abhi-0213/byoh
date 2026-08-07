"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Plus, ArrowRight } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { projectService, bookingService } from "@/services";
import { PageHeader } from "@/components/design-system/action-card";
import { FadeIn, StaggerList, StaggerItem } from "@/components/design-system/motion";
import { ProgressRing } from "@/components/design-system/progress-ring";
import { MetricCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/design-system/empty-state";
import { SkeletonGrid } from "@/components/design-system/skeleton";
import { formatCurrency } from "@/lib/utils";
import { AIWidgetsCompact } from "@/components/design-system/ai-widgets";
import { RemindersWidget } from "@/features/companion/reminders-widget";

export default function ProjectsDashboardPage() {
  const { getApiToken } = useApiToken();

  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const token = await getApiToken();
      return projectService.list(token!);
    },
  });

  const { data: bookings } = useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const token = await getApiToken();
      return bookingService.list(token!);
    },
  });

  const totalBudget = projects?.items.reduce((s, p) => s + (p.budget ?? 0), 0) ?? 0;
  const avgProgress =
    projects?.items.length
      ? projects.items.reduce((s, p) => s + p.progress, 0) / projects.items.length
      : 0;
  const pendingBookings = bookings?.items.filter((b) => b.status === "pending").length ?? 0;

  return (
    <div className="space-y-8">
      <FadeIn>
        <PageHeader
          title="Your Projects"
          subtitle="Track progress, budget, and next steps for every home you're building."
          action={
            <Link href="/projects/new">
              <Button><Plus className="h-4 w-4" /> New Project</Button>
            </Link>
          }
        />
      </FadeIn>

      {isLoading ? (
        <SkeletonGrid count={3} />
      ) : projects?.items.length === 0 ? (
        <EmptyState
          icon="🏠"
          title="No projects yet"
          description="Start your home building journey with our guided AI wizard."
          actionLabel="Create New Home"
          action={() => (window.location.href = "/projects/new")}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Active Projects" value={String(projects?.total ?? 0)} />
            <MetricCard label="Total Budget" value={formatCurrency(totalBudget)} />
            <MetricCard label="Avg Progress" value={`${Math.round(avgProgress)}%`} />
            <MetricCard label="Pending Requests" value={String(pendingBookings)} />
          </div>

          <StaggerList className="grid gap-4 sm:grid-cols-2">
            {projects?.items.map((project) => (
              <StaggerItem key={project.id}>
                <Link href={`/projects/${project.id}`}>
                  <div className="solid-card group rounded-2xl p-6 transition-all hover:border-[var(--primary)]/30 hover:shadow-[var(--shadow-lg)]">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-lg font-semibold">{project.name}</h3>
                        <p className="mt-1 text-sm text-[var(--muted)]">{project.city} · {project.built_up_area} sqft</p>
                        <p className="mt-3 text-sm font-medium text-[var(--primary)]">
                          {project.budget != null && project.budget > 0 ? formatCurrency(project.budget) : "Budget not set"}
                        </p>
                        <span className="mt-2 inline-block rounded-full bg-[var(--primary-muted)] px-2.5 py-0.5 text-xs capitalize text-[var(--primary)]">
                          {project.construction_stage}
                        </span>
                      </div>
                      <ProgressRing value={project.progress} size={88} strokeWidth={6} />
                    </div>
                    <div className="mt-4 flex items-center gap-1 text-sm text-[var(--muted)] group-hover:text-[var(--primary)]">
                      View dashboard <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerList>

          <RemindersWidget />

          <AIWidgetsCompact budget={totalBudget || 5000000} />
        </>
      )}
    </div>
  );
}
