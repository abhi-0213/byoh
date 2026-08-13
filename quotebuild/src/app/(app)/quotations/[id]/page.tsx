import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { QuotationDocument } from "@/components/quotations/quotation-document";
import { QuotationActions } from "@/components/quotations/quotation-actions";
import { toQuotationDocumentData } from "@/lib/quotation-data";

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

  const documentData = toQuotationDocumentData(business, quotation);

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

      <QuotationDocument data={documentData} />
    </div>
  );
}
