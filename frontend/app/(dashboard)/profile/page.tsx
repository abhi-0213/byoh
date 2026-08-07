"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/nextjs";
import { useForm } from "react-hook-form";
import { Heart, Bookmark, Trophy, Home } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { userService, projectService } from "@/services";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/design-system/action-card";
import { FadeIn } from "@/components/design-system/motion";
import { ACHIEVEMENTS, INSPIRATION_GALLERY } from "@/lib/mock-data";
import { MetricCard } from "@/components/ui/card";
import Link from "next/link";

export default function ProfilePage() {
  const { user: clerkUser } = useUser();
  const { getApiToken } = useApiToken();
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["user-me"],
    queryFn: async () => {
      const token = await getApiToken();
      return userService.getMe(token!);
    },
  });

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const token = await getApiToken();
      return projectService.list(token!);
    },
  });

  const { register, handleSubmit, reset } = useForm({
    defaultValues: { first_name: "", last_name: "", phone: "", city: "" },
  });

  useEffect(() => {
    if (user) {
      reset({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        phone: user.phone || "",
        city: user.city || "",
      });
    }
  }, [user, reset]);

  const mutation = useMutation({
    mutationFn: async (data: { first_name?: string; last_name?: string; phone?: string; city?: string }) => {
      const token = await getApiToken();
      return userService.updateMe(data, token!);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["user-me"] }),
  });

  const savedDesigns = INSPIRATION_GALLERY.slice(0, 3);

  return (
    <div className="space-y-8">
      <FadeIn>
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--primary-muted)] to-[var(--card-solid)] p-8 sm:flex-row sm:items-start">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-bold text-white shadow-lg">
            {(clerkUser?.firstName?.[0] || "U").toUpperCase()}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold">
              {user?.first_name} {user?.last_name}
            </h1>
            <p className="text-[var(--muted)]">{user?.email}</p>
            <span className="mt-2 inline-block rounded-full bg-[var(--primary-muted)] px-3 py-1 text-xs capitalize text-[var(--primary)]">
              {user?.role}
            </span>
          </div>
        </div>
      </FadeIn>

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Projects" value={String(projects?.total ?? 0)} icon={<Home className="h-4 w-4" />} />
        <MetricCard label="Saved Designs" value="3" icon={<Bookmark className="h-4 w-4" />} />
        <MetricCard label="Wishlist" value="5" icon={<Heart className="h-4 w-4" />} />
      </div>

      <div className="solid-card rounded-2xl p-6">
        <PageHeader title="Achievements" subtitle="Your home building milestones" />
        <div className="grid gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => (
            <div key={a.id} className="flex items-center gap-4 rounded-xl border border-[var(--border)] p-4">
              <span className="text-2xl">{a.icon}</span>
              <div>
                <p className="font-medium">{a.title}</p>
                <p className="text-xs text-[var(--muted)]">{a.description}</p>
              </div>
              <Trophy className="ml-auto h-4 w-4 text-amber-500" />
            </div>
          ))}
        </div>
      </div>

      <div className="solid-card rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">Saved Designs</h2>
          <Link href="/inspiration" className="text-sm text-[var(--primary)]">View gallery</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {savedDesigns.map((d) => (
            <div key={d.id} className="rounded-xl border border-[var(--border)] p-3 text-sm">
              <p className="font-medium">{d.title}</p>
              <p className="text-xs text-[var(--muted)]">{d.room}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="solid-card rounded-2xl p-6">
        <h2 className="font-semibold">Edit Profile</h2>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><Label>First Name</Label><Input {...register("first_name")} className="mt-1" /></div>
          <div><Label>Last Name</Label><Input {...register("last_name")} className="mt-1" /></div>
          <div><Label>Phone</Label><Input {...register("phone")} className="mt-1" /></div>
          <div><Label>City</Label><Input {...register("city")} className="mt-1" /></div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving..." : "Save Changes"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
