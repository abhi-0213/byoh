"use client";

import { useQuery } from "@tanstack/react-query";
import { Users, Home, Briefcase, TrendingUp } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { userService, projectService, vendorService, bookingService } from "@/services";
import { PageHeader } from "@/components/design-system/action-card";
import { MetricCard } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboardPage() {
  const { getApiToken } = useApiToken();

  const { data: users } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const token = await getApiToken();
      return userService.list(token!);
    },
  });

  const { data: projects } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: async () => {
      const token = await getApiToken();
      return projectService.list(token!);
    },
  });

  const { data: vendors } = useQuery({
    queryKey: ["admin-vendors"],
    queryFn: () => vendorService.list(),
  });

  const { data: bookings } = useQuery({
    queryKey: ["admin-bookings"],
    queryFn: async () => {
      const token = await getApiToken();
      return bookingService.list(token!);
    },
  });

  return (
    <div className="space-y-8">
      <PageHeader title="Admin Dashboard" subtitle="Platform overview and management." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total Users" value={String(users?.total ?? 0)} icon={<Users className="h-4 w-4" />} />
        <MetricCard label="Total Projects" value={String(projects?.total ?? 0)} icon={<Home className="h-4 w-4" />} />
        <MetricCard label="Total Vendors" value={String(vendors?.total ?? 0)} icon={<Briefcase className="h-4 w-4" />} />
        <MetricCard label="Total Bookings" value={String(bookings?.total ?? 0)} icon={<TrendingUp className="h-4 w-4" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white">Recent Users</h2>
          <div className="mt-4 space-y-3">
            {users?.items.slice(0, 5).map((user) => (
              <div key={user.id} className="flex items-center justify-between rounded-xl bg-white/5 p-3">
                <div>
                  <p className="text-sm font-medium text-white">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-xs text-gray-400">{user.email}</p>
                </div>
                <Badge variant="default">{user.role}</Badge>
              </div>
            )) ?? <p className="text-sm text-gray-400">No users yet.</p>}
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white">Vendor Status</h2>
          <div className="mt-4 space-y-3">
            {vendors?.items.slice(0, 5).map((vendor) => (
              <div key={vendor.id} className="flex items-center justify-between rounded-xl bg-white/5 p-3">
                <div>
                  <p className="text-sm font-medium text-white">{vendor.business_name}</p>
                  <p className="text-xs text-gray-400">{vendor.city}</p>
                </div>
                <Badge
                  variant={
                    vendor.verification_status === "verified"
                      ? "success"
                      : vendor.verification_status === "pending"
                        ? "warning"
                        : "danger"
                  }
                >
                  {vendor.verification_status}
                </Badge>
              </div>
            )) ?? <p className="text-sm text-gray-400">No vendors yet.</p>}
          </div>
        </div>
      </div>

      <div className="glass rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white">Analytics Overview</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-violet-500/10 p-4 text-center">
            <p className="text-2xl font-bold text-violet-300">{users?.total ?? 0}</p>
            <p className="text-sm text-gray-400">Registered Users</p>
          </div>
          <div className="rounded-xl bg-indigo-500/10 p-4 text-center">
            <p className="text-2xl font-bold text-indigo-300">{projects?.total ?? 0}</p>
            <p className="text-sm text-gray-400">Active Projects</p>
          </div>
          <div className="rounded-xl bg-emerald-500/10 p-4 text-center">
            <p className="text-2xl font-bold text-emerald-300">{bookings?.total ?? 0}</p>
            <p className="text-sm text-gray-400">Total Bookings</p>
          </div>
        </div>
      </div>
    </div>
  );
}
