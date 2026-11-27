import { z } from "zod";

export const TIMING_OPTIONS = [
  { value: "within_3_months", label: "Within the next 3 months" },
  { value: "3_to_6_months", label: "3–6 months from now" },
  { value: "6_to_12_months", label: "6–12 months from now" },
  { value: "not_sure", label: "Still figuring it out" },
] as const;

export const STAY_LENGTH_OPTIONS = [
  { value: "1_month", label: "1 month" },
  { value: "2_3_months", label: "2–3 months" },
  { value: "4_6_months", label: "4–6 months" },
  { value: "longer", label: "Longer" },
] as const;

export const BUDGET_OPTIONS = [
  { value: "under_25k", label: "Under 25,000" },
  { value: "25k_45k", label: "25,000–45,000" },
  { value: "45k_70k", label: "45,000–70,000" },
  { value: "70k_plus", label: "70,000+" },
] as const;

export const NEIGHBORHOOD_OPTIONS = [
  "Centro",
  "Guadalupe",
  "San Antonio",
  "Los Frailes",
  "Atascadero",
  "Not sure yet — show me options",
] as const;

export const waitlistSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email"),
  timing: z.enum([
    "within_3_months",
    "3_to_6_months",
    "6_to_12_months",
    "not_sure",
  ]),
  stay_length: z.enum(["1_month", "2_3_months", "4_6_months", "longer"]),
  budget_mxn: z.enum(["under_25k", "25k_45k", "45k_70k", "70k_plus"]),
  neighborhoods: z.array(z.string()).max(6).optional().default([]),
  notes: z.string().max(500).optional().default(""),

  // Attribution — set by the page, not the user
  source: z.string().max(100).optional(),
  referrer: z.string().max(500).optional(),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;
