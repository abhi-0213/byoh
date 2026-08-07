/**
 * Realistic on-site duration estimates (working days) per service scope.
 * Based on typical Indian residential contractor timelines.
 */

type ScopeQty = {
  slug: string;
  details?: Record<string, string | number | string[]>;
};

function n(v: unknown, fallback = 0): number {
  const x = Number(v);
  return Number.isFinite(x) ? x : fallback;
}

function paintingDays(details: Record<string, string | number | string[]>): number {
  const rooms = Math.max(1, n(details.num_rooms, 1));
  const area = n(details.paint_area_sqft, rooms * 280);
  const coats = n(details.top_coats, 2);
  const putty = String(details.putty ?? "full");
  const condition = String(details.condition ?? "average");

  let daysPerRoom = 2.0;
  if (putty === "none") daysPerRoom = 1.2;
  if (putty === "partial") daysPerRoom = 1.6;
  if (putty === "two_coat_putty") daysPerRoom = 2.8;
  if (coats >= 3) daysPerRoom += 0.4;
  if (condition === "poor") daysPerRoom += 1.0;
  if (condition === "good") daysPerRoom -= 0.3;
  if (String(details.paint_type) === "texture") daysPerRoom += 1.0;

  const fromRooms = rooms * daysPerRoom;
  const fromArea = area / 320; // ~320 sq ft paintable / team / day
  return Math.max(2, Math.ceil(Math.max(fromRooms, fromArea)));
}

function doorsDays(details: Record<string, string | number | string[]>): number {
  const count =
    n(details.main_doors) + n(details.bedroom_doors) + n(details.bathroom_doors) + n(details.other_doors);
  if (count <= 0) return 1;
  // ~2 doors fitted per day including frame adjustments
  return Math.max(1, Math.ceil(count / 2));
}

function windowsDays(details: Record<string, string | number | string[]>): number {
  const count = Math.max(1, n(details.window_count, 1));
  return Math.max(1, Math.ceil(count / 3));
}

function flooringDays(details: Record<string, string | number | string[]>): number {
  const area = n(details.floor_area_sqft, 400);
  const demolition = String(details.demolition) === "yes";
  const base = area / 180;
  return Math.max(2, Math.ceil(base + (demolition ? 2 : 0)));
}

function kitchenDays(details: Record<string, string | number | string[]>): number {
  const run = n(details.kitchen_length_ft, 12);
  const layout = String(details.kitchen_layout ?? "l_shape");
  let days = 8 + run * 0.35;
  if (layout === "straight") days -= 2;
  if (layout === "u_shape" || layout === "island") days += 4;
  return Math.max(5, Math.ceil(days));
}

function bathroomsDays(details: Record<string, string | number | string[]>): number {
  const count = Math.max(1, n(details.bathroom_count, 1));
  const scope = String(details.bathroom_scope ?? "full_reno");
  const per = scope === "fixtures_only" ? 2 : scope === "partial" ? 5 : 8;
  return count * per;
}

const SLUG_ESTIMATORS: Record<
  string,
  (d: Record<string, string | number | string[]>) => number
> = {
  painting: paintingDays,
  "exterior-paint": (d) => Math.max(3, Math.ceil(n(d.exterior_area_sqft, 600) / 450)),
  doors: doorsDays,
  windows: windowsDays,
  flooring: flooringDays,
  kitchen: kitchenDays,
  bathrooms: bathroomsDays,
  wardrobes: (d) => Math.max(3, Math.ceil(n(d.wardrobe_count, 2) * 2.5)),
  "false-ceiling": (d) => Math.max(2, Math.ceil(n(d.ceiling_area_sqft, 400) / 250)),
  electrical: (d) => Math.max(5, Math.ceil(n(d.built_up_sqft, 1200) / 400)),
  plumbing: (d) => Math.max(4, Math.ceil(n(d.plumbing_bathrooms, 2) * 3)),
  waterproofing: (d) => Math.max(2, Math.ceil(n(d.waterproof_area_sqft, 300) / 200)),
  lighting: (d) => Math.max(2, Math.ceil(n(d.light_points, 15) / 8)),
  "brickwork-plastering": (d) => Math.max(14, Math.ceil(n(d.wall_area_sqft, 2000) / 120)),
  landscaping: (d) => Math.max(3, Math.ceil(n(d.garden_area_sqft, 400) / 200)),
  cctv: (d) => Math.max(1, Math.ceil(n(d.camera_count, 4) / 4)),
  "home-automation": (d) => Math.max(3, Math.ceil(n(d.automation_rooms, 4) * 1.5)),
  "interior-design": () => 21,
  "railings-staircase": (d) => Math.max(3, Math.ceil(n(d.staircase_count, 1) * 4)),
  "compound-wall-gate": (d) => Math.max(7, Math.ceil(n(d.wall_running_ft, 80) / 15)),
  "anti-termite-treatment": () => 1,
  cleaning: (d) => Math.max(1, Math.ceil(n(d.clean_area_sqft, 1500) / 800)),
  "architectural-design": () => 28,
  "structural-engineering": () => 14,
  "building-approvals": () => 21,
  "soil-testing": () => 2,
  "site-preparation": () => 5,
  "foundation-rcc": (d) => Math.max(30, Math.ceil(n(d.rcc_built_up_sqft, 2000) / 80)),
  "borewell-water-tank": () => 3,
  "septic-drainage": () => 5,
  "quality-inspection": (d) => Math.max(1, n(d.inspection_visits, 1)),
  solar: () => 5,
};

export function estimateServiceDays(
  slug: string,
  details: Record<string, string | number | string[]> = {}
): number {
  const fn = SLUG_ESTIMATORS[slug];
  return fn ? fn(details) : 7;
}

export function estimatePartialProjectDays(items: ScopeQty[]): number {
  if (items.length === 0) return 0;
  const days = items.map((i) => estimateServiceDays(i.slug, i.details ?? {}));
  if (items.length === 1) return days[0];
  // Multiple trades: some overlap, not fully sequential
  const sum = days.reduce((a, b) => a + b, 0);
  const overlap = 0.55 + 0.1 / items.length;
  return Math.max(days[0], Math.ceil(sum * overlap));
}

export function formatDurationLabel(days: number): string {
  if (days <= 0) return "TBD";
  if (days === 1) return "About 1 day";
  if (days <= 5) return `About ${days} days`;
  if (days <= 10) return "About 1–2 weeks";
  if (days <= 15) return "About 2 weeks";
  if (days <= 21) return "About 2–3 weeks";
  if (days <= 35) return "About 1 month";
  if (days <= 70) return "About 1–2 months";
  if (days <= 120) return "About 2–4 months";
  const months = Math.ceil(days / 30);
  return `About ${months} months`;
}

export function formatDurationBreakdown(items: ScopeQty[]): { slug: string; days: number; label: string }[] {
  return items.map((i) => {
    const days = estimateServiceDays(i.slug, i.details ?? {});
    return { slug: i.slug, days, label: formatDurationLabel(days) };
  });
}
