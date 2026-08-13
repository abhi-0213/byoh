import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { QuotationDocument } from "@/components/quotations/quotation-document";
import { QuotationActions } from "@/components/quotations/quotation-actions";
import { RecordPaymentDialog } from "@/components/quotations/record-payment-dialog";
import { PaymentHistory } from "@/components/quotations/payment-history";
import { WhatsAppShareButton, PaymentReminderButton } from "@/components/quotations/whatsapp-buttons";
import { toQuotationDocumentData } from "@/lib/quotation-data";
import {
  buildQuotationShareUrl,
  buildQuotationShareMessage,
  buildPaymentReminderMessage,
  buildWhatsAppLink,
} from "@/lib/whatsapp";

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
  const outstanding = Math.max(documentData.quotation.total - documentData.paid, 0);

  const shareUrl = buildQuotationShareUrl(quotation.publicId);
  const shareLink = buildWhatsAppLink(
    quotation.customer.phone,
    buildQuotationShareMessage({
      customerName: quotation.customer.name,
      projectTitle: quotation.title,
      quotationNumber: quotation.quotationNumber,
      total: documentData.quotation.total,
      publicUrl: shareUrl,
      businessName: business.businessName,
    })
  );
  const reminderLink = buildWhatsAppLink(
    quotation.customer.phone,
    buildPaymentReminderMessage({
      customerName: quotation.customer.name,
      quotationNumber: quotation.quotationNumber,
      total: documentData.quotation.total,
      paid: documentData.paid,
      outstanding,
      businessName: business.businessName,
    })
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit gap-1.5">
          <Link href="/quotations">
            <ArrowLeft className="size-4" />
            Back to quotations
          </Link>
        </Button>
        <div className="flex flex-wrap gap-2">
          <WhatsAppShareButton href={shareLink} />
          {outstanding > 0 && <PaymentReminderButton href={reminderLink} />}
          <RecordPaymentDialog quotationId={quotation.id} outstanding={outstanding} />
          <QuotationActions quotationId={quotation.id} status={quotation.status} />
        </div>
      </div>

      <QuotationDocument data={documentData} />

      <PaymentHistory
        quotationId={quotation.id}
        payments={quotation.payments
          .slice()
          .sort((a, b) => b.paymentDate.getTime() - a.paymentDate.getTime())
          .map((p) => ({
            id: p.id,
            amount: Number(p.amount),
            paymentDate: p.paymentDate,
            paymentMethod: p.paymentMethod,
            reference: p.reference,
            notes: p.notes,
          }))}
      />
    </div>
  );
}
