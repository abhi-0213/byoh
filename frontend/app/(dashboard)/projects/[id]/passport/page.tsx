"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, FileText } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Button } from "@/components/ui/button";

export default function PassportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { getApiToken } = useApiToken();

  const { data, isLoading } = useQuery({
    queryKey: ["passport", id],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.passport(Number(id), token!);
    },
  });

  return (
    <ModuleLayout title="Home Passport" subtitle="Digital record of your home — warranties, plans, bills, and certificates." backHref={`/projects/${id}`}>
      <div className="flex justify-end">
        <Button variant="secondary"><Download className="h-4 w-4" /> Export PDF</Button>
      </div>
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">{[1, 2, 3, 4].map((i) => <div key={i} className="h-32 skeleton rounded-xl" />)}</div>
      ) : data && (
        <FadeIn>
          <p className="text-sm text-[var(--muted)]">Project: {data.project_name}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {data.sections.map((section) => (
              <ModuleCard key={section.title}>
                <h3 className="flex items-center gap-2 font-semibold"><FileText className="h-4 w-4 text-[var(--primary)]" /> {section.title}</h3>
                <ul className="mt-3 space-y-2">
                  {section.items.map((item, i) => (
                    <li key={i} className="rounded-lg bg-[var(--muted-bg)] px-3 py-2 text-sm">
                      {Object.entries(item).map(([k, v]) => `${k}: ${v}`).join(" · ")}
                    </li>
                  ))}
                </ul>
              </ModuleCard>
            ))}
          </div>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
