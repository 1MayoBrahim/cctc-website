import { z } from "zod";
const name = z
  .string()
  .trim()
  .min(1)
  .max(160)
  .refine(
    (value) => ![...value].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127),
  );
export const website = z
  .string()
  .trim()
  .max(2048)
  .url()
  .refine((value) => {
    if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:[/?#]|$)/i.test(value) || /[\s\\]/.test(value))
      return false;
    return URL.canParse(value);
  });
export const partnerInput = z.object({
  name,
  name_en: z.union([name, z.literal("")]).transform((value) => value || null),
  url: z.union([website, z.literal("")]).transform((value) => value || null),
  kind: z.enum(["partner", "sponsor"]),
  order_index: z
    .string()
    .regex(/^-?\d{1,10}$/)
    .transform(Number)
    .pipe(z.number().int().min(-2147483648).max(2147483647)),
  status: z.enum(["draft", "published", "archived"]),
});
export const partnerLabels = (en: boolean) =>
  en
    ? {
        title: "Partners and sponsors",
        partner: "Partners",
        sponsor: "Sponsors",
        draft: "Draft",
        published: "Published",
        archived: "Archived",
      }
    : {
        title: "Partenaires et commanditaires",
        partner: "Partenaires",
        sponsor: "Commanditaires",
        draft: "Brouillon",
        published: "Publié",
        archived: "Archivé",
      };
