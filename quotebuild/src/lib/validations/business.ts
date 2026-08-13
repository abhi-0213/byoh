import { z } from "zod";

const indianPhoneRegex = /^[6-9]\d{9}$/;
// Standard 15-character GSTIN format, e.g. 22AAAAA0000A1Z5
const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const businessProfileSchema = z.object({
  businessName: z.string().trim().min(2, "Business name is required").max(160),
  ownerName: z.string().trim().min(2, "Owner name is required").max(120),
  phone: z
    .string()
    .trim()
    .regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().trim().email("Enter a valid email address"),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  city: z.string().trim().max(120).optional().or(z.literal("")),
  state: z.string().trim().max(120).optional().or(z.literal("")),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode")
    .optional()
    .or(z.literal("")),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(gstinRegex, "Enter a valid 15-character GSTIN")
    .optional()
    .or(z.literal("")),
  logoUrl: z.string().trim().url("Enter a valid URL").optional().or(z.literal("")),
});

export type BusinessProfileInput = z.infer<typeof businessProfileSchema>;

export const quotationSettingsSchema = z.object({
  defaultValidityDays: z.coerce
    .number()
    .int()
    .min(1, "Must be at least 1 day")
    .max(365, "Must be 365 days or fewer"),
  defaultTaxPercent: z.coerce
    .number()
    .min(0, "Cannot be negative")
    .max(100, "Cannot exceed 100%"),
  defaultNotes: z.string().trim().max(2000).optional().or(z.literal("")),
  defaultTerms: z.string().trim().max(4000).optional().or(z.literal("")),
});

export type QuotationSettingsInput = z.infer<typeof quotationSettingsSchema>;
