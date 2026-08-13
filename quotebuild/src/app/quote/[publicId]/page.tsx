import { notFound } from "next/navigation";
import { Download, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { QuotationDocument } from "@/components/quotations/quotation-document";
import { toQuotationDocumentData } from "@/lib/quotation-data";
import { TrackView } from "./track-view";
import { QuoteResponse } from "./quote-response";

export const dynamic = "force-dynamic";

export default async function PublicQuotationPage({
  params,
}: PageProps<"/quote/[publicId]">) {
  const { publicId } = await params;

  const quotation = await prisma.quotation.findUnique({
    where: { publicId },
    include: {
      business: true,
      customer: true,
      items: { orderBy: { sortOrder: "asc" } },
      payments: true,
    },
  });

  if (!quotation || quotation.status === "DRAFT") {
    // Draft quotations haven't been sent yet — treat the link as not found
    // rather than exposing unfinished work, even though publicId is unguessable.
    notFound();
  }

  const documentData = toQuotationDocumentData(quotation.business, quotation);

  return (
    <div className="min-h-screen bg-muted/30">
      <TrackView publicId={publicId} />

      <header className="flex h-14 items-center justify-between border-b bg-background px-4 sm:px-6">
        <div className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FileText className="size-4" />
          </span>
          QuoteBuild
        </div>
        <Button asChild variant="outline" size="sm" className="gap-2">
          <a href={`/quote/${publicId}/pdf`} target="_blank" rel="noopener noreferrer">
            <Download className="size-4" />
            <span className="hidden sm:inline">Download PDF</span>
          </a>
        </Button>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6 sm:px-6">
        <QuoteResponse publicId={publicId} status={quotation.status} />
        <QuotationDocument data={documentData} />
      </main>

      <footer className="px-4 py-8 text-center text-xs text-muted-foreground">
        Powered by QuoteBuild
      </footer>
    </div>
  );
}
