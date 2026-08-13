import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import { toQuotationDocumentData } from "@/lib/quotation-data";
import { QuotationPdfDocument } from "@/lib/pdf/quotation-pdf";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/quote/[publicId]/pdf">
) {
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
    return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
  }

  const data = toQuotationDocumentData(quotation.business, quotation);
  const buffer = await renderToBuffer(<QuotationPdfDocument data={data} />);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${quotation.quotationNumber}.pdf"`,
    },
  });
}
