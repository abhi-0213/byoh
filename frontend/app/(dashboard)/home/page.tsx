"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import {
  Home,
  FolderOpen,
  ImageIcon,
  Calculator,
  Users,
  Sparkles,
  Brain,
  Lightbulb,
} from "lucide-react";
import { ActionCard, PageHeader } from "@/components/design-system/action-card";
import { FadeIn, StaggerList, StaggerItem } from "@/components/design-system/motion";
import { RemindersWidget } from "@/features/companion/reminders-widget";

export default function HomeHubPage() {
  const { user } = useUser();
  const firstName = user?.firstName || "there";

  return (
    <div className="space-y-10">
      <FadeIn>
        <PageHeader
          title={`What would you like to do today, ${firstName}?`}
          subtitle="Wenestu — your AI Architect, Civil Engineer, Interior Designer & Project Manager in one."
        />
      </FadeIn>

      <RemindersWidget />

      <StaggerList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StaggerItem>
          <ActionCard
            href="/companion"
            icon={<Brain className="h-5 w-5" />}
            title="AI Companion Hub"
            description="21 intelligent modules to avoid costly construction mistakes"
            gradient="bg-gradient-to-br from-indigo-600 to-violet-700"
          />
        </StaggerItem>
        <StaggerItem>
          <ActionCard
            href="/projects/new"
            icon={<Home className="h-5 w-5" />}
            title="Create New Home"
            description="Start a guided wizard — auto-generates your construction roadmap"
            gradient="bg-gradient-to-br from-indigo-500 to-violet-600"
          />
        </StaggerItem>
        <StaggerItem>
          <ActionCard
            href="/dashboard"
            icon={<FolderOpen className="h-5 w-5" />}
            title="Continue Existing Project"
            description="Pick up where you left off on your build"
            gradient="bg-gradient-to-br from-blue-500 to-cyan-500"
          />
        </StaggerItem>
        <StaggerItem>
          <ActionCard
            href="/companion/forgetting"
            icon={<Lightbulb className="h-5 w-5" />}
            title="What Am I Forgetting?"
            description="Proactive checklist — internet conduits, EV charging, waterproofing…"
            gradient="bg-gradient-to-br from-amber-400 to-yellow-500"
          />
        </StaggerItem>
        <StaggerItem>
          <ActionCard
            href="/companion/dream-gallery"
            icon={<ImageIcon className="h-5 w-5" />}
            title="Dream Gallery"
            description="Pinterest-style inspiration for every room and style"
            gradient="bg-gradient-to-br from-pink-500 to-rose-500"
          />
        </StaggerItem>
        <StaggerItem>
          <ActionCard
            href="/projects/new?intent=estimate"
            icon={<Calculator className="h-5 w-5" />}
            title="Estimate Construction Cost"
            description="Choose specific services for a focused estimate"
            gradient="bg-gradient-to-br from-amber-500 to-orange-500"
          />
        </StaggerItem>
        <StaggerItem>
          <ActionCard
            href="/vendors"
            icon={<Users className="h-5 w-5" />}
            title="Find Professionals"
            description="Smart vendor recommendations by stage and budget"
            gradient="bg-gradient-to-br from-emerald-500 to-teal-500"
          />
        </StaggerItem>
        <StaggerItem>
          <ActionCard
            href="/companion/knowledge"
            icon={<Sparkles className="h-5 w-5" />}
            title="Knowledge Center"
            description="Learn materials, permissions, and avoid common mistakes"
            gradient="bg-gradient-to-br from-purple-500 to-fuchsia-500"
          />
        </StaggerItem>
      </StaggerList>

      <FadeIn>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--muted-bg)]/50 p-5 text-center">
          <p className="text-sm text-[var(--muted)]">
            Every feature answers one question:{" "}
            <Link href="/companion" className="font-medium text-[var(--primary)] hover:underline">
              How can we help you avoid expensive mistakes?
            </Link>
          </p>
        </div>
      </FadeIn>
    </div>
  );
}
