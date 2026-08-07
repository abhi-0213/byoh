"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Check, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/design-system/empty-state";
import { cn, formatCurrency } from "@/lib/utils";
import type { Category } from "@/types";

const QUICK_FILTERS = [
  { id: "all", label: "All services" },
  {
    id: "planning",
    label: "Planning & Design",
    slugs: ["architectural-design", "structural-engineering", "building-approvals", "soil-testing", "interior-design"],
  },
  {
    id: "civil",
    label: "Structure & Civil",
    slugs: ["site-preparation", "foundation-rcc", "brickwork-plastering", "anti-termite-treatment"],
  },
  {
    id: "finishing",
    label: "Finishing",
    slugs: ["painting", "flooring", "false-ceiling", "lighting", "exterior-paint", "railings-staircase"],
  },
  { id: "kitchen-bath", label: "Kitchen & Bath", slugs: ["kitchen", "bathrooms", "wardrobes"] },
  { id: "openings", label: "Doors & Windows", slugs: ["doors", "windows"] },
  { id: "mep", label: "Electrical & Plumbing", slugs: ["electrical", "plumbing", "waterproofing"] },
  {
    id: "outdoor",
    label: "External & Utilities",
    slugs: [
      "landscaping",
      "compound-wall-gate",
      "borewell-water-tank",
      "septic-drainage",
      "solar",
      "exterior-paint",
      "waterproofing",
    ],
  },
  { id: "smart", label: "Smart & Security", slugs: ["cctv", "home-automation", "solar"] },
  { id: "handover", label: "Inspection & Handover", slugs: ["quality-inspection", "cleaning"] },
] as const;

function matchesSearch(category: Category, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    category.name.toLowerCase().includes(q) ||
    (category.description ?? "").toLowerCase().includes(q) ||
    category.slug.toLowerCase().includes(q)
  );
}

function matchesGroup(category: Category, groupId: string) {
  if (groupId === "all") return true;
  const group = QUICK_FILTERS.find((g) => g.id === groupId);
  if (!group || !("slugs" in group)) return true;
  return group.slugs.includes(category.slug as (typeof group.slugs)[number]);
}

export function ServicesPicker({
  categories,
  selected,
  onToggle,
  onClear,
  isLoading = false,
  isError = false,
  onRetry,
}: {
  categories: Category[];
  selected: number[];
  onToggle: (id: number) => void;
  onClear: () => void;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState("all");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  const filtered = useMemo(
    () => categories.filter((cat) => matchesSearch(cat, query) && matchesGroup(cat, activeGroup)),
    [categories, query, activeGroup]
  );

  const selectedCategories = useMemo(
    () => categories.filter((cat) => selected.includes(cat.id)),
    [categories, selected]
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-4 sm:p-5">
        <p className="text-sm text-[var(--muted)]">
          Pick everything you need — painting, tiles, kitchen, wardrobes, and more. Your estimate is calculated
          per service, not as a full home build.
        </p>

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <Input
            ref={searchRef}
            type="search"
            placeholder="Search services — e.g. paint, tiles, kitchen, wardrobe…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-11"
            aria-label="Search services"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--muted-bg)] hover:text-[var(--foreground)]"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_FILTERS.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => setActiveGroup(group.id)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-all",
                activeGroup === group.id
                  ? "bg-[var(--primary)] text-white"
                  : "bg-[var(--muted-bg)] text-[var(--muted)] hover:text-[var(--foreground)]"
              )}
            >
              {group.label}
            </button>
          ))}
        </div>
      </div>

      {selectedCategories.length > 0 && (
        <div className="sticky top-0 z-10 rounded-2xl border border-[var(--primary)]/30 bg-[var(--card-solid)]/95 p-4 shadow-[var(--shadow-md)] backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium">
              {selectedCategories.length} service{selectedCategories.length !== 1 ? "s" : ""} selected
            </p>
            <button
              type="button"
              onClick={onClear}
              className="text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              Clear all
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {selectedCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onToggle(cat.id)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-muted)] px-3 py-1 text-xs font-medium text-[var(--primary)] hover:opacity-80"
              >
                {cat.name}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-64 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          icon="⚠️"
          title="Could not load services"
          description="Make sure the BYOH backend is running (docker compose up backend), then try again."
          action={onRetry}
          actionLabel="Retry"
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No services available"
          description="The service catalogue is empty. Restart the backend to reload seed data."
          action={onRetry}
          actionLabel="Reload services"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No services match your search"
          description="Try a different keyword — paint, tile, modular kitchen, electrical, plumbing…"
          action={() => {
            setQuery("");
            setActiveGroup("all");
          }}
          actionLabel="Show all services"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((cat) => {
            const isSelected = selected.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onToggle(cat.id)}
                className={cn(
                  "group overflow-hidden rounded-2xl border text-left transition-all",
                  isSelected
                    ? "border-[var(--primary)] bg-[var(--primary-muted)]/40 ring-2 ring-[var(--primary)]/25 shadow-[var(--shadow-md)]"
                    : "border-[var(--border)] bg-[var(--card-solid)] hover:border-[var(--primary)]/40 hover:shadow-[var(--shadow-lg)]"
                )}
              >
                <div className="relative h-40 overflow-hidden sm:h-44">
                  <Image
                    src={cat.hero_image}
                    alt={cat.name}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-105"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute left-4 right-4 top-4 flex items-start justify-between gap-2">
                    <span className="rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white/90 backdrop-blur-sm">
                      {formatCurrency(cat.estimated_cost_min)} – {formatCurrency(cat.estimated_cost_max)}
                    </span>
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all",
                        isSelected
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                          : "border-white/40 bg-black/30 text-white/80 group-hover:border-white"
                      )}
                    >
                      {isSelected ? <Check className="h-4 w-4" /> : null}
                    </span>
                  </div>
                  <h3 className="absolute bottom-4 left-4 right-4 text-lg font-bold text-white">{cat.name}</h3>
                </div>
                <div className="p-4">
                  <p className="line-clamp-2 text-sm text-[var(--muted)]">{cat.description}</p>
                  <p className="mt-3 text-xs font-medium text-[var(--primary)]">
                    {isSelected ? "Selected — tap to remove" : "Tap to add to your project"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <p className="text-center text-xs text-[var(--muted)]">
        {isLoading
          ? "Loading services…"
          : `Showing ${filtered.length} of ${categories.length} services${query ? ` for “${query}”` : ""}`}
      </p>
    </div>
  );
}
