"use client";

import { Sparkles } from "lucide-react";
import { ModuleLayout } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { CompanionModuleGrid } from "@/features/companion/module-grid";

export default function CompanionHubPage() {
  return (
    <ModuleLayout
      title="Wenestu AI Companion"
      subtitle="Your AI Architect, Civil Engineer, Interior Designer & Project Manager — working together to help you avoid costly mistakes."
      badge="21 intelligent modules"
    >
      <FadeIn>
        <div className="rounded-2xl border border-[var(--border)] bg-gradient-to-br from-indigo-500/5 via-violet-500/5 to-transparent p-6">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 text-[var(--primary)]" />
            <div>
              <p className="font-medium">The operating system for building your home</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Every module is designed to answer one question: How can we help you make better decisions and avoid expensive mistakes?
              </p>
            </div>
          </div>
        </div>
      </FadeIn>

      <div>
        <h2 className="mb-4 text-lg font-semibold">All Modules</h2>
        <CompanionModuleGrid />
      </div>
    </ModuleLayout>
  );
}
