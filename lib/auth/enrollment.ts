import { z } from "zod";
import { credentials } from "./credentials";
const email = credentials.shape.email;
const password = z.string().min(12).max(1024);
const token = z
  .string()
  .trim()
  .regex(/^\d{6,10}$/);
export const registration = z.object({ email, password });
export const verification = z.object({ email, token });
export const recovery = verification.extend({ password });
export const application = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .refine((value) => ![...value].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127)),
  consent: z.literal("on"),
});
