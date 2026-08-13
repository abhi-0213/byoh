"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/action-result";

/**
 * Everything here is intentionally unauthenticated — this is the customer-
 * facing side of a quotation. The only thing that gates access is knowing
 * the unguessable `publicId`, so every query below is scoped by it and
 * never touches internal database ids or another business's data.
 */

async function expireIfPastDue(publicId: string) {
  await prisma.quotation.updateMany({
    where: {
      publicId,
      status: { in: ["SENT", "VIEWED"] },
      validUntil: { lt: new Date() },
    },
    data: { status: "EXPIRED" },
  });
}

export async function markQuotationViewed(publicId: string): Promise<void> {
  await expireIfPastDue(publicId);

  await prisma.quotation.updateMany({
    where: { publicId, status: "SENT" },
    data: { status: "VIEWED", viewedAt: new Date() },
  });

  revalidatePath(`/quote/${publicId}`);
}

export async function acceptQuotation(publicId: string): Promise<ActionResult> {
  await expireIfPastDue(publicId);

  const result = await prisma.quotation.updateMany({
    where: { publicId, status: { in: ["SENT", "VIEWED"] } },
    data: { status: "ACCEPTED", acceptedAt: new Date() },
  });

  if (result.count === 0) {
    return {
      success: false,
      error: "This quotation can no longer be accepted. Please contact the business.",
    };
  }

  revalidatePath(`/quote/${publicId}`);
  return { success: true, data: undefined };
}

export async function requestQuotationChanges(publicId: string): Promise<ActionResult> {
  await expireIfPastDue(publicId);

  const result = await prisma.quotation.updateMany({
    where: { publicId, status: { in: ["SENT", "VIEWED"] } },
    data: { status: "REJECTED", rejectedAt: new Date() },
  });

  if (result.count === 0) {
    return {
      success: false,
      error: "This quotation can no longer be updated. Please contact the business.",
    };
  }

  revalidatePath(`/quote/${publicId}`);
  return { success: true, data: undefined };
}
