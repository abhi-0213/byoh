"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DiscoveryFilters, PriceCategory, SortOption } from "@/types/vendor-discovery";

interface DiscoveryFiltersBarProps {
  filters: DiscoveryFilters;
  onChange: (next: Partial<DiscoveryFilters>) => void;
  search: string;
  onSearch: (q: string) => void;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "best_match", label: "Best Match" },
  { value: "nearest", label: "Nearest" },
  { value: "highest_rated", label: "Highest Rated" },
  { value: "most_byoh_orders", label: "Most BYOH Orders" },
  { value: "most_popular", label: "Most Popular" },
  { value: "lowest_price", label: "Lowest Price" },
  { value: "fastest_delivery", label: "Fastest Delivery" },
];

export function DiscoveryFiltersBar({ filters, onChange, search, onSearch }: DiscoveryFiltersBarProps) {
  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <input
          type="search"
          placeholder="Search vendors, brands, products, area, PIN…"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--muted-bg)] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[var(--primary)]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-[var(--muted)]" />
        <select
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value as SortOption })}
          className="rounded-lg border border-[var(--border)] bg-[var(--card-solid)] px-3 py-1.5 text-xs"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          value={filters.max_distance_km}
          onChange={(e) => onChange({ max_distance_km: Number(e.target.value) })}
          className="rounded-lg border border-[var(--border)] bg-[var(--card-solid)] px-3 py-1.5 text-xs"
        >
          {[5, 10, 25, 50, 100].map((d) => (
            <option key={d} value={d}>
              Within {d} km
            </option>
          ))}
        </select>

        <select
          value={filters.price_category || ""}
          onChange={(e) =>
            onChange({ price_category: (e.target.value || undefined) as PriceCategory | undefined })
          }
          className="rounded-lg border border-[var(--border)] bg-[var(--card-solid)] px-3 py-1.5 text-xs"
        >
          <option value="">All prices</option>
          <option value="budget">Budget</option>
          <option value="standard">Standard</option>
          <option value="premium">Premium</option>
          <option value="luxury">Luxury</option>
        </select>

        <select
          value={filters.availability || ""}
          onChange={(e) =>
            onChange({
              availability: (e.target.value || undefined) as DiscoveryFilters["availability"],
            })
          }
          className="rounded-lg border border-[var(--border)] bg-[var(--card-solid)] px-3 py-1.5 text-xs"
        >
          <option value="">Any availability</option>
          <option value="same_day">Same day</option>
          <option value="tomorrow">Tomorrow</option>
          <option value="within_week">Within week</option>
        </select>

        {(
          [
            ["verified_only", "Verified"],
            ["open_now", "Open now"],
            ["installation", "Installation"],
            ["delivery", "Delivery"],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            size="sm"
            variant={filters[key] ? "default" : "secondary"}
            onClick={() => onChange({ [key]: !filters[key] })}
            className="text-xs"
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
