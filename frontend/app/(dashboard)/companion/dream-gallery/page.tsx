"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { Heart } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn, StaggerList, StaggerItem } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";

export default function DreamGalleryPage() {
  const [category, setCategory] = useState<string | undefined>();
  const [style, setStyle] = useState<string | undefined>();
  const { getApiToken } = useApiToken();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["dream-gallery"],
    queryFn: () => companionService.dreamGallery(),
  });

  const saveMutation = useMutation({
    mutationFn: async (design: { id: string; title: string; image_url: string; tags: string[] }) => {
      const token = await getApiToken();
      return companionService.saveDesign(
        { design_id: design.id, title: design.title, image_url: design.image_url, tags: design.tags, collection: "favorites" },
        token!
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved-designs"] }),
  });

  const filtered = data?.designs.filter((d) => {
    if (category && d.category !== category) return false;
    if (style && d.style !== style) return false;
    return true;
  });

  return (
    <ModuleLayout
      title="Dream Gallery"
      subtitle="Pinterest-style inspiration — save designs to your collections."
      backHref="/companion"
    >
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setCategory(undefined)} className={`rounded-full px-3 py-1 text-sm ${!category ? "bg-[var(--primary-muted)] text-[var(--primary)]" : "bg-[var(--muted-bg)]"}`}>All Rooms</button>
        {data?.categories.map((c) => (
          <button key={c} type="button" onClick={() => setCategory(c)} className={`rounded-full px-3 py-1 text-sm ${category === c ? "bg-[var(--primary-muted)] text-[var(--primary)]" : "bg-[var(--muted-bg)]"}`}>{c}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {data?.styles.map((s) => (
          <button key={s} type="button" onClick={() => setStyle(style === s ? undefined : s)} className={`rounded-full px-3 py-1 text-xs ${style === s ? "bg-[var(--primary)] text-white" : "border border-[var(--border)]"}`}>{s}</button>
        ))}
      </div>

      {isLoading ? (
        <div className="columns-2 gap-4 md:columns-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="mb-4 h-48 skeleton rounded-2xl" />)}</div>
      ) : (
        <FadeIn>
          <StaggerList className="columns-2 gap-4 md:columns-3">
            {filtered?.map((d) => (
              <StaggerItem key={d.id}>
                <div className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl">
                  <Image src={d.image_url} alt={d.title} width={400} height={300} className="w-full object-cover transition-transform duration-500 group-hover:scale-105" unoptimized />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <p className="font-medium">{d.title}</p>
                    <p className="text-xs opacity-80">{d.category} · {d.style}</p>
                    <Button size="sm" variant="secondary" className="mt-2" onClick={() => saveMutation.mutate(d)}>
                      <Heart className="h-3 w-3" /> Save
                    </Button>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerList>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
