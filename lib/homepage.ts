import { z } from "zod";
const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => value ?? "");
export const homepage = z
  .object({
    title: text(140),
    lead: text(500),
    announcement: text(220),
    image_id: z
      .string()
      .uuid()
      .or(z.literal(""))
      .nullish()
      .transform((id) => id ?? ""),
    featured_title: text(120),
    featured_path: text(300).refine(
      (value) =>
        !value ||
        (/^\/(?!\/)/.test(value) &&
          !/[\\\s\p{Cc}]/u.test(value) &&
          !value.includes("//") &&
          URL.canParse(value, "https://site.test")),
    ),
  })
  .refine((row) => Boolean(row.featured_title) === Boolean(row.featured_path));
export type HomeValues = z.infer<typeof homepage>;
export function homeRecord(values: HomeValues) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value || null]));
}
