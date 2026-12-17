import { z } from "zod";
import { status } from "./cms";
export const slug = z
  .string()
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const pageBlocks = z
  .array(z.object({ type: z.literal("prose"), text: z.string() }).strict())
  .length(1);
const title = z.string().trim().min(1).max(180);
const text = z.string().trim().min(1).max(20000);
export const catalogInput = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("pages"),
    slug,
    status,
    locale: z.enum(["fr", "en"]),
    title,
    body: text,
  }),
  z.object({
    kind: z.literal("services"),
    slug,
    status,
    title_fr: title,
    title_en: title,
    body_fr: text,
    body_en: text,
  }),
]);
export function catalogFields(input: z.infer<typeof catalogInput>) {
  const common = {
    status: input.status,
    published_at: input.status === "published" ? new Date().toISOString() : null,
  };
  return input.kind === "pages"
    ? { ...common, title: input.title, blocks: [{ type: "prose", text: input.body }] }
    : {
        ...common,
        title_fr: input.title_fr,
        title_en: input.title_en,
        body_fr: input.body_fr,
        body_en: input.body_en,
      };
}
