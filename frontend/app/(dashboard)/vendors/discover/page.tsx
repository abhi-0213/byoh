"use client";

import { useCallback, useMemo, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Map, List, MapPin, RefreshCw } from "lucide-react";
import { vendorDiscoveryService } from "@/services";
import { useApiToken } from "@/hooks/use-api-token";
import { useUserLocation, useLocationQueryKey } from "@/hooks/use-user-location";
import { PageHeader } from "@/components/design-system/action-card";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";
import { VendorCard, VendorCardSkeleton } from "@/features/vendors/vendor-card";
import { DiscoveryFiltersBar } from "@/features/vendors/discovery-filters";
import { DiscoveryMap } from "@/features/vendors/discovery-map";
import { LocationPickerModal } from "@/features/vendors/location-picker";
import type { DiscoveryFilters } from "@/types/vendor-discovery";

const DEFAULT_FILTERS: DiscoveryFilters = {
  max_distance_km: 25,
  verified_only: false,
  open_now: false,
  installation: false,
  delivery: false,
  sort: "best_match",
};

export default function VendorDiscoverPage() {
  return (
    <Suspense fallback={<div className="skeleton h-96 rounded-2xl" />}>
      <VendorDiscoverContent />
    </Suspense>
  );
}

function VendorDiscoverContent() {
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get("category") || undefined;
  const { getApiToken } = useApiToken();
  const { location, loading: locLoading, showPicker, setShowPicker, requestGps, setManualLocation } =
    useUserLocation();
  const locationKey = useLocationQueryKey(location);
  const queryClient = useQueryClient();

  const [view, setView] = useState<"list" | "map">("list");
  const [filters, setFilters] = useState<DiscoveryFilters>(DEFAULT_FILTERS);
  const [search, setSearch] = useState("");
  const [compareIds, setCompareIds] = useState<number[]>([]);

  const queryParams = useMemo(
    () => ({
      ...locationKey,
      category_slug: categorySlug,
      ...filters,
      q: search || undefined,
    }),
    [locationKey, filters, search, categorySlug]
  );

  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage, refetch } = useInfiniteQuery({
    queryKey: ["nearby-vendors", queryParams],
    queryFn: async ({ pageParam = 1 }) => {
      const token = await getApiToken();
      return vendorDiscoveryService.nearby({ ...queryParams, page: pageParam, page_size: 12 }, token);
    },
    getNextPageParam: (last) =>
      last.page * last.page_size < last.total ? last.page + 1 : undefined,
    initialPageParam: 1,
    enabled: !locLoading,
    staleTime: 60_000,
  });

  const vendors = data?.pages.flatMap((p) => p.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  const favoriteMutation = useMutation({
    mutationFn: async (vendorId: number) => {
      const token = await getApiToken();
      if (!token) throw new Error("Sign in to save vendors");
      return vendorDiscoveryService.toggleFavorite(vendorId, token);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["nearby-vendors"] }),
  });

  const onCompare = useCallback((id: number) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(-3)));
  }, []);

  const locationLabel = location.area
    ? `${location.area}, ${location.city}`
    : location.city;

  return (
    <div className="space-y-6">
      <PageHeader
        title={categorySlug ? `Nearby ${categorySlug.replace(/-/g, " ")} Vendors` : "Nearby Vendors"}
        subtitle="GPS-powered discovery for every home construction category — sorted intelligently."
      />

      <FadeIn>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] px-4 py-3">
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="flex items-center gap-2 text-sm hover:text-[var(--primary)]"
          >
            <MapPin className="h-4 w-4 text-[var(--primary)]" />
            <span>
              <span className="text-[var(--muted)]">Current location: </span>
              <span className="font-medium">{locationLabel}</span>
            </span>
          </button>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => refetch()} disabled={isLoading}>
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button size="sm" variant={view === "list" ? "default" : "secondary"} onClick={() => setView("list")}>
              <List className="h-4 w-4" /> List
            </Button>
            <Button size="sm" variant={view === "map" ? "default" : "secondary"} onClick={() => setView("map")}>
              <Map className="h-4 w-4" /> Map
            </Button>
          </div>
        </div>

        <div className="mt-6">
          <DiscoveryFiltersBar
            filters={filters}
            onChange={(next) => setFilters((f) => ({ ...f, ...next }))}
            search={search}
            onSearch={setSearch}
          />
        </div>

        {compareIds.length > 0 && (
          <p className="mt-4 text-xs text-[var(--muted)]">
            Comparing {compareIds.length} vendor(s) — open profiles to compare side by side.
          </p>
        )}

        <p className="mt-4 text-sm text-[var(--muted)]">
          {isLoading ? "Finding vendors near you…" : `${total} vendors within ${filters.max_distance_km} km`}
        </p>

        {view === "map" ? (
          <div className="mt-6">
            {isLoading ? (
              <div className="skeleton h-[420px] rounded-2xl" />
            ) : (
              <DiscoveryMap
                vendors={vendors}
                userLat={location.latitude ?? 17.385}
                userLng={location.longitude ?? 78.487}
              />
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <VendorCardSkeleton key={i} />)
              : vendors.map((v) => (
                  <VendorCard
                    key={v.id}
                    vendor={v}
                    onFavorite={(id) => favoriteMutation.mutate(id)}
                    onCompare={onCompare}
                  />
                ))}
          </div>
        )}

        {hasNextPage && view === "list" && (
          <div className="mt-8 text-center">
            <Button variant="secondary" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
              {isFetchingNextPage ? "Loading…" : "Load more vendors"}
            </Button>
          </div>
        )}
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
