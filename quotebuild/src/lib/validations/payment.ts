import { z } from "zod";

export const paymentMethodValues = ["CASH", "BANK_TRANSFER", "UPI", "CHEQUE", "OTHER"] as const;

export const paymentSchema = z.object({
  amount: z.coerce
    .number({ message: "Enter an amount" })
    .positive("Amount must be greater than 0"),
  paymentDate: z.coerce.date({ message: "Choose a valid date" }),
  paymentMethod: z.enum(paymentMethodValues, { message: "Select a payment method" }),
  reference: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  allowOverpayment: z.coerce.boolean().optional(),
});

export type PaymentInput = z.infer<typeof paymentSchema>;
