import { z } from "zod";

export const collection = z.enum(["posts", "events"]);
export const status = z.enum(["draft", "published", "archived"]);
export const version = z.object({
  id: z.string().uuid(),
  updated_at: z.string().datetime({ offset: true }),
});
export type Collection = z.infer<typeof collection>;

const toronto = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Toronto",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function wallClock(instant: string) {
  return toronto.format(new Date(instant)).replace(" ", "T");
}

// Match the local time against both Eastern offsets. Skip missing or repeated hours.
export function toInstant(local: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local)) return null;
  const matches = ["-04:00", "-05:00"]
    .map((offset) => new Date(local + offset))
    .filter((d) => Number.isFinite(d.getTime()) && wallClock(d.toISOString()) === local);
  return matches.length === 1 && matches[0] ? matches[0].toISOString() : null;
}

const time = z.string().transform(toInstant).pipe(z.string().datetime());
const title = z.string().trim().min(1).max(180);
const optional = (limit: number) =>
  z
    .string()
    .trim()
    .max(limit)
    .transform((value) => value || null);
const reference = z.union([z.string().uuid(), z.literal("").transform(() => null)]).optional();
const shared = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(140)
    .regex(/^[\p{L}\p{N}_-]+$/u),
  status,
});
export const submission = z
  .discriminatedUnion("kind", [
    shared.extend({
      kind: z.literal("posts"),
      locale: z.enum(["fr", "en"]),
      title,
      excerpt: optional(500),
      body_mdx: optional(60000),
      category_id: reference,
      featured_image_id: reference,
    }),
    shared.extend({
      kind: z.literal("events"),
      title_fr: title,
      title_en: optional(180),
      description_fr: optional(12000),
      description_en: optional(12000),
      capacity: z
        .union([
          z.literal("").transform(() => null),
          z.coerce.number().int().positive().max(2147483647),
        ])
        .optional(),
      starts_at: time,
      ends_at: time,
      location: optional(300),
    }),
  ])
  .superRefine((v, ctx) => {
    if (v.kind === "events" && v.ends_at <= v.starts_at)
      ctx.addIssue({ code: "custom", path: ["ends_at"], message: "chronology" });
    if (v.kind === "posts" && v.status === "published" && !v.body_mdx)
      ctx.addIssue({ code: "custom", path: ["body_mdx"], message: "body" });
  });

export type SaveError = "invalid" | "time" | "body" | "duplicate" | "conflict" | "failed";
