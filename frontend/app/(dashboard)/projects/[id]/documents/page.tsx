"use client";

import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Folder, Search } from "lucide-react";
import { useApiToken } from "@/hooks/use-api-token";
import { companionService } from "@/services";
import { ModuleLayout, ModuleCard, AiBadge } from "@/components/design-system/module-layout";
import { FadeIn } from "@/components/design-system/motion";
import { Input } from "@/components/ui/input";

const FOLDERS = [
  { id: "permissions", label: "Permissions & Approvals" },
  { id: "plans", label: "Floor Plans & Drawings" },
  { id: "bills", label: "Bills & Invoices" },
  { id: "insurance", label: "Insurance" },
];

export default function DocumentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const projectId = Number(id);
  const { getApiToken } = useApiToken();
  const [folder, setFolder] = useState<string | undefined>();
  const [q, setQ] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["documents", projectId, folder],
    queryFn: async () => {
      const token = await getApiToken();
      return companionService.documents(projectId, token!, folder);
    },
  });

  const filtered = data?.filter((d) => !q || d.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <ModuleLayout title="Smart Document Vault" subtitle="Secure, searchable storage for all project documents." backHref={`/projects/${id}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
        <Input placeholder="Search documents…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setFolder(undefined)} className={`rounded-full px-3 py-1 text-sm ${!folder ? "bg-[var(--primary-muted)] text-[var(--primary)]" : "bg-[var(--muted-bg)]"}`}>All</button>
        {FOLDERS.map((f) => (
          <button key={f.id} type="button" onClick={() => setFolder(f.id)} className={`rounded-full px-3 py-1 text-sm ${folder === f.id ? "bg-[var(--primary-muted)] text-[var(--primary)]" : "bg-[var(--muted-bg)]"}`}>{f.label}</button>
        ))}
      </div>
      {isLoading ? <div className="h-48 skeleton rounded-xl" /> : (
        <FadeIn>
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered?.map((doc) => (
              <ModuleCard key={doc.id} className="flex items-center gap-3">
                <Folder className="h-8 w-8 text-[var(--primary)]" />
                <div>
                  <p className="font-medium text-sm">{doc.name}</p>
                  <p className="text-xs capitalize text-[var(--muted)]">{doc.folder} · {doc.doc_type}</p>
                </div>
              </ModuleCard>
            ))}
          </div>
        </FadeIn>
      )}
      <AiBadge />
    </ModuleLayout>
  );
}
