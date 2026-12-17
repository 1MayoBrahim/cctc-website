import { z } from "zod";
import { status } from "./cms";

export const slug = z
  .string()
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const blockText = (max: number) => z.string().trim().min(1).max(max);
const href = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (value) => {
      if (/[\\\s]/.test(value)) return false;
      if (value.startsWith("/")) return !value.startsWith("//");
      if (!/^https?:\/\/[^/]/i.test(value) || !URL.canParse(value)) return false;
      const url = new URL(value);
      return !url.username && !url.password;
    },
    { message: "Use a local path or a valid HTTP(S) URL." },
  );

export const block = z.discriminatedUnion("type", [
  z.object({ type: z.literal("prose"), text: blockText(20000) }).strict(),
  z
    .object({
      type: z.literal("heading"),
      level: z.union([z.literal(2), z.literal(3)]),
      text: blockText(200),
    })
    .strict(),
  z
    .object({
      type: z.literal("callout"),
      tone: z.enum(["info", "success", "warning"]),
      title: blockText(200),
      body: blockText(2000),
    })
    .strict(),
  z
    .object({
      type: z.literal("linkGrid"),
      items: z
        .array(
          z
            .object({
              title: blockText(200),
              description: z.string().trim().max(500).optional(),
              href,
            })
            .strict(),
        )
        .min(1)
        .max(12),
    })
    .strict(),
  z
    .object({
      type: z.literal("media"),
      src: href.refine((value) =>
        /^\/(?:[\w-]+\/)*[\w-]+\.(?:avif|webp|png|jpe?g|gif)$/i.test(value),
      ),
      alt: blockText(300),
      caption: z.string().trim().max(300).optional(),
    })
    .strict(),
]);

export type Block = z.infer<typeof block>;

export const pageBlocks = z.array(block).min(1).max(40);

// Guard used by the simple Studio editor: only pages that already contain
// exactly one prose block are safe to overwrite from the single-textarea form.
// Richer pages must be edited through the advanced page editor.
export const simplePageBlocks = z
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
