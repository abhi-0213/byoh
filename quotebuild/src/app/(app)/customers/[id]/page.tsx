import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Phone, Mail, MapPin } from "lucide-react";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { QuotationStatusBadge } from "@/components/quotation-status-badge";
import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";
import { DeleteCustomerButton } from "@/components/customers/delete-customer-button";
import { formatINR, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CustomerDetailPage({
  params,
}: PageProps<"/customers/[id]">) {
  const { id } = await params;
  const business = await requireBusiness();

  const customer = await prisma.customer.findFirst({
    where: { id, userId: business.id },
    include: {
      quotations: {
        orderBy: { createdAt: "desc" },
        include: { payments: true },
      },
    },
  });

  if (!customer) {
    notFound();
  }

  const totalValue = customer.quotations.reduce((sum, q) => sum + Number(q.total), 0);
  const totalPaid = customer.quotations.reduce(
    (sum, q) => sum + q.payments.reduce((s, p) => s + Number(p.amount), 0),
    0
  );
  const outstanding = Math.max(totalValue - totalPaid, 0);

  const payments = customer.quotations
    .flatMap((q) => q.payments.map((p) => ({ ...p, quotationNumber: q.quotationNumber })))
    .sort((a, b) => b.paymentDate.getTime() - a.paymentDate.getTime());

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
        <Link href="/customers">
          <ArrowLeft className="size-4" />
          Back to customers
        </Link>
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{customer.name}</h1>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Phone className="size-3.5" /> {customer.phone}
            </span>
            {customer.email && (
              <span className="flex items-center gap-1.5">
                <Mail className="size-3.5" /> {customer.email}
              </span>
            )}
            {(customer.address || customer.city) && (
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                {[customer.address, customer.city].filter(Boolean).join(", ")}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <CustomerFormDialog
            customer={customer}
            trigger={<Button variant="outline">Edit</Button>}
          />
          <DeleteCustomerButton customerId={customer.id} hasQuotations={customer.quotations.length > 0} />
        </div>
      </div>

      {customer.notes && (
        <Card>
          <CardContent className="p-4 text-sm text-muted-foreground">
            {customer.notes}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total quotation value</p>
            <p className="mt-1 text-lg font-semibold">{formatINR(totalValue)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Total paid</p>
            <p className="mt-1 text-lg font-semibold text-emerald-600 dark:text-emerald-400">
              {formatINR(totalPaid)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Outstanding</p>
            <p className="mt-1 text-lg font-semibold text-amber-700 dark:text-amber-400">
              {formatINR(outstanding)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="text-sm font-semibold">Quotation history</h2>
          <Button asChild size="sm" variant="ghost">
            <Link href={`/quotations/new?customerId=${customer.id}`}>New quotation</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {customer.quotations.length === 0 ? (
            <EmptyState icon={FileText} title="No quotations for this customer yet" />
          ) : (
            <ul className="divide-y">
              {customer.quotations.map((q) => (
                <li key={q.id}>
                  <Link
                    href={`/quotations/${q.id}`}
                    className="flex items-center justify-between gap-4 py-3 -mx-2 px-2 rounded-lg hover:bg-muted/40"
                  >
                    <div>
                      <p className="text-sm font-medium">{q.quotationNumber}</p>
                      <p className="text-xs text-muted-foreground">{q.title}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">{formatINR(q.total)}</span>
                      <QuotationStatusBadge status={q.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold">Payment history</h2>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No payments recorded yet.
            </p>
          ) : (
            <ul className="divide-y">
              {payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium">{formatINR(p.amount)}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.quotationNumber} · {formatDate(p.paymentDate)}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {p.paymentMethod.replace("_", " ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
