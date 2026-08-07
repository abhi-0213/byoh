"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn, StaggerList, StaggerItem } from "@/components/design-system/motion";
import { Input } from "@/components/ui/input";
import { companionService } from "@/services";

export default function KnowledgeCenterPage() {
  const [topic, setTopic] = useState<string | undefined>();
  const [q, setQ] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["knowledge", topic, q],
    queryFn: () => companionService.knowledge({ topic, q: q || undefined }),
  });

  return (
    <ModuleLayout
      title="Knowledge Center"
      subtitle="Learn construction basics, materials, permissions, and avoid common mistakes."
      backHref="/companion"
      badge="Learning"
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <Input placeholder="Search articles..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setTopic(undefined)} className={`rounded-full px-3 py-1 text-sm ${!topic ? "bg-[var(--primary-muted)] text-[var(--primary)]" : "bg-[var(--muted-bg)] text-[var(--muted)]"}`}>
          All
        </button>
        {data?.topics.map((t) => (
          <button key={t} type="button" onClick={() => setTopic(t)} className={`rounded-full px-3 py-1 text-sm ${topic === t ? "bg-[var(--primary-muted)] text-[var(--primary)]" : "bg-[var(--muted-bg)] text-[var(--muted)]"}`}>
            {t}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">{[1, 2, 3, 4].map((i) => <div key={i} className="h-36 skeleton rounded-2xl" />)}</div>
      ) : (
        <StaggerList className="grid gap-4 sm:grid-cols-2">
          {data?.articles.map((a) => (
            <StaggerItem key={a.id}>
              <ModuleCard className="h-full hover:border-[var(--primary)]/30 transition-colors cursor-pointer">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--primary)]">{a.topic}</span>
                  <span className="text-xs text-[var(--muted)]">{a.read_time_min} min read</span>
                </div>
                <h3 className="mt-2 font-semibold">{a.title}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">{a.excerpt}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {a.tags.map((t) => (
                    <span key={t} className="rounded-full bg-[var(--muted-bg)] px-2 py-0.5 text-[10px] text-[var(--muted)]">{t}</span>
                  ))}
                </div>
              </ModuleCard>
            </StaggerItem>
          ))}
        </StaggerList>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
