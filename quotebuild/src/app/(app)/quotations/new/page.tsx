import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { QuotationForm } from "@/components/quotations/quotation-form";

export const dynamic = "force-dynamic";

export default async function NewQuotationPage({
  searchParams,
}: PageProps<"/quotations/new">) {
  const params = await searchParams;
  const initialCustomerId =
    typeof params.customerId === "string" ? params.customerId : undefined;

  const business = await requireBusiness();
  const customers = await prisma.customer.findMany({
    where: { userId: business.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true, phone: true },
  });

  return (
    <div className="space-y-6 pb-4">
      <h1 className="text-2xl font-semibold tracking-tight">New quotation</h1>
      <QuotationForm
        customers={customers}
        defaultTaxPercent={Number(business.defaultTaxPercent)}
        defaultValidityDays={business.defaultValidityDays}
        defaultNotes={business.defaultNotes ?? ""}
        defaultTerms={business.defaultTerms ?? ""}
        initialCustomerId={initialCustomerId}
      />
    </div>
  );
}
