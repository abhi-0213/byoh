import type { Category } from "@/types";
import { derivePrimaryQuantity, getServiceScope, inferMeasureType } from "@/lib/service-scope-catalog";
import type { ServiceQuantityValue } from "@/features/projects/scope-details-step";

/** Value stored in project.built_up_area for partial work (area OR unit count). */
export function partialProjectSize(
  selectedCategories: number[],
  categories: Category[],
  quantities: Record<number, ServiceQuantityValue>
): number {
  let maxArea = 0;
  let countSize = 1;

  for (const id of selectedCategories) {
    const cat = categories.find((c) => c.id === id);
    if (!cat) continue;
    const details = quantities[id]?.details ?? {};
    const q = derivePrimaryQuantity(cat.slug, details);
    const type = inferMeasureType(cat.slug);
    if (type === "area") maxArea = Math.max(maxArea, q);
    else if (type === "count") countSize = Math.max(countSize, q);
  }

  return maxArea > 0 ? maxArea : countSize;
}

export function formatPartialScopeSummary(
  categories: { name: string; slug: string }[],
  serviceQuantities: Array<{ slug: string; quantity?: number | string; details?: Record<string, unknown> }>,
  builtUpArea: number
): string {
  if (serviceQuantities.length === 1) {
    const sq = serviceQuantities[0];
    const name = categories.find((c) => c.slug === sq.slug)?.name ?? sq.slug;
    if (sq.slug === "windows") {
      const n = sq.details?.window_count ?? sq.quantity ?? builtUpArea;
      return `${name}: ${n} windows`;
    }
    if (sq.slug === "doors") {
      const d = sq.details as Record<string, number> | undefined;
      const n = d
        ? Number(d.main_doors ?? 0) + Number(d.bedroom_doors ?? 0) + Number(d.bathroom_doors ?? 0) + Number(d.other_doors ?? 0)
        : sq.quantity ?? builtUpArea;
      return `${name}: ${n} doors`;
    }
    if (inferMeasureType(sq.slug) === "count") {
      return `${name}: ${sq.quantity ?? builtUpArea} units`;
    }
    if (inferMeasureType(sq.slug) === "area") {
      const area = sq.details?.paint_area_sqft ?? sq.details?.floor_area_sqft ?? sq.quantity ?? builtUpArea;
      return `${name}: ${area} sq ft`;
    }
  }

  if (categories.length === 1 && builtUpArea < 200) {
    const cat = categories[0];
    if (cat.slug === "windows") return `${cat.name}: ${builtUpArea} windows`;
    if (cat.slug === "doors") return `${cat.name}: ${builtUpArea} doors`;
  }

  if (builtUpArea >= 200) return `${builtUpArea.toLocaleString()} sq ft work area`;
  return categories.map((c) => c.name).join(", ");
}
