import type { QuotationDocumentData } from "@/components/quotations/quotation-document";
import type { Business, Customer, Payment, Quotation, QuotationItem } from "@/generated/prisma/client";

type FullQuotation = Quotation & {
  customer: Customer;
  items: QuotationItem[];
  payments: Payment[];
};

export function toQuotationDocumentData(
  business: Business,
  quotation: FullQuotation
): QuotationDocumentData {
  const paid = quotation.payments.reduce((sum, p) => sum + Number(p.amount), 0);

  return {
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
    items: quotation.items
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => ({
        name: item.name,
        description: item.description,
        quantity: Number(item.quantity),
        unit: item.unit,
        rate: Number(item.rate),
        amount: Number(item.amount),
      })),
    paid,
  };
}
