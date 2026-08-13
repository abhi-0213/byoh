"use server";

import { revalidatePath } from "next/cache";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { paymentSchema, type PaymentInput } from "@/lib/validations/payment";
import type { ActionResult } from "@/lib/action-result";

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export async function recordPayment(
  quotationId: string,
  input: PaymentInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = paymentSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid payment" };
  }
  const data = parsed.data;

  const business = await requireBusiness();

  const quotation = await prisma.quotation.findFirst({
    where: { id: quotationId, userId: business.id },
    include: { payments: true },
  });

  if (!quotation) {
    return { success: false, error: "Quotation not found" };
  }

  const alreadyPaid = quotation.payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const outstanding = round2(Number(quotation.total) - alreadyPaid);
  const amount = round2(data.amount);

  if (amount > outstanding && !data.allowOverpayment) {
    return {
      success: false,
      error: `Amount exceeds the outstanding balance of ₹${outstanding.toLocaleString("en-IN")}. Enable overpayment to record it anyway.`,
    };
  }

  const payment = await prisma.payment.create({
    data: {
      quotationId: quotation.id,
      amount,
      paymentDate: data.paymentDate,
      paymentMethod: data.paymentMethod,
      reference: data.reference || null,
      notes: data.notes || null,
    },
  });

  revalidatePath(`/quotations/${quotationId}`);
  revalidatePath("/quotations");
  revalidatePath("/dashboard");
  revalidatePath("/customers");
  revalidatePath(`/customers/${quotation.customerId}`);

  return { success: true, data: { id: payment.id } };
}

export async function deletePayment(
  quotationId: string,
  paymentId: string
): Promise<ActionResult> {
  const business = await requireBusiness();

  const quotation = await prisma.quotation.findFirst({
    where: { id: quotationId, userId: business.id },
    select: { id: true, customerId: true },
  });

  if (!quotation) {
    return { success: false, error: "Quotation not found" };
  }

  const result = await prisma.payment.deleteMany({
    where: { id: paymentId, quotationId: quotation.id },
  });

  if (result.count === 0) {
    return { success: false, error: "Payment not found" };
  }

  revalidatePath(`/quotations/${quotationId}`);
  revalidatePath("/quotations");
  revalidatePath("/dashboard");
  revalidatePath("/customers");
  revalidatePath(`/customers/${quotation.customerId}`);

  return { success: true, data: undefined };
}
