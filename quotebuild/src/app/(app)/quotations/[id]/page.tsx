import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { QuotationDocument } from "@/components/quotations/quotation-document";
import { QuotationActions } from "@/components/quotations/quotation-actions";

export const dynamic = "force-dynamic";

export default async function QuotationDetailPage({
  params,
}: PageProps<"/quotations/[id]">) {
  const { id } = await params;
  const business = await requireBusiness();

  const quotation = await prisma.quotation.findFirst({
    where: { id, userId: business.id },
    include: {
      customer: true,
      items: { orderBy: { sortOrder: "asc" } },
      payments: true,
    },
  });

  if (!quotation) {
    notFound();
  }

  const paid = quotation.payments.reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit gap-1.5">
          <Link href="/quotations">
            <ArrowLeft className="size-4" />
            Back to quotations
          </Link>
        </Button>
        <QuotationActions quotationId={quotation.id} status={quotation.status} />
      </div>

      <QuotationDocument
        data={{
          business: {
            businessName: business.businessName,
            address: business.address,
            city: business.city,
            state: business.state,
            pincode: business.pincode,
            phone: business.phone,
            email: business.email,
            gstin: business.gstin,
            logoUrl: business.logoUrl,
          },
          customer: {
            name: quotation.customer.name,
            phone: quotation.customer.phone,
            address: quotation.customer.address,
            city: quotation.customer.city,
          },
          quotation: {
            quotationNumber: quotation.quotationNumber,
            title: quotation.title,
            description: quotation.description,
            createdAt: quotation.createdAt,
            validUntil: quotation.validUntil,
            status: quotation.status,
            subtotal: Number(quotation.subtotal),
            discount: Number(quotation.discount),
            taxPercent: Number(quotation.taxPercent),
            tax: Number(quotation.tax),
            total: Number(quotation.total),
            notes: quotation.notes,
            termsAndConditions: quotation.termsAndConditions,
          },
          items: quotation.items.map((item) => ({
            name: item.name,
            description: item.description,
            quantity: Number(item.quantity),
            unit: item.unit,
            rate: Number(item.rate),
            amount: Number(item.amount),
          })),
          paid,
        }}
      />
    </div>
  );
}
