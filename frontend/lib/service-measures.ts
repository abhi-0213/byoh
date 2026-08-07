export type MeasureType = "area" | "count" | "tier" | "none";

export type MeasureConfig = {
  type: MeasureType;
  label: string;
  unit?: string;
  default?: number | string;
  hint?: string;
};

export const TIER_OPTIONS = [
  { id: "small", label: "Small" },
  { id: "medium", label: "Medium" },
  { id: "large", label: "Large" },
] as const;

export const MEASURE: Record<string, MeasureConfig> = {
  painting: { type: "area", label: "Area to paint", unit: "sqft", default: 800, hint: "Room floor area × 3.5 ≈ walls + ceiling" },
  flooring: { type: "area", label: "Floor area", unit: "sqft", default: 400, hint: "Total floor where tiles/flooring is needed" },
  "false-ceiling": { type: "area", label: "Ceiling area", unit: "sqft", default: 300 },
  "exterior-paint": { type: "area", label: "Exterior wall area", unit: "sqft", default: 600 },
  waterproofing: { type: "area", label: "Area to waterproof", unit: "sqft", default: 200, hint: "Terrace, bathroom, or balcony" },
  "brickwork-plastering": { type: "area", label: "Wall area", unit: "sqft", default: 1200 },
  "anti-termite-treatment": { type: "area", label: "Plinth / floor area", unit: "sqft", default: 1500 },
  electrical: { type: "area", label: "Home / work area", unit: "sqft", default: 1200 },
  plumbing: { type: "area", label: "Home / work area", unit: "sqft", default: 1200 },
  landscaping: { type: "area", label: "Garden area", unit: "sqft", default: 500 },
  cleaning: { type: "area", label: "Area to clean", unit: "sqft", default: 1500 },
  doors: { type: "count", label: "Number of doors", unit: "doors", default: 3, hint: "Main + bedroom + bathroom doors — not sq ft" },
  windows: { type: "count", label: "Number of windows", unit: "windows", default: 4 },
  bathrooms: { type: "count", label: "Number of bathrooms", unit: "bathrooms", default: 2 },
  lighting: { type: "count", label: "Light points", unit: "points", default: 15 },
  cctv: { type: "count", label: "Cameras", unit: "cameras", default: 4 },
  kitchen: { type: "tier", label: "Kitchen size", default: "medium", hint: "Small = straight line, Large = L/U shape" },
  wardrobes: { type: "tier", label: "Wardrobe scope", default: "medium" },
  "compound-wall-gate": { type: "tier", label: "Compound scope", default: "medium" },
  "home-automation": { type: "tier", label: "Automation level", default: "medium" },
  "interior-design": { type: "tier", label: "Design scope", default: "medium" },
  "railings-staircase": { type: "count", label: "Staircase flights", unit: "flights", default: 1 },
  "architectural-design": { type: "none", label: "Full design package" },
  "structural-engineering": { type: "none", label: "Full structural package" },
  "building-approvals": { type: "none", label: "Per project" },
  "soil-testing": { type: "none", label: "Standard soil test" },
  "site-preparation": { type: "none", label: "Per site" },
  "foundation-rcc": { type: "none", label: "Quoted after drawings" },
  "borewell-water-tank": { type: "none", label: "Standard setup" },
  "septic-drainage": { type: "none", label: "Standard setup" },
  "quality-inspection": { type: "none", label: "Per visit" },
  solar: { type: "none", label: "Sized on site visit" },
};

export function getMeasure(slug: string): MeasureConfig {
  return MEASURE[slug] ?? { type: "none", label: "Standard package" };
}

export function defaultQuantity(slug: string): number | string {
  const cfg = getMeasure(slug);
  if (cfg.type === "tier") return (cfg.default as string) ?? "medium";
  if (cfg.type === "count") return Number(cfg.default ?? 1);
  if (cfg.type === "area") return Number(cfg.default ?? 800);
  return 1;
}

export function needsQuantityInput(slug: string): boolean {
  return getMeasure(slug).type !== "none";
}
