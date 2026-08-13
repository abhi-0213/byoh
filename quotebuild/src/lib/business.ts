import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { Business } from "@/generated/prisma/client";

export const DEFAULT_TERMS = `1. This quotation is valid until the date mentioned above.
2. Prices are subject to change after the validity period.
3. 50% advance payment is required to begin work, balance on completion.
4. Any changes to the scope of work may affect the final price.
5. Material wastage, if any, will be billed separately.`;

/**
 * Every database row is scoped to a Business by `userId` (the Business.id,
 * never the raw Clerk id). This helper is the ONLY place that is allowed to
 * derive that identity — always from Clerk's server-side session, never
 * from client input — so every server action / route handler must call it
 * before touching the database.
 */
export async function requireBusiness(): Promise<Business> {
  const { userId: clerkUserId } = await auth();

  if (!clerkUserId) {
    redirect("/login");
  }

  const existing = await prisma.business.findUnique({
    where: { clerkUserId },
  });

  if (existing) {
    return existing;
  }

  // First authenticated visit: auto-provision a Business row so the rest
  // of the app always has a stable, real `userId` to scope data to. The
  // owner can refine these details later in Settings.
  const user = await currentUser();
  const email = user?.emailAddresses[0]?.emailAddress ?? "";
  const ownerName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || "New user";

  return prisma.business.create({
    data: {
      clerkUserId,
      businessName: ownerName ? `${ownerName}'s Business` : "My Business",
      ownerName,
      phone: user?.phoneNumbers[0]?.phoneNumber ?? "",
      email,
      defaultTerms: DEFAULT_TERMS,
    },
  });
}

/** Same as `requireBusiness`, but returns `null` instead of redirecting. */
export async function getBusiness(): Promise<Business | null> {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) return null;
  return prisma.business.findUnique({ where: { clerkUserId } });
}

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class NotFoundError extends Error {
  constructor(message = "Not found") {
    super(message);
    this.name = "NotFoundError";
  }
}
