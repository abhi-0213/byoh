import { z } from "zod";

export const quotationItemSchema = z.object({
  name: z.string().trim().min(1, "Item name is required").max(160),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  quantity: z.coerce
    .number({ message: "Enter a quantity" })
    .positive("Quantity must be greater than 0"),
  unit: z.string().trim().min(1, "Unit is required").max(30),
  rate: z.coerce
    .number({ message: "Enter a rate" })
    .nonnegative("Rate cannot be negative"),
});

export type QuotationItemInput = z.infer<typeof quotationItemSchema>;

const newCustomerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().trim().email().optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  city: z.string().trim().max(120).optional().or(z.literal("")),
});

export const quotationSchema = z
  .object({
    customerId: z.string().optional(),
    newCustomer: newCustomerSchema.optional(),
    title: z.string().trim().min(2, "Project title is required").max(160),
    description: z.string().trim().max(1000).optional().or(z.literal("")),
    items: z.array(quotationItemSchema).min(1, "Add at least one item"),
    discount: z.coerce.number().nonnegative("Discount cannot be negative").default(0),
    taxPercent: z.coerce
      .number()
      .min(0, "Cannot be negative")
      .max(100, "Cannot exceed 100%")
      .default(0),
    validUntil: z.coerce.date({ message: "Choose a valid date" }),
    notes: z.string().trim().max(2000).optional().or(z.literal("")),
    termsAndConditions: z.string().trim().max(4000).optional().or(z.literal("")),
  })
  .refine((data) => data.customerId || data.newCustomer, {
    message: "Select an existing customer or add a new one",
    path: ["customerId"],
  });

export type QuotationInput = z.infer<typeof quotationSchema>;

/** Recomputes item amounts and quotation totals from raw input — never trust client totals. */
export function calculateQuotationTotals(
  items: QuotationItemInput[],
  discount: number,
  taxPercent: number
) {
  const computedItems = items.map((item) => ({
    ...item,
    amount: round2(item.quantity * item.rate),
  }));

  const subtotal = round2(computedItems.reduce((sum, item) => sum + item.amount, 0));
  const safeDiscount = Math.min(round2(discount), subtotal);
  const taxable = round2(subtotal - safeDiscount);
  const tax = round2((taxable * taxPercent) / 100);
  const total = round2(taxable + tax);

  return { items: computedItems, subtotal, discount: safeDiscount, tax, total };
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}
