/**
 * Development seed data — one demo business with a realistic set of
 * customers, quotations, items and payments so the app can be demoed
 * immediately after setup.
 *
 * IMPORTANT: This creates a Business row that is not linked to a real
 * Clerk user. To sign in as this business locally, either:
 *   1. Sign up through /login with any account, then update that
 *      Business row's `clerkUserId` in the DB to match, OR
 *   2. Update DEMO_CLERK_USER_ID below to your own Clerk user id
 *      (Clerk dashboard -> Users) before seeding.
 */
import "dotenv/config";
import { prisma } from "../src/lib/prisma";

const DEMO_CLERK_USER_ID = process.env.SEED_CLERK_USER_ID ?? "demo_clerk_user_id";

function daysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

type SeedItem = {
  name: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
};

function computeTotals(items: SeedItem[], discount: number, taxPercent: number) {
  const computed = items.map((item) => ({
    ...item,
    amount: round2(item.quantity * item.rate),
  }));
  const subtotal = round2(computed.reduce((sum, i) => sum + i.amount, 0));
  const taxable = round2(subtotal - discount);
  const tax = round2((taxable * taxPercent) / 100);
  const total = round2(taxable + tax);
  return { items: computed, subtotal, discount, tax, total };
}

async function main() {
  console.log("Seeding demo data...");

  await prisma.business.deleteMany({ where: { clerkUserId: DEMO_CLERK_USER_ID } });

  const business = await prisma.business.create({
    data: {
      clerkUserId: DEMO_CLERK_USER_ID,
      businessName: "Shree Interiors & Contractors",
      ownerName: "Amit Sharma",
      phone: "9876500001",
      email: "amit@shreeinteriors.in",
      address: "Shop No. 12, Laxmi Complex, MG Road",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411001",
      gstin: "27ABCDE1234F1Z5",
      defaultValidityDays: 15,
      defaultTaxPercent: 18,
      defaultNotes: "Thank you for considering us for your project. We look forward to working with you.",
      defaultTerms: `1. This quotation is valid until the date mentioned above.
2. Prices are subject to change after the validity period.
3. 50% advance payment is required to begin work, balance on completion.
4. Any changes to the scope of work may affect the final price.
5. Material wastage, if any, will be billed separately.`,
    },
  });

  const [customerRaj, customerPriya, customerSuresh] = await Promise.all([
    prisma.customer.create({
      data: {
        userId: business.id,
        name: "Raj Kumar",
        phone: "9812345670",
        email: "raj.kumar@example.com",
        address: "Flat 302, Sunrise Apartments, Kothrud",
        city: "Pune",
        notes: "Prefers WhatsApp for all communication.",
      },
    }),
    prisma.customer.create({
      data: {
        userId: business.id,
        name: "Priya Deshmukh",
        phone: "9823456781",
        email: "priya.deshmukh@example.com",
        address: "Bungalow 7, Green Meadows, Baner",
        city: "Pune",
      },
    }),
    prisma.customer.create({
      data: {
        userId: business.id,
        name: "Suresh Interiors (Suresh Rao)",
        phone: "9834567892",
        email: "suresh@sureshinteriors.in",
        address: "Office 4B, Business Hub, Viman Nagar",
        city: "Pune",
        notes: "Repeat client — runs their own small interiors business.",
      },
    }),
  ]);

  type QuotationSeed = {
    quotationNumber: string;
    customerId: string;
    title: string;
    description: string;
    items: SeedItem[];
    discount: number;
    taxPercent: number;
    status: "DRAFT" | "SENT" | "VIEWED" | "ACCEPTED" | "REJECTED" | "EXPIRED";
    createdAt: Date;
    validUntil: Date;
    sentAt?: Date;
    viewedAt?: Date;
    acceptedAt?: Date;
    rejectedAt?: Date;
    payments?: { amount: number; daysAfterCreate: number; method: "CASH" | "BANK_TRANSFER" | "UPI" | "CHEQUE" | "OTHER"; reference?: string }[];
  };

  const quotationSeeds: QuotationSeed[] = [
    {
      quotationNumber: "QT-2026-001",
      customerId: customerRaj.id,
      title: "2BHK Interior Painting",
      description: "Complete interior wall painting for a 2BHK apartment, including putty work and two coats of emulsion paint.",
      items: [
        { name: "Wall putty", description: "Base putty coat on all interior walls", quantity: 1200, unit: "sqft", rate: 12 },
        { name: "Interior wall painting", description: "Two coats of premium emulsion paint", quantity: 1200, unit: "sqft", rate: 18 },
        { name: "Ceiling painting", description: "White ceiling emulsion, two coats", quantity: 450, unit: "sqft", rate: 15 },
      ],
      discount: 2000,
      taxPercent: 18,
      status: "ACCEPTED",
      createdAt: daysAgo(28),
      validUntil: daysFromNow(-13),
      sentAt: daysAgo(27),
      viewedAt: daysAgo(26),
      acceptedAt: daysAgo(24),
      // Total is ₹48,085 (see computeTotals below) — these two payments leave
      // a small outstanding balance so the payment tracking UI has something
      // to show in the demo.
      payments: [
        { amount: 20000, daysAfterCreate: 5, method: "UPI", reference: "UPI2026034521" },
        { amount: 15000, daysAfterCreate: 12, method: "BANK_TRANSFER", reference: "NEFT7788221" },
      ],
    },
    {
      quotationNumber: "QT-2026-002",
      customerId: customerPriya.id,
      title: "Modular Kitchen Installation",
      description: "L-shaped modular kitchen with soft-close cabinets, quartz countertop and chimney fitting.",
      items: [
        { name: "Base cabinets", description: "Marine plywood, laminate finish", quantity: 14, unit: "sqft", rate: 1650 },
        { name: "Wall cabinets", description: "Marine plywood, laminate finish", quantity: 10, unit: "sqft", rate: 1450 },
        { name: "Quartz countertop", description: "18mm quartz slab, polished edges", quantity: 22, unit: "sqft", rate: 950 },
        { name: "Chimney installation", description: "Supply and fitting of 90cm auto-clean chimney", quantity: 1, unit: "unit", rate: 12500 },
      ],
      discount: 5000,
      taxPercent: 18,
      status: "SENT",
      createdAt: daysAgo(6),
      validUntil: daysFromNow(9),
      sentAt: daysAgo(5),
    },
    {
      quotationNumber: "QT-2026-003",
      customerId: customerSuresh.id,
      title: "False Ceiling — Living & Dining",
      description: "Gypsum false ceiling with cove lighting for living and dining area, approx. 380 sqft.",
      items: [
        { name: "Gypsum false ceiling", description: "Single-level POP/gypsum ceiling with framing", quantity: 380, unit: "sqft", rate: 85 },
        { name: "Cove lighting channel", description: "LED cove lighting profile, running length", quantity: 95, unit: "rft", rate: 220 },
        { name: "Electrical wiring for lights", description: "Concealed wiring for cove and spot lights", quantity: 1, unit: "lump sum", rate: 8000 },
      ],
      discount: 0,
      taxPercent: 18,
      status: "VIEWED",
      createdAt: daysAgo(3),
      validUntil: daysFromNow(12),
      sentAt: daysAgo(2),
      viewedAt: daysAgo(1),
    },
    {
      quotationNumber: "QT-2026-004",
      customerId: customerRaj.id,
      title: "Bathroom Renovation — Master Bath",
      description: "Full renovation of master bathroom including tiling, waterproofing and fittings.",
      items: [
        { name: "Waterproofing", description: "Chemical waterproofing treatment for floor and walls", quantity: 120, unit: "sqft", rate: 65 },
        { name: "Floor & wall tiling", description: "Vitrified tiles, supply and fitting", quantity: 180, unit: "sqft", rate: 95 },
        { name: "CP fittings", description: "Premium bath fittings — tap, shower, health faucet", quantity: 1, unit: "set", rate: 18500 },
      ],
      discount: 1500,
      taxPercent: 18,
      status: "REJECTED",
      createdAt: daysAgo(20),
      validUntil: daysFromNow(-5),
      sentAt: daysAgo(19),
      viewedAt: daysAgo(18),
      rejectedAt: daysAgo(16),
    },
    {
      quotationNumber: "QT-2026-005",
      customerId: customerPriya.id,
      title: "Electrical Rewiring — Full Home",
      description: "Complete rewiring of a 3BHK home with new distribution board and modular switches.",
      items: [
        { name: "Concealed wiring", description: "Fire-retardant copper wiring, per point", quantity: 45, unit: "point", rate: 950 },
        { name: "Distribution board", description: "16-way MCB distribution board with ELCB", quantity: 1, unit: "unit", rate: 6500 },
        { name: "Modular switches & sockets", description: "Premium modular switch plates", quantity: 45, unit: "point", rate: 350 },
      ],
      discount: 0,
      taxPercent: 18,
      status: "DRAFT",
      createdAt: daysAgo(1),
      validUntil: daysFromNow(14),
    },
  ];

  for (const seed of quotationSeeds) {
    const totals = computeTotals(seed.items, seed.discount, seed.taxPercent);

    const quotation = await prisma.quotation.create({
      data: {
        userId: business.id,
        customerId: seed.customerId,
        quotationNumber: seed.quotationNumber,
        title: seed.title,
        description: seed.description,
        subtotal: totals.subtotal,
        discount: totals.discount,
        taxPercent: seed.taxPercent,
        tax: totals.tax,
        total: totals.total,
        validUntil: seed.validUntil,
        status: seed.status,
        notes: business.defaultNotes,
        termsAndConditions: business.defaultTerms,
        createdAt: seed.createdAt,
        sentAt: seed.sentAt,
        viewedAt: seed.viewedAt,
        acceptedAt: seed.acceptedAt,
        rejectedAt: seed.rejectedAt,
        items: {
          create: totals.items.map((item, index) => ({
            name: item.name,
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            rate: item.rate,
            amount: item.amount,
            sortOrder: index,
          })),
        },
      },
    });

    for (const payment of seed.payments ?? []) {
      const paymentDate = new Date(
        seed.createdAt.getTime() + payment.daysAfterCreate * 86_400_000
      );
      await prisma.payment.create({
        data: {
          quotationId: quotation.id,
          amount: payment.amount,
          paymentDate,
          paymentMethod: payment.method,
          reference: payment.reference,
        },
      });
    }

    console.log(`  Created ${quotation.quotationNumber} — ${seed.status}`);
  }

  console.log("\nSeed complete.");
  console.log(`Business: ${business.businessName} (clerkUserId: ${business.clerkUserId})`);
  console.log("Customers: Raj Kumar, Priya Deshmukh, Suresh Interiors");
  console.log("Quotations: 5 (draft, sent, viewed, accepted, rejected)");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
