"use server";

import { revalidatePath } from "next/cache";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import { customerSchema, type CustomerInput } from "@/lib/validations/customer";
import type { ActionResult } from "@/lib/action-result";

export async function createCustomer(
  input: CustomerInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const business = await requireBusiness();

  const customer = await prisma.customer.create({
    data: {
      userId: business.id,
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath("/customers");
  return { success: true, data: { id: customer.id } };
}

export async function updateCustomer(
  customerId: string,
  input: CustomerInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const business = await requireBusiness();

  // Scoping the where-clause by userId (not just id) is what prevents an
  // IDOR: even if a malicious user guesses another business's customer id,
  // the update matches zero rows and Prisma throws instead of succeeding.
  const result = await prisma.customer.updateMany({
    where: { id: customerId, userId: business.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      notes: parsed.data.notes || null,
    },
  });

  if (result.count === 0) {
    return { success: false, error: "Customer not found" };
  }

  revalidatePath("/customers");
  revalidatePath(`/customers/${customerId}`);
  return { success: true, data: { id: customerId } };
}

export async function deleteCustomer(customerId: string): Promise<ActionResult> {
  const business = await requireBusiness();

  const quotationCount = await prisma.quotation.count({
    where: { customerId, userId: business.id },
  });

  if (quotationCount > 0) {
    return {
      success: false,
      error: "This customer has quotations and cannot be deleted.",
    };
  }

  const result = await prisma.customer.deleteMany({
    where: { id: customerId, userId: business.id },
  });

  if (result.count === 0) {
    return { success: false, error: "Customer not found" };
  }

  revalidatePath("/customers");
  return { success: true, data: undefined };
}
