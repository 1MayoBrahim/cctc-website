import { z } from "zod";
export const profileInput = z.object({
  full_name: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[^\p{Cc}]+$/u),
  phone: z
    .string()
    .trim()
    .max(32)
    .refine(
      (value) =>
        !value || (/^\+?[0-9(). -]+$/.test(value) && /^\d{7,15}$/.test(value.replace(/\D/g, ""))),
    )
    .transform((value) => value || null),
  locale: z.enum(["fr", "en"]),
});
export type ProfileEditResult = "invalid" | "conflict" | "failed" | null;
