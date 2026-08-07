"use client";

import Link from "next/link";
import { ModuleLayout, ModuleCard } from "@/components/design-system/module-layout";
import { StaggerList, StaggerItem } from "@/components/design-system/motion";

const CALCULATORS = [
  { id: "tiles", label: "Tiles", desc: "Floor & wall tile boxes" },
  { id: "paint", label: "Paint", desc: "Interior & exterior paint" },
  { id: "granite", label: "Granite", desc: "Kitchen & flooring granite" },
  { id: "false-ceiling", label: "False Ceiling", desc: "Gypsum / POP ceiling" },
  { id: "wallpaper", label: "Wallpaper", desc: "Feature wall coverage" },
  { id: "wood", label: "Wood", desc: "Doors, frames & trim" },
  { id: "electrical-wiring", label: "Electrical Wiring", desc: "Copper wire length" },
  { id: "plumbing-pipes", label: "Plumbing Pipes", desc: "CPVC / PVC piping" },
];

export default function CalculatorsHubPage() {
  return (
    <ModuleLayout
      title="Material Calculator"
      subtitle="Enter dimensions — get estimated quantities and approximate costs."
      backHref="/companion"
    >
      <StaggerList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CALCULATORS.map((c) => (
          <StaggerItem key={c.id}>
            <Link href={`/companion/calculators/${c.id}`}>
              <ModuleCard className="h-full transition-all hover:border-[var(--primary)]/40 hover:shadow-md">
                <h3 className="font-semibold">{c.label}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">{c.desc}</p>
                <p className="mt-3 text-xs font-medium text-[var(--primary)]">Calculate →</p>
              </ModuleCard>
            </Link>
          </StaggerItem>
        ))}
      </StaggerList>
    </ModuleLayout>
  );
}
