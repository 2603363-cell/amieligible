import { z } from "zod";

export const ORGANIZATION_TYPES = [
  "University or college",
  "Scholarship provider or foundation",
  "Employer",
  "Government body",
  "Other",
] as const;

export const PARTNER_OPPORTUNITY_TYPES = [
  "Scholarships",
  "Admissions",
  "Internships",
  "Jobs",
  "More than one",
] as const;

export const partnerSchema = z.object({
  organization: z.string().trim().min(2, "Enter your organisation's name").max(200),
  contactName: z.string().trim().min(2, "Enter your name").max(120),
  email: z.string().trim().email("Enter a valid email address").max(254),
  organizationType: z.string().trim().max(80),
  opportunityType: z.string().trim().max(80),
  website: z
    .string()
    .trim()
    .max(300)
    .refine(
      (v) => v === "" || /^https:\/\/[^\s]+\.[^\s]+$/i.test(v),
      "Use a full link starting with https://",
    ),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little about the opportunity (at least 10 characters)")
    .max(3000),
  trap: z.string().max(200),
});

export type PartnerInput = z.infer<typeof partnerSchema>;
