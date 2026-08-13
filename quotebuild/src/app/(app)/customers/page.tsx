import Link from "next/link";
import { Suspense } from "react";
import { Users } from "lucide-react";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { SearchInput } from "@/components/search-input";
import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";
import { formatINR, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

async function CustomersTable({ query }: { query: string }) {
  const business = await requireBusiness();

  const customers = await prisma.customer.findMany({
    where: {
      userId: business.id,
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { phone: { contains: query } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      quotations: { include: { payments: true } },
    },
  });

  if (customers.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title={query ? "No customers match your search" : "No customers yet"}
        description={
          query ? undefined : "Add your first customer to start creating quotations."
        }
        action={!query ? <CustomerFormDialog /> : undefined}
      />
    );
  }

  const rows = customers.map((customer) => {
    const totalValue = customer.quotations.reduce((sum, q) => sum + Number(q.total), 0);
    const paid = customer.quotations.reduce(
      (sum, q) => sum + q.payments.reduce((s, p) => s + Number(p.amount), 0),
      0
    );
    const lastActivity = customer.quotations
      .map((q) => q.updatedAt)
      .concat(customer.updatedAt)
      .sort((a, b) => b.getTime() - a.getTime())[0];

    return {
      customer,
      totalQuotations: customer.quotations.length,
      totalValue,
      outstanding: Math.max(totalValue - paid, 0),
      lastActivity,
    };
  });

  return (
    <>
      {/* Mobile: card list */}
      <div className="space-y-3 md:hidden">
        {rows.map((row) => (
          <Link key={row.customer.id} href={`/customers/${row.customer.id}`}>
            <Card className="transition-colors active:bg-muted/50">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.customer.name}</p>
                  <p className="text-xs text-muted-foreground">{row.customer.phone}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatINR(row.totalValue)}</p>
                  <p className="text-xs text-muted-foreground">
                    {row.totalQuotations} quotation{row.totalQuotations === 1 ? "" : "s"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Desktop: table */}
      <Card className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Quotations</th>
                <th className="px-4 py-3 font-medium">Total value</th>
                <th className="px-4 py-3 font-medium">Outstanding</th>
                <th className="px-4 py-3 font-medium">Last activity</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.customer.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <Link
                      href={`/customers/${row.customer.id}`}
                      className="font-medium hover:underline"
                    >
                      {row.customer.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{row.customer.phone}</td>
                  <td className="px-4 py-3">{row.totalQuotations}</td>
                  <td className="px-4 py-3">{formatINR(row.totalValue)}</td>
                  <td className="px-4 py-3">
                    {row.outstanding > 0 ? (
                      <span className="font-medium text-amber-700 dark:text-amber-400">
                        {formatINR(row.outstanding)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(row.lastActivity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export default async function CustomersPage({
  searchParams,
}: PageProps<"/customers">) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
        <CustomerFormDialog />
      </div>

      <div className="max-w-sm">
        <SearchInput placeholder="Search by name or phone" />
      </div>

      <Suspense>
        <CustomersTable query={query} />
      </Suspense>
    </div>
  );
}
