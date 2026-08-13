import Link from "next/link";
import { Suspense } from "react";
import { FileText, Plus } from "lucide-react";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { SearchInput } from "@/components/search-input";
import { StatusFilter } from "@/components/quotations/status-filter";
import { QuotationStatusBadge } from "@/components/quotation-status-badge";
import { formatINR, formatDate } from "@/lib/format";
import type { QuotationStatus } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";

const VALID_STATUSES: readonly string[] = [
  "DRAFT",
  "SENT",
  "VIEWED",
  "ACCEPTED",
  "REJECTED",
  "EXPIRED",
];

async function QuotationsList({ query, status }: { query: string; status: string }) {
  const business = await requireBusiness();

  const quotations = await prisma.quotation.findMany({
    where: {
      userId: business.id,
      ...(VALID_STATUSES.includes(status) ? { status: status as QuotationStatus } : {}),
      ...(query
        ? {
            OR: [
              { quotationNumber: { contains: query, mode: "insensitive" } },
              { title: { contains: query, mode: "insensitive" } },
              { customer: { name: { contains: query, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { customer: true },
  });

  if (quotations.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title={query || status ? "No quotations match your filters" : "No quotations yet"}
        description={
          query || status ? undefined : "Create your first quotation in under 2 minutes."
        }
        action={
          !query && !status ? (
            <Button asChild className="gap-2">
              <Link href="/quotations/new">
                <Plus className="size-4" />
                Create Quotation
              </Link>
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <ul className="space-y-2">
      {quotations.map((q) => (
        <li key={q.id}>
          <Link href={`/quotations/${q.id}`}>
            <Card className="transition-colors hover:bg-muted/40">
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {q.quotationNumber} · {q.customer.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{q.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(q.createdAt)}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-sm font-semibold">{formatINR(q.total)}</span>
                  <QuotationStatusBadge status={q.status} />
                </div>
              </CardContent>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function QuotationsPage({
  searchParams,
}: PageProps<"/quotations">) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Quotations</h1>
        <Button asChild className="gap-2">
          <Link href="/quotations/new">
            <Plus className="size-4" />
            Create Quotation
          </Link>
        </Button>
      </div>

      <div className="space-y-3">
        <div className="max-w-sm">
          <SearchInput placeholder="Search by number, title or customer" />
        </div>
        <StatusFilter />
      </div>

      <Suspense>
        <QuotationsList query={query} status={status} />
      </Suspense>
    </div>
  );
}
