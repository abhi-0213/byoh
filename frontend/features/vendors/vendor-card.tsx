"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Star,
  MapPin,
  Shield,
  Phone,
  MessageCircle,
  Navigation,
  FileText,
  Heart,
  GitCompare,
  Share2,
  Truck,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn, formatCurrency } from "@/lib/utils";
import type { NearbyVendorCard } from "@/types/vendor-discovery";

const PRICE_LABELS: Record<string, string> = {
  budget: "Budget",
  standard: "Standard",
  premium: "Premium",
  luxury: "Luxury",
};

interface VendorCardProps {
  vendor: NearbyVendorCard;
  onFavorite?: (id: number) => void;
  onCompare?: (id: number) => void;
  compact?: boolean;
}

export function VendorCard({ vendor, onFavorite, onCompare, compact }: VendorCardProps) {
  const wa = vendor.whatsapp_number || vendor.phone;
  const mapsUrl =
    vendor.latitude && vendor.longitude
      ? `https://www.google.com/maps/dir/?api=1&destination=${vendor.latitude},${vendor.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(vendor.address || vendor.city)}`;

  const share = async () => {
    const url = `${window.location.origin}/vendors/${vendor.id}`;
    if (navigator.share) {
      await navigator.share({ title: vendor.business_name, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  return (
    <article
      className={cn(
        "group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] transition-all hover:border-[var(--primary)]/40 hover:shadow-lg",
        compact && "flex flex-row"
      )}
    >
      <Link href={`/vendors/${vendor.id}`} className={cn("relative block", compact ? "w-36 shrink-0" : "h-44 w-full")}>
        <Image
          src={vendor.cover_image_url || vendor.photos[0] || "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"}
          alt={vendor.business_name}
          fill
          className="object-cover transition group-hover:scale-105"
          unoptimized
        />
        {vendor.is_featured && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500/90 px-2 py-0.5 text-[10px] font-semibold text-white">
            Featured
          </span>
        )}
        <span
          className={cn(
            "absolute right-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-medium",
            vendor.is_open ? "bg-emerald-500/90 text-white" : "bg-zinc-600/90 text-white"
          )}
        >
          {vendor.is_open ? "Open" : "Closed"}
        </span>
      </Link>

      <div className={cn("p-4", compact && "flex-1")}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/vendors/${vendor.id}`} className="font-semibold hover:text-[var(--primary)]">
              {vendor.business_name}
            </Link>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--muted)]">
              <MapPin className="h-3 w-3" />
              {vendor.distance_label} · {vendor.area || vendor.city}
            </p>
          </div>
          {vendor.is_verified && (
            <Badge variant="success" className="shrink-0">
              <Shield className="mr-1 h-3 w-3" />
              Verified
            </Badge>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
          {vendor.google_rating != null && (
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {vendor.google_rating} ({vendor.google_review_count})
            </span>
          )}
          <span className="flex items-center gap-1 text-[var(--primary)]">
            BYOH {vendor.byoh_rating.toFixed(1)} · Score {vendor.byoh_smart_score.toFixed(0)}
          </span>
          <span className="rounded-md bg-[var(--muted-bg)] px-2 py-0.5">{PRICE_LABELS[vendor.price_category] || vendor.price_category}</span>
        </div>

        <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-[var(--muted)]">
          <span>{vendor.years_of_experience} yrs</span>
          <span>· {vendor.byoh_orders_count} BYOH orders</span>
          <span>· {vendor.completed_projects_count} projects</span>
          {vendor.installation_available && (
            <span className="flex items-center gap-0.5">
              <Wrench className="h-3 w-3" /> Install
            </span>
          )}
          {vendor.delivery_available && (
            <span className="flex items-center gap-0.5">
              <Truck className="h-3 w-3" /> Delivery
            </span>
          )}
        </div>

        {!compact && vendor.photos.length > 1 && (
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
            {vendor.photos.slice(0, 4).map((p) => (
              <div key={p} className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg">
                <Image src={p} alt="" fill className="object-cover" unoptimized />
              </div>
            ))}
          </div>
        )}

        <p className="mt-2 text-xs text-[var(--muted)]">
          {formatCurrency(vendor.price_range_min)} – {formatCurrency(vendor.price_range_max)}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <a
            href={`https://wa.me/91${wa.replace(/\D/g, "").slice(-10)}`}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ size: "sm", variant: "secondary" }))}
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </a>
          <a href={`tel:${vendor.phone}`} className={cn(buttonVariants({ size: "sm", variant: "secondary" }))}>
            <Phone className="h-3.5 w-3.5" /> Call
          </a>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ size: "sm", variant: "secondary" }))}
          >
            <Navigation className="h-3.5 w-3.5" /> Directions
          </a>
          <Link href={`/vendors/${vendor.id}?quote=1`} className={cn(buttonVariants({ size: "sm" }))}>
            <FileText className="h-3.5 w-3.5" /> Quote
          </Link>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onFavorite?.(vendor.id)}
            aria-label="Save vendor"
          >
            <Heart className={cn("h-3.5 w-3.5", vendor.is_favorited && "fill-red-500 text-red-500")} />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onCompare?.(vendor.id)} aria-label="Compare">
            <GitCompare className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="ghost" onClick={share} aria-label="Share">
            <Share2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </article>
  );
}

export function VendorCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)]">
      <div className="skeleton h-44 w-full" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-8 w-full" />
      </div>
    </div>
  );
}
