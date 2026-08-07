export type AreaUnit = "sqft" | "sqyd";

export const SQYD_TO_SQFT = 9;

export function toSqFt(value: number, unit: AreaUnit): number {
  if (unit === "sqyd") return value * SQYD_TO_SQFT;
  return value;
}

export function areaUnitLabel(unit: AreaUnit): string {
  return unit === "sqyd" ? "sq yd" : "sq ft";
}

export function formatAreaInUnit(sqFt: number, unit: AreaUnit): string {
  if (unit === "sqyd") return `${(sqFt / SQYD_TO_SQFT).toFixed(1)} sq yd`;
  return `${Math.round(sqFt).toLocaleString()} sq ft`;
}
