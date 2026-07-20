import { z } from "zod";

export const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian phone number");

export const leadCreateSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  phone: indianPhoneSchema.optional().or(z.literal("")),
  email: z.string().trim().email().optional().or(z.literal("")),
  message: z.string().trim().optional(),
  source: z.enum([
    "ENQUIRY",
    "SITE_VISIT",
    "ALERT",
    "LIST_WITH_US",
    "WHATSAPP",
    "WALK_IN",
    "MANUAL",
  ]),
  propertyId: z.string().uuid().optional().nullable(),
  visitDate: z.string().optional().or(z.literal("")),
});
export type LeadCreateInput = z.infer<typeof leadCreateSchema>;

export const searchAlertSchema = z.object({
  email: z.string().trim().email(),
  filters: z.record(z.string(), z.unknown()).default({}),
});
export type SearchAlertInput = z.infer<typeof searchAlertSchema>;

export const propertySchema = z.object({
  title: z.string().trim().min(3),
  type: z.enum(["FLAT", "PLOT", "VILLA", "SHOP"]),
  purpose: z.enum(["SALE", "RENT"]),
  price: z.coerce.number().positive(),
  locality: z.string().trim().min(2),
  city: z.string().trim().min(2),
  sqft: z.coerce.number().int().positive().optional(),
  beds: z.coerce.number().int().min(0).default(0),
  baths: z.coerce.number().int().min(0).default(0),
  furnishing: z.enum(["FURNISHED", "SEMI_FURNISHED", "UNFURNISHED"]).optional().nullable(),
  description: z.string().trim().optional(),
  amenities: z.array(z.string()).default([]),
  specs: z.record(z.string(), z.union([z.string(), z.number()])).default({}),
  featured: z.boolean().default(false),
  status: z.enum(["ACTIVE", "SOLD", "DRAFT"]).default("ACTIVE"),
  fairTag: z.enum(["FAIR", "ABOVE"]).default("FAIR"),
});
export type PropertyInput = z.infer<typeof propertySchema>;

export const activityCreateSchema = z.object({
  leadId: z.string().uuid(),
  type: z.enum(["NOTE", "CALL", "WHATSAPP", "EMAIL", "VISIT", "STAGE_CHANGE", "SYSTEM"]),
  text: z.string().trim().min(1),
});
export type ActivityCreateInput = z.infer<typeof activityCreateSchema>;

export const emiInputSchema = z.object({
  principal: z.coerce.number().positive(),
  annualRatePercent: z.coerce.number().positive(),
  years: z.coerce.number().positive(),
});
export type EmiInput = z.infer<typeof emiInputSchema>;
