"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Star, UserCheck } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";

export default function VendorsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();

  const { data, isLoading } = useQuery({
    queryKey: ["vendor-recs", id],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.vendorRecommendations(Number(id), token!);
    },
  });

  return (
    <ModuleLayout title="Smart Vendor Match" subtitle="Recommendations based on your budget, location, stage & specialization." backHref={`/projects/${id}`}>
      {isLoading ? <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-28 skeleton rounded-xl" />)}</div> : data && (
        <FadeIn>
          <p className="text-sm text-[var(--muted)]">Matched for your current stage: <strong>{data.stage}</strong></p>
          <div className="mt-6 space-y-4">
            {data.recommendations.map((v) => (
              <ModuleCard key={v.vendor_id}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary-muted)]">
                      <UserCheck className="h-6 w-6 text-[var(--primary)]" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{v.name}</h3>
                      <p className="text-sm text-[var(--muted)]">{v.specialization}</p>
                      <p className="mt-1 text-sm">{v.reason}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="font-bold">{v.match_score}%</span>
                      <span className="text-xs text-[var(--muted)]">match</span>
                    </div>
                    <p className="mt-1 text-sm">{v.estimated_quote}</p>
                    <p className="text-xs text-emerald-600">{v.availability}</p>
                  </div>
                </div>
                <Link href={`/vendors/${v.vendor_id}`} className="mt-4 inline-block">
                  <Button size="sm" variant="secondary">View Profile</Button>
                </Link>
              </ModuleCard>
            ))}
          </div>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
