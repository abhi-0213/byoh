"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Sparkles, MapPin, Shield } from "lucide-react";
import { vendorDiscoveryService } from "@/services";
import { useApiToken } from "@/hooks/use-api-token";
import { useUserLocation, useLocationQueryKey } from "@/hooks/use-user-location";
import { FadeIn } from "@/components/design-system/motion";
import { VendorCard, VendorCardSkeleton } from "@/features/vendors/vendor-card";
import { LocationPickerModal } from "@/features/vendors/location-picker";
import { formatCurrency } from "@/lib/utils";

export default function CategoryVendorDiscoveryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { getApiToken } = useApiToken();
  const { location, loading: locLoading, showPicker, setShowPicker, requestGps, setManualLocation } =
    useUserLocation();
  const locationKey = useLocationQueryKey(location);

  const { data, isLoading } = useQuery({
    queryKey: ["category-discovery", slug, locationKey],
    queryFn: async () => {
      const token = await getApiToken();
      return vendorDiscoveryService.category(slug, locationKey, token);
    },
    enabled: !locLoading,
    staleTime: 60_000,
  });

  const title = data?.category_name ?? slug.replace(/-/g, " ");

  return (
    <div>
      <Link
        href="/categories"
        className="inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" /> Categories
      </Link>

      <FadeIn>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Nearby {title} Vendors</h1>
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              className="mt-2 flex items-center gap-1 text-sm text-[var(--muted)] hover:text-[var(--primary)]"
            >
              <MapPin className="h-4 w-4" />
              {location.area ? `${location.area}, ${location.city}` : location.city}
            </button>
          </div>
          <Link
            href={`/vendors/discover?category=${slug}`}
            className="text-sm text-[var(--primary)] hover:underline"
          >
            View all on map →
          </Link>
        </div>

        {data?.ai_summary && (
          <div className="mt-6 rounded-2xl border border-[var(--primary)]/20 bg-[var(--primary-muted)] p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Sparkles className="h-5 w-5 text-[var(--primary)]" /> AI Recommendation
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{data.ai_summary}</p>
          </div>
        )}

        <section className="mt-10">
          <h2 className="text-lg font-semibold">Recommended Products</h2>
          <p className="text-sm text-[var(--muted)]">Best picks for your location, then vendors who sell them.</p>

          {isLoading ? (
            <div className="mt-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-32 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {data?.recommended_products.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card-solid)]"
                >
                  <div className="flex flex-col sm:flex-row">
                    <div className="relative h-40 w-full sm:h-auto sm:w-48 shrink-0">
                      <Image src={product.image_url} alt={product.name} fill className="object-cover" unoptimized />
                    </div>
                    <div className="flex-1 p-5">
                      <h3 className="font-semibold">{product.name}</h3>
                      {product.brand_name && (
                        <p className="text-xs text-[var(--muted)]">{product.brand_name}</p>
                      )}
                      <p className="mt-2 text-sm text-[var(--muted)]">{product.ai_reason}</p>
                      <p className="mt-2 text-sm font-medium">
                        {formatCurrency(product.price_hint_min)} – {formatCurrency(product.price_hint_max)}
                      </p>

                      <div className="mt-4">
                        <p className="text-xs font-medium text-[var(--muted)]">Available at</p>
                        <div className="mt-2 space-y-2">
                          {product.vendors.length === 0 ? (
                            <p className="text-xs text-[var(--muted)]">No nearby vendors yet.</p>
                          ) : (
                            product.vendors.map((v) => (
                              <Link
                                key={v.vendor_id}
                                href={`/vendors/${v.vendor_id}`}
                                className="flex items-center justify-between rounded-xl border border-[var(--border)] px-3 py-2 text-sm transition hover:border-[var(--primary)]/40"
                              >
                                <span className="flex items-center gap-2">
                                  {v.is_verified && <Shield className="h-3.5 w-3.5 text-emerald-500" />}
                                  {v.vendor_name}
                                </span>
                                <span className="text-[var(--muted)]">{v.distance_label}</span>
                              </Link>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-lg font-semibold">All Nearby {title} Vendors</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => <VendorCardSkeleton key={i} />)
              : data?.nearby_vendors.map((v) => <VendorCard key={v.id} vendor={v} />)}
          </div>
        </section>
      </FadeIn>

      <LocationPickerModal
        open={showPicker}
        onClose={() => setShowPicker(false)}
        onGps={requestGps}
        onManual={setManualLocation}
      />
    </div>
  );
}
