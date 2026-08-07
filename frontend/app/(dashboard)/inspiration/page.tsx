"use client";

import { useState } from "react";
import Image from "next/image";
import { Heart, Search } from "lucide-react";
import { INSPIRATION_GALLERY } from "@/lib/mock-data";
import { PageHeader } from "@/components/design-system/action-card";
import { FadeIn, HoverLift, StaggerList, StaggerItem } from "@/components/design-system/motion";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const FILTERS = ["All", "Living Rooms", "Bedrooms", "Kitchen", "Exterior", "Bathrooms", "Modern", "Luxury", "Traditional"];

export default function InspirationPage() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState<number[]>([]);

  const items = INSPIRATION_GALLERY.filter((item) => {
    const matchFilter =
      filter === "All" || item.room === filter || item.style === filter;
    const matchSearch =
      !search || item.title.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div>
      <FadeIn>
        <PageHeader
          title="Inspiration Gallery"
          subtitle="Curated home designs to spark your imagination. Save favorites to your wishlist."
        />
      </FadeIn>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input
          placeholder="Search designs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-11"
        />
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all",
              filter === f
                ? "bg-[var(--primary)] text-white"
                : "bg-[var(--muted-bg)] text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <StaggerList className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {items.map((item) => (
          <StaggerItem key={item.id} className="mb-4 break-inside-avoid">
            <HoverLift>
              <div className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card-solid)]">
                <div className="relative">
                  <Image
                    src={item.image}
                    alt={item.title}
                    width={600}
                    height={400}
                    className="h-auto w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    unoptimized
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSaved((s) =>
                        s.includes(item.id) ? s.filter((x) => x !== item.id) : [...s, item.id]
                      )
                    }
                    className="absolute right-3 top-3 rounded-full bg-black/40 p-2 backdrop-blur-sm transition-colors hover:bg-black/60"
                  >
                    <Heart
                      className={cn(
                        "h-4 w-4",
                        saved.includes(item.id) ? "fill-red-500 text-red-500" : "text-white"
                      )}
                    />
                  </button>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {item.room} · {item.style}
                  </p>
                  <p className="mt-2 text-xs text-[var(--muted)]">{item.likes.toLocaleString()} saves</p>
                </div>
              </div>
            </HoverLift>
          </StaggerItem>
        ))}
      </StaggerList>
    </div>
  );
}
