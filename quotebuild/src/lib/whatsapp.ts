import { formatINR } from "@/lib/format";

/** Builds the customer-facing public URL for a quotation. */
export function buildQuotationShareUrl(publicId: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/quote/${publicId}`;
}

/** Turns a 10-digit Indian mobile number into the format wa.me expects. */
export function toWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const params = new URLSearchParams({ text: message });
  const whatsappPhone = toWhatsAppPhone(phone);
  return whatsappPhone
    ? `https://wa.me/${whatsappPhone}?${params.toString()}`
    : `https://wa.me/?${params.toString()}`;
}

export function buildQuotationShareMessage(params: {
  customerName: string;
  projectTitle: string;
  quotationNumber: string;
  total: number;
  publicUrl: string;
  businessName: string;
}): string {
  return [
    `Hi ${params.customerName},`,
    "",
    `Please find your quotation for ${params.projectTitle}.`,
    "",
    `Quotation: ${params.quotationNumber}`,
    `Amount: ${formatINR(params.total)}`,
    "",
    "You can view and respond to the quotation here:",
    params.publicUrl,
    "",
    "Thank you,",
    params.businessName,
  ].join("\n");
}

export function buildPaymentReminderMessage(params: {
  customerName: string;
  quotationNumber: string;
  total: number;
  paid: number;
  outstanding: number;
  businessName: string;
}): string {
  return [
    `Hi ${params.customerName},`,
    "",
    `This is a reminder regarding the outstanding payment for quotation ${params.quotationNumber}.`,
    "",
    `Total: ${formatINR(params.total)}`,
    `Paid: ${formatINR(params.paid)}`,
    `Outstanding: ${formatINR(params.outstanding)}`,
    "",
    "Thank you,",
    params.businessName,
  ].join("\n");
}
