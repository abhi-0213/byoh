import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { toQuotationDocumentData } from "@/lib/quotation-data";
import { QuotationPdfDocument } from "@/lib/pdf/quotation-pdf";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/quotations/[id]/pdf">
) {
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
    return NextResponse.json({ error: "Quotation not found" }, { status: 404 });
  }

  const data = toQuotationDocumentData(business, quotation);
  const buffer = await renderToBuffer(<QuotationPdfDocument data={data} />);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${quotation.quotationNumber}.pdf"`,
    },
  });
}
