"use server";

import { revalidatePath } from "next/cache";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import {
  quotationSchema,
  calculateQuotationTotals,
  type QuotationInput,
} from "@/lib/validations/quotation";
import { customerSchema } from "@/lib/validations/customer";
import type { ActionResult } from "@/lib/action-result";
import type { Prisma } from "@/generated/prisma/client";

async function nextQuotationNumber(
  tx: Prisma.TransactionClient,
  businessId: string
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `QT-${year}-`;

  const count = await tx.quotation.count({
    where: { userId: businessId, quotationNumber: { startsWith: prefix } },
  });

  return `${prefix}${String(count + 1).padStart(3, "0")}`;
}

async function resolveCustomerId(
  tx: Prisma.TransactionClient,
  businessId: string,
  input: QuotationInput
): Promise<string | { error: string }> {
  if (input.customerId) {
    const customer = await tx.customer.findFirst({
      where: { id: input.customerId, userId: businessId },
      select: { id: true },
    });
    if (!customer) return { error: "Customer not found" };
    return customer.id;
  }

  if (input.newCustomer) {
    const parsed = customerSchema.safeParse(input.newCustomer);
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid customer details" };
    }
    const customer = await tx.customer.create({
      data: {
        userId: businessId,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        address: parsed.data.address || null,
        city: parsed.data.city || null,
      },
    });
    return customer.id;
  }

  return { error: "Select an existing customer or add a new one" };
}

export async function createQuotation(
  input: QuotationInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = quotationSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const business = await requireBusiness();
  const data = parsed.data;

  const totals = calculateQuotationTotals(data.items, data.discount, data.taxPercent);

  try {
    const quotation = await prisma.$transaction(async (tx) => {
      const customerResult = await resolveCustomerId(tx, business.id, data);
      if (typeof customerResult !== "string") {
        throw new Error(customerResult.error);
      }

      const quotationNumber = await nextQuotationNumber(tx, business.id);

      return tx.quotation.create({
        data: {
          userId: business.id,
          customerId: customerResult,
          quotationNumber,
          title: data.title,
          description: data.description || null,
          subtotal: totals.subtotal,
          discount: totals.discount,
          taxPercent: data.taxPercent,
          tax: totals.tax,
          total: totals.total,
          validUntil: data.validUntil,
          notes: data.notes || null,
          termsAndConditions: data.termsAndConditions || null,
          items: {
            create: totals.items.map((item, index) => ({
              name: item.name,
              description: item.description || null,
              quantity: item.quantity,
              unit: item.unit,
              rate: item.rate,
              amount: item.amount,
              sortOrder: index,
            })),
          },
        },
      });
    });

    revalidatePath("/quotations");
    revalidatePath("/dashboard");
    revalidatePath("/customers");
    return { success: true, data: { id: quotation.id } };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unable to create quotation",
    };
  }
}

export async function updateQuotation(
  quotationId: string,
  input: QuotationInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = quotationSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const business = await requireBusiness();
  const data = parsed.data;
  const totals = calculateQuotationTotals(data.items, data.discount, data.taxPercent);

  const existing = await prisma.quotation.findFirst({
    where: { id: quotationId, userId: business.id },
    select: { id: true },
  });
  if (!existing) {
    return { success: false, error: "Quotation not found" };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const customerResult = await resolveCustomerId(tx, business.id, data);
      if (typeof customerResult !== "string") {
        throw new Error(customerResult.error);
      }

      await tx.quotationItem.deleteMany({ where: { quotationId } });

      await tx.quotation.update({
        where: { id: quotationId },
        data: {
          customerId: customerResult,
          title: data.title,
          description: data.description || null,
          subtotal: totals.subtotal,
          discount: totals.discount,
          taxPercent: data.taxPercent,
          tax: totals.tax,
          total: totals.total,
          validUntil: data.validUntil,
          notes: data.notes || null,
          termsAndConditions: data.termsAndConditions || null,
          items: {
            create: totals.items.map((item, index) => ({
              name: item.name,
              description: item.description || null,
              quantity: item.quantity,
              unit: item.unit,
              rate: item.rate,
              amount: item.amount,
              sortOrder: index,
            })),
          },
        },
      });
    });

    revalidatePath("/quotations");
    revalidatePath(`/quotations/${quotationId}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: quotationId } };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unable to update quotation",
    };
  }
}

export async function markQuotationAsSent(quotationId: string): Promise<ActionResult> {
  const business = await requireBusiness();

  const result = await prisma.quotation.updateMany({
    where: { id: quotationId, userId: business.id, status: "DRAFT" },
    data: { status: "SENT", sentAt: new Date() },
  });

  if (result.count === 0) {
    return { success: false, error: "Quotation not found or already sent" };
  }

  revalidatePath(`/quotations/${quotationId}`);
  revalidatePath("/quotations");
  revalidatePath("/dashboard");
  return { success: true, data: undefined };
}

export async function duplicateQuotation(
  quotationId: string
): Promise<ActionResult<{ id: string }>> {
  const business = await requireBusiness();

  const original = await prisma.quotation.findFirst({
    where: { id: quotationId, userId: business.id },
    include: { items: true },
  });

  if (!original) {
    return { success: false, error: "Quotation not found" };
  }

  const duplicate = await prisma.$transaction(async (tx) => {
    const quotationNumber = await nextQuotationNumber(tx, business.id);
    return tx.quotation.create({
      data: {
        userId: business.id,
        customerId: original.customerId,
        quotationNumber,
        title: original.title,
        description: original.description,
        subtotal: original.subtotal,
        discount: original.discount,
        taxPercent: original.taxPercent,
        tax: original.tax,
        total: original.total,
        validUntil: original.validUntil,
        notes: original.notes,
        termsAndConditions: original.termsAndConditions,
        status: "DRAFT",
        items: {
          create: original.items.map((item) => ({
            name: item.name,
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            rate: item.rate,
            amount: item.amount,
            sortOrder: item.sortOrder,
          })),
        },
      },
    });
  });

  revalidatePath("/quotations");
  return { success: true, data: { id: duplicate.id } };
}
