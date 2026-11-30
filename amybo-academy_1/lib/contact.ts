import { z } from "zod";

export const contactCategories = ["general", "tutorial", "technical", "collaboration", "sponsorship", "feedback"] as const;
export type ContactCategory = (typeof contactCategories)[number];

/** Error codes map to translated messages in the dictionaries (contact.validation.*). */
export const contactSchema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(100, "nameTooLong"),
  email: z.string().trim().min(1, "emailRequired").max(200, "emailInvalid").email("emailInvalid"),
  category: z.enum(contactCategories, { message: "categoryRequired" }),
  subject: z.string().trim().min(1, "subjectRequired").max(150, "subjectTooLong"),
  message: z.string().trim().min(1, "messageRequired").min(10, "messageTooShort").max(5000, "messageTooLong"),
  locale: z.enum(["en", "am"]).default("en"),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = "name" | "email" | "category" | "subject" | "message";

export type ContactResult =
  | { ok: true }
  | { ok: false; code: "invalid"; fields: Partial<Record<ContactField, string>> }
  | { ok: false; code: "spam" | "rateLimited" | "notConfigured" | "error" };

export function fieldErrors(error: z.ZodError): Partial<Record<ContactField, string>> {
  const out: Partial<Record<ContactField, string>> = {};
  for (const issue of error.issues) {
    const f = issue.path[0] as ContactField;
    if (f && !out[f]) out[f] = issue.message;
  }
  return out;
}
