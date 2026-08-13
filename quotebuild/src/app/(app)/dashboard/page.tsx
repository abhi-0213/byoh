import Link from "next/link";
import { FileText, Clock, CheckCircle2, IndianRupee, Plus } from "lucide-react";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { QuotationStatusBadge, STATUS_LABEL } from "@/components/quotation-status-badge";
import { RecentActivity, type ActivityItem } from "@/components/dashboard/recent-activity";
import { formatINR, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const business = await requireBusiness();

  const [total, pending, accepted, quotations, recentPayments, recentStatusChanges] =
    await Promise.all([
      prisma.quotation.count({ where: { userId: business.id } }),
      prisma.quotation.count({
        where: { userId: business.id, status: { in: ["SENT", "VIEWED"] } },
      }),
      prisma.quotation.count({
        where: { userId: business.id, status: "ACCEPTED" },
      }),
      prisma.quotation.findMany({
        where: { userId: business.id },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { customer: true, payments: true },
      }),
      prisma.payment.findMany({
        where: { quotation: { userId: business.id } },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { quotation: { include: { customer: true } } },
      }),
      prisma.quotation.findMany({
        where: { userId: business.id, status: { not: "DRAFT" } },
        orderBy: { updatedAt: "desc" },
        take: 5,
        include: { customer: true },
      }),
    ]);

  const activity: ActivityItem[] = [
    ...recentPayments.map((p) => ({
      id: `payment-${p.id}`,
      quotationId: p.quotationId,
      at: p.createdAt,
      text: `${formatINR(p.amount)} payment recorded for ${p.quotation.customer.name} (${p.quotation.quotationNumber})`,
    })),
    ...recentStatusChanges.map((q) => ({
      id: `status-${q.id}`,
      quotationId: q.id,
      at: q.updatedAt,
      text: `${q.quotationNumber} for ${q.customer.name} is now ${STATUS_LABEL[q.status]}`,
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 6);

  const outstanding = quotations.reduce((sum: number, q) => {
    if (q.status !== "ACCEPTED" && q.status !== "SENT" && q.status !== "VIEWED") {
      return sum;
    }
    const paid = q.payments.reduce((s: number, p) => s + Number(p.amount), 0);
    return sum + Math.max(Number(q.total) - paid, 0);
  }, 0);

  const cards = [
    { label: "Total quotations", value: total, icon: FileText },
    { label: "Pending", value: pending, icon: Clock },
    { label: "Accepted", value: accepted, icon: CheckCircle2 },
    {
      label: "Outstanding payments",
      value: formatINR(outstanding),
      icon: IndianRupee,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {greeting()}, {business.ownerName || business.businessName}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        </div>
        <Button asChild size="lg" className="gap-2 sm:w-auto">
          <Link href="/quotations/new">
            <Plus className="size-4" />
            Create Quotation
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardContent className="flex flex-col gap-2 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {card.label}
                </span>
                <card.icon className="size-4 text-muted-foreground" />
              </div>
              <span className="text-xl font-semibold tracking-tight">
                {card.value}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="text-sm font-semibold">Recent quotations</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/quotations">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {quotations.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No quotations yet"
              description="Create your first quotation in under 2 minutes."
              action={
                <Button asChild size="sm" className="gap-2">
                  <Link href="/quotations/new">
                    <Plus className="size-4" />
                    Create Quotation
                  </Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y">
              {quotations.map((q) => (
                <li key={q.id}>
                  <Link
                    href={`/quotations/${q.id}`}
                    className="flex items-center justify-between gap-4 py-3 transition-colors hover:bg-muted/40 -mx-2 px-2 rounded-lg"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {q.quotationNumber} · {q.customer.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(q.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">
                        {formatINR(q.total)}
                      </span>
                      <QuotationStatusBadge status={q.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <RecentActivity items={activity} />
    </div>
  );
}
