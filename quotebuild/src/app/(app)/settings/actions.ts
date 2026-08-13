"use server";

import { revalidatePath } from "next/cache";
import { requireBusiness } from "@/lib/business";
import { prisma } from "@/lib/prisma";
import {
  businessProfileSchema,
  quotationSettingsSchema,
  type BusinessProfileInput,
  type QuotationSettingsInput,
} from "@/lib/validations/business";
import type { ActionResult } from "@/lib/action-result";

export async function updateBusinessProfile(
  input: BusinessProfileInput
): Promise<ActionResult> {
  const parsed = businessProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const business = await requireBusiness();

  await prisma.business.update({
    where: { id: business.id },
    data: {
      businessName: parsed.data.businessName,
      ownerName: parsed.data.ownerName,
      phone: parsed.data.phone,
      email: parsed.data.email,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      state: parsed.data.state || null,
      pincode: parsed.data.pincode || null,
      gstin: parsed.data.gstin || null,
      logoUrl: parsed.data.logoUrl || null,
    },
  });

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { success: true, data: undefined };
}

export async function updateQuotationSettings(
  input: QuotationSettingsInput
): Promise<ActionResult> {
  const parsed = quotationSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const business = await requireBusiness();

  await prisma.business.update({
    where: { id: business.id },
    data: {
      defaultValidityDays: parsed.data.defaultValidityDays,
      defaultTaxPercent: parsed.data.defaultTaxPercent,
      defaultNotes: parsed.data.defaultNotes || null,
      defaultTerms: parsed.data.defaultTerms || null,
    },
  });

  revalidatePath("/settings");
  return { success: true, data: undefined };
}
