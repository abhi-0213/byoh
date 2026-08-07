"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Navigation, Star, ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { NearbyVendorCard } from "@/types/vendor-discovery";

interface DiscoveryMapProps {
  vendors: NearbyVendorCard[];
  userLat: number;
  userLng: number;
  className?: string;
}

export function DiscoveryMap({ vendors, userLat, userLng, className }: DiscoveryMapProps) {
  const [selected, setSelected] = useState<NearbyVendorCard | null>(
    vendors.find((v) => v.latitude && v.longitude) ?? null
  );

  const lat = selected?.latitude ?? userLat;
  const lng = selected?.longitude ?? userLng;
  const delta = 0.08;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lng}`;

  const mapsSearchUrl = `https://www.google.com/maps/search/vendors/@${userLat},${userLng},12z`;

  return (
    <div className={className}>
      <div className="relative overflow-hidden rounded-2xl border border-[var(--border)]">
        <iframe
          title="Nearby vendors map"
          src={embedUrl}
          className="h-[420px] w-full border-0"
          loading="lazy"
        />
        <a
          href={mapsSearchUrl}
          target="_blank"
          rel="noreferrer"
          className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-[var(--card-solid)]/95 px-2 py-1 text-[10px] font-medium shadow backdrop-blur"
        >
          Google Maps <ExternalLink className="h-3 w-3" />
        </a>
        <div className="absolute bottom-3 left-3 right-3 flex gap-2 overflow-x-auto pb-1">
          {vendors.slice(0, 8).map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelected(v)}
              className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--card-solid)]/95 px-3 py-2 text-left text-xs shadow backdrop-blur"
            >
              <span className="font-medium">{v.business_name}</span>
              <span className="mt-0.5 block text-[var(--muted)]">{v.distance_label}</span>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-4">
          <div className="flex gap-4">
            <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl">
              <Image
                src={selected.cover_image_url || selected.photos[0] || "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400"}
                alt={selected.business_name}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">{selected.business_name}</h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-[var(--muted)]">
                <MapPin className="h-3 w-3" /> {selected.distance_label}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {selected.google_rating ?? selected.byoh_rating} · BYOH Score {selected.byoh_smart_score.toFixed(0)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selected.latitude},${selected.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ size: "sm", variant: "secondary" }))}
                >
                  <Navigation className="h-3.5 w-3.5" /> Directions
                </a>
                <a
                  href={`tel:${selected.phone}`}
                  className={cn(buttonVariants({ size: "sm", variant: "secondary" }))}
                >
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
                <Link
                  href={`/vendors/${selected.id}`}
                  className={cn(buttonVariants({ size: "sm" }))}
                >
                  View profile
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="mt-2 text-center text-[10px] text-[var(--muted)]">
        {vendors.length} vendors near you · tap a chip to preview on map
      </p>
    </div>
  );
}
