"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard } from "@/components/design-system/module-layout";
import { EmptyState } from "@/components/design-system/empty-state";
import { FadeIn, StaggerList, StaggerItem } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";

const COLLECTIONS = ["favorites", "wishlist", "kitchen", "bedroom", "exterior"];

export default function SavedDesignsPage() {
  const { getApiToken } = useApiToken();
  const { data, isLoading } = useQuery({
    queryKey: ["saved-designs"],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.savedDesigns(token!);
    },
  });

  return (
    <ModuleLayout
      title="Saved Designs"
      subtitle="Collections, wishlist, favorites — compare and refine your vision."
      backHref="/companion"
    >
      <div className="flex flex-wrap gap-2">
        {COLLECTIONS.map((c) => (
          <span key={c} className="rounded-full bg-[var(--muted-bg)] px-3 py-1 text-sm capitalize">{c}</span>
        ))}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-48 skeleton rounded-2xl" />)}</div>
      ) : !data?.length ? (
        <EmptyState icon="💡" title="No saved designs yet" description="Browse the Dream Gallery and save designs you love." />
        <div className="mt-4 flex justify-center">
          <Link href="/companion/dream-gallery"><Button>Browse Gallery</Button></Link>
        </div>
      ) : (
        <FadeIn>
          <StaggerList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((d) => (
              <StaggerItem key={d.id}>
                <ModuleCard className="overflow-hidden p-0">
                  {d.image_url && (
                    <Image src={d.image_url} alt={d.title} width={400} height={240} className="h-40 w-full object-cover" unoptimized />
                  )}
                  <div className="p-4">
                    <p className="font-medium">{d.title || d.design_id}</p>
                    <p className="text-xs capitalize text-[var(--muted)]">{d.collection}</p>
                  </div>
                </ModuleCard>
              </StaggerItem>
            ))}
          </StaggerList>
        </FadeIn>
      )}
    </ModuleLayout>
  );
}
