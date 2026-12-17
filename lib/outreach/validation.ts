import { z } from "zod";
const email = z.string().trim().toLowerCase().email().max(254);
const consent = z.literal("on");
export const contact = z.object({
  kind: z.enum(["contact", "assistance"]),
  full_name: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .refine((name) => !/[\r\n]/.test(name)),
  email,
  message: z.string().trim().min(1).max(4000),
  consent,
});
export const subscription = z.object({ email, consent });
export const change = z.object({
  action: z.enum(["confirm", "unsubscribe"]),
  code: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-f0-9]{32}$/),
});
export type Result =
  | "ready"
  | "invalid"
  | "failed"
  | "limit"
  | "sent"
  | "requested"
  | "confirmed"
  | "removed";
