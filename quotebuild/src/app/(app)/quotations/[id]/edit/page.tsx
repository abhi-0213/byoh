import { notFound } from "next/navigation";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { QuotationForm } from "@/components/quotations/quotation-form";

export const dynamic = "force-dynamic";

export default async function EditQuotationPage({
  params,
}: PageProps<"/quotations/[id]/edit">) {
  const { id } = await params;
  const business = await requireBusiness();

  const [quotation, customers] = await Promise.all([
    prisma.quotation.findFirst({
      where: { id, userId: business.id },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.customer.findMany({
      where: { userId: business.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true, phone: true },
    }),
  ]);

  if (!quotation) {
    notFound();
  }

  return (
    <div className="space-y-6 pb-4">
      <h1 className="text-2xl font-semibold tracking-tight">
        Edit {quotation.quotationNumber}
      </h1>
      <QuotationForm
        customers={customers}
        defaultTaxPercent={Number(quotation.taxPercent)}
        defaultValidityDays={business.defaultValidityDays}
        defaultNotes={business.defaultNotes ?? ""}
        defaultTerms={business.defaultTerms ?? ""}
        quotation={{
          id: quotation.id,
          customerId: quotation.customerId,
          title: quotation.title,
          description: quotation.description,
          discount: Number(quotation.discount),
          taxPercent: Number(quotation.taxPercent),
          validUntil: quotation.validUntil,
          notes: quotation.notes,
          termsAndConditions: quotation.termsAndConditions,
          items: quotation.items.map((item) => ({
            name: item.name,
            description: item.description,
            quantity: Number(item.quantity),
            unit: item.unit,
            rate: Number(item.rate),
          })),
        }}
      />
    </div>
  );
}
