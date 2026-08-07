"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { useMutation } from "@tanstack/react-query";
import { Camera, Loader2, Sparkles, X } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useApiToken } from "@/hooks/use-api-token";
import { aiService } from "@/services";
import {
  defaultScopeDetails,
  derivePrimaryQuantity,
  getServiceScope,
  inferMeasureType,
  isScopeFormValid,
} from "@/lib/service-scope-catalog";
import { ServiceScopeForm } from "@/features/projects/service-scope-form";
import type { Category } from "@/types";
import type { MeasureType } from "@/lib/service-measures";

export type ServiceQuantityValue = {
  categoryId: number;
  slug: string;
  measureType: MeasureType;
  quantity: number | string;
  details: Record<string, string | number | string[]>;
};

export function ScopeDetailsStep({
  selectedCategories,
  categories,
  quantities,
  onChange,
}: {
  selectedCategories: number[];
  categories: Category[];
  quantities: Record<number, ServiceQuantityValue>;
  onChange: (next: Record<number, ServiceQuantityValue>) => void;
}) {
  const { getApiToken } = useApiToken();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoNote, setPhotoNote] = useState("");
  const [analysisMessage, setAnalysisMessage] = useState<string | null>(null);

  const selected = categories.filter((c) => selectedCategories.includes(c.id));

  const updateService = useCallback(
    (cat: Category, details: Record<string, string | number | string[]>) => {
      const qty = derivePrimaryQuantity(cat.slug, details);
      onChange({
        ...quantities,
        [cat.id]: {
          categoryId: cat.id,
          slug: cat.slug,
          measureType: inferMeasureType(cat.slug),
          quantity: qty,
          details,
        },
      });
    },
    [quantities, onChange]
  );

  const applyAnalysis = (result: Awaited<ReturnType<typeof aiService.analyzePhoto>>) => {
    setAnalysisMessage(result.summary);
    const next = { ...quantities };
    for (const item of result.detected_items) {
      const cat = selected.find((c) => c.slug === item.service_slug);
      if (!cat) continue;
      const details = { ...defaultScopeDetails(cat.slug), ...(next[cat.id]?.details ?? {}) };
      if (item.measure_type === "count") {
        if (cat.slug === "doors") details.main_doors = Number(item.suggested_quantity);
        else if (cat.slug === "windows") details.window_count = Number(item.suggested_quantity);
        else if (cat.slug === "bathrooms") details.bathroom_count = Number(item.suggested_quantity);
      } else if (item.measure_type === "area") {
        if (cat.slug === "painting") details.paint_area_sqft = Number(item.suggested_quantity);
        else if (cat.slug === "flooring") details.floor_area_sqft = Number(item.suggested_quantity);
      }
      next[cat.id] = {
        categoryId: cat.id,
        slug: cat.slug,
        measureType: inferMeasureType(cat.slug),
        quantity: derivePrimaryQuantity(cat.slug, details),
        details,
      };
    }
    onChange(next);
  };

  const analyzeMutation = useMutation({
    mutationFn: async (file: File) => {
      const token = await getApiToken();
      const base64 = await fileToBase64(file);
      setPhotoPreview(base64);
      return aiService.analyzePhoto(
        { image_base64: base64, note: photoNote, category_slugs: selected.map((c) => c.slug) },
        token!
      );
    },
    onSuccess: applyAnalysis,
  });

  const onPhotoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) analyzeMutation.mutate(file);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-4 sm:p-5">
        <p className="text-sm text-[var(--muted)]">
          Each service has its own checklist — like talking to a specialist. Doors: count them. Paint: choose type,
          coats, and area. Kitchen: layout and finish.
        </p>

        <div className="mt-4 rounded-xl border border-dashed border-[var(--border-strong)] p-4">
          <div className="flex flex-wrap items-start gap-4">
            {photoPreview ? (
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl">
                <Image src={photoPreview} alt="Uploaded" fill className="object-cover" unoptimized />
                <button type="button" onClick={() => setPhotoPreview(null)} className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-[var(--muted-bg)]">
                <Camera className="h-8 w-8 text-[var(--muted)]" />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-3">
              <Label htmlFor="photo-note">Photo assist (optional)</Label>
              <Input
                id="photo-note"
                placeholder="e.g. 2 bedroom doors, Asian paint touch-up for hall"
                value={photoNote}
                onChange={(e) => setPhotoNote(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <label className="cursor-pointer">
                  <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={onPhotoPick} />
                  <span className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--primary-muted)] px-4 text-sm font-medium text-[var(--primary)]">
                    {analyzeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                    Upload photo
                  </span>
                </label>
                {photoNote && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={analyzeMutation.isPending}
                    onClick={async () => {
                      const token = await getApiToken();
                      applyAnalysis(
                        await aiService.analyzePhoto(
                          { note: photoNote, category_slugs: selected.map((c) => c.slug) },
                          token!
                        )
                      );
                    }}
                  >
                    <Sparkles className="h-4 w-4" /> Suggest from note
                  </Button>
                )}
              </div>
              {analysisMessage && <p className="text-xs text-[var(--primary)]">{analysisMessage}</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {selected.map((cat) => {
          const scope = getServiceScope(cat.slug);
          const details = quantities[cat.id]?.details ?? defaultScopeDetails(cat.slug);

          if (!scope) {
            return (
              <div key={cat.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-5">
                <p className="font-semibold">{cat.name}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">Standard package — priced from market range.</p>
              </div>
            );
          }

          return (
            <div key={cat.id} className="rounded-2xl border border-[var(--border)] bg-[var(--card-solid)] p-5">
              <p className="text-lg font-semibold">{scope.title || cat.name}</p>
              <div className="mt-4">
                <ServiceScopeForm
                  definition={scope}
                  details={details}
                  onChange={(d) => updateService(cat, d)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

async function fileToBase64(file: File): Promise<string> {
  if (file.size === 0) return "";
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function buildServiceQuantitiesPayload(
  selectedCategories: number[],
  categories: Category[],
  quantities: Record<number, ServiceQuantityValue>
) {
  return selectedCategories.map((id) => {
    const cat = categories.find((c) => c.id === id)!;
    const q = quantities[id];
    const details = q?.details ?? defaultScopeDetails(cat.slug);
    return {
      category_id: id,
      slug: cat.slug,
      measure_type: q?.measureType ?? inferMeasureType(cat.slug),
      quantity: q?.quantity ?? derivePrimaryQuantity(cat.slug, details),
      details,
    };
  });
}

export function initQuantities(selectedCategories: number[], categories: Category[]): Record<number, ServiceQuantityValue> {
  const out: Record<number, ServiceQuantityValue> = {};
  for (const id of selectedCategories) {
    const cat = categories.find((c) => c.id === id);
    if (!cat) continue;
    const details = defaultScopeDetails(cat.slug);
    out[id] = {
      categoryId: id,
      slug: cat.slug,
      measureType: inferMeasureType(cat.slug),
      quantity: derivePrimaryQuantity(cat.slug, details),
      details,
    };
  }
  return out;
}

export function isScopeDetailsValid(
  selectedCategories: number[],
  categories: Category[],
  quantities: Record<number, ServiceQuantityValue>
): boolean {
  return selectedCategories.every((id) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return true;
    const details = quantities[id]?.details ?? defaultScopeDetails(cat.slug);
    return isScopeFormValid(cat.slug, details);
  });
}
