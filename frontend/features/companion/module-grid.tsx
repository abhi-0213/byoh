"use client";

import Link from "next/link";
import {
  Activity, BarChart3, Bell, BookOpen, Calculator, CheckSquare, ClipboardList,
  Compass, FileSearch, FolderLock, GitBranch, GraduationCap, Heart, Images,
  Lightbulb, LineChart, Map, PiggyBank, ScanEye, UserCheck, Wrench,
} from "lucide-react";
import { HoverLift, StaggerItem, StaggerList } from "@/components/design-system/motion";
import { COMPANION_MODULES, globalModuleHref, projectModuleHref } from "@/lib/companion-modules";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Map, CheckSquare, Bell, FileSearch, Calculator, ScanEye, BookOpen, Activity,
  PiggyBank, ClipboardList, GitBranch, Images, Heart, FolderLock, Wrench,
  Compass, BarChart3, UserCheck, Lightbulb, GraduationCap, LineChart,
};

export function CompanionModuleGrid({
  projectId,
  filter,
}: {
  projectId?: number;
  filter?: "global" | "project";
}) {
  const modules = COMPANION_MODULES.filter((m) => {
    if (filter === "global") return m.scope === "global";
    if (filter === "project") return m.scope === "project";
    return true;
  });

  return (
    <StaggerList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {modules.map((mod) => {
        const Icon = ICONS[mod.icon] ?? Map;
        const href = mod.scope === "project" && projectId
          ? projectModuleHref(mod.id, projectId)
          : mod.href || globalModuleHref(mod.id);
        return (
          <StaggerItem key={mod.id}>
            <HoverLift>
              <Link
                href={href}
                className="group flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-5 shadow-[var(--shadow-sm)] transition-all hover:border-[var(--primary)]/30 hover:shadow-[var(--shadow-md)]"
              >
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${mod.gradient} text-white shadow-lg`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold tracking-tight group-hover:text-[var(--primary)]">{mod.title}</h3>
                <p className="mt-1.5 flex-1 text-sm text-[var(--muted)]">{mod.description}</p>
                <span className="mt-4 text-xs font-medium text-[var(--primary)]">
                  {mod.scope === "project" && !projectId ? "Select a project →" : "Open →"}
                </span>
              </Link>
            </HoverLift>
          </StaggerItem>
        );
      })}
    </StaggerList>
  );
}
