"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Briefcase, Star, IndianRupee, Calendar, Clock, ToggleLeft } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { bookingService, vendorService } from "@/services";
import { PageHeader } from "@/components/design-system/action-card";
import { MetricCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/design-system/empty-state";
import { FadeIn } from "@/components/design-system/motion";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function VendorDashboardPage() {
  const { getApiToken } = useApiToken();
  const queryClient = useQueryClient();
  const [available, setAvailable] = useState(true);

  const { data: vendor } = useQuery({
    queryKey: ["vendor-me"],
    queryFn: async () => {
      const token = await getApiToken();
      return vendorService.getMe(token!);
    },
    retry: false,
  });

  const { data: bookings } = useQuery({
    queryKey: ["vendor-bookings"],
    queryFn: async () => {
      const token = await getApiToken();
      return bookingService.list(token!);
    },
  });

  const updateBooking = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const token = await getApiToken();
      return bookingService.update(id, { status }, token!);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["vendor-bookings"] }),
  });

  if (!vendor) {
    return (
      <EmptyState
        icon="🔧"
        title="Vendor profile not set up"
        description="Contact admin to activate your professional profile on BYOH."
      />
    );
  }

  const todayLeads = bookings?.items.filter((b) => b.status === "pending") ?? [];
  const accepted = bookings?.items.filter((b) => b.status === "accepted") ?? [];
  const revenue = accepted.length * vendor.price_range_min * 0.3;

  return (
    <div className="space-y-8">
      <FadeIn>
        <PageHeader title={vendor.business_name} subtitle="Your professional command center" />
      </FadeIn>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Today's Leads" value={String(todayLeads.length)} icon={<Calendar className="h-4 w-4" />} />
        <MetricCard label="Accepted Jobs" value={String(accepted.length)} icon={<Briefcase className="h-4 w-4" />} />
        <MetricCard label="Rating" value={`${vendor.rating} ★`} sub={`${vendor.review_count} reviews`} icon={<Star className="h-4 w-4" />} />
        <MetricCard label="Est. Revenue" value={formatCurrency(revenue)} icon={<IndianRupee className="h-4 w-4" />} />
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-4">
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-[var(--primary)]" />
          <div>
            <p className="font-medium">Availability</p>
            <p className="text-sm text-[var(--muted)]">{available ? "Accepting new leads" : "Not available"}</p>
          </div>
        </div>
        <button type="button" onClick={() => setAvailable(!available)} aria-label="Toggle availability">
          <ToggleLeft className={`h-8 w-8 ${available ? "text-emerald-500" : "text-[var(--muted)]"}`} />
        </button>
      </div>

      <div className="solid-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold">Pending Requests</h2>
        <div className="mt-4 space-y-3">
          {todayLeads.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No pending leads today.</p>
          ) : (
            todayLeads.map((b) => (
              <div key={b.id} className="flex flex-col gap-3 rounded-xl border border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{b.project_name} — {b.category_name}</p>
                  <p className="text-sm text-[var(--muted)]">{formatDate(b.created_at)}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => updateBooking.mutate({ id: b.id, status: "accepted" })}>Accept</Button>
                  <Button size="sm" variant="destructive" onClick={() => updateBooking.mutate({ id: b.id, status: "rejected" })}>Decline</Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
