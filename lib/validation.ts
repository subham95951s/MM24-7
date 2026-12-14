import { z } from "zod";

export const checkoutSchema = z.object({
  tier: z.enum(["triage", "sprint", "rescue"]),
  currency: z.enum(["INR", "USD"]).default("INR"),
  name: z.string().trim().min(2, "Tell me your name").max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("That email won't reach you")),
  repoUrl: z
    .string()
    .trim()
    .min(1, "A repo or staging link is required")
    .max(500)
    .refine(
      (v) => /^https?:\/\//i.test(v) || v.includes("@"),
      "Paste a full https:// repo or staging URL",
    ),
  symptom: z
    .string()
    .trim()
    .min(20, "Describe the symptom in at least a sentence")
    .max(2000),
  consent: z.literal(true, { message: "Consent is required to proceed" }),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const confirmSchema = z.object({
  orderId: z.string().trim().min(4),
  utr: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{8,24}$/, "That doesn't look like a UTR / reference"),
});

export type ConfirmInput = z.infer<typeof confirmSchema>;

/** Flatten a ZodError into { field: message } for the form UI. */
export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
