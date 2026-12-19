import { z } from "zod";

const noControl = (value: string) =>
  ![...value].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127);

const shortText = z.string().trim().min(1).max(160).refine(noControl);
const bioText = z.string().trim().min(1).max(2000).refine(noControl);
const pronounsText = z.string().trim().max(60).refine(noControl);

const emailText = z
  .string()
  .trim()
  .max(320)
  .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
  .refine(noControl);

export const boardInput = z.object({
  full_name: shortText,
  pronouns: z.union([pronounsText, z.literal("")]).transform((v) => v || null),
  role_fr: shortText,
  role_en: shortText,
  bio_fr: bioText,
  bio_en: bioText,
  email: z.union([emailText, z.literal("")]).transform((v) => v || null),
  photo_id: z.union([z.string().uuid(), z.literal("")]).transform((v) => v || null),
  order_index: z
    .string()
    .regex(/^-?\d{1,10}$/)
    .transform(Number)
    .pipe(z.number().int().min(-2147483648).max(2147483647)),
  status: z.enum(["draft", "published", "archived"]),
});

export type BoardInput = z.infer<typeof boardInput>;

export const boardLabels = (en: boolean) =>
  en
    ? {
        title: "Board of directors",
        heading: "Our board",
        intro:
          "Meet the elected volunteers who steward the CCTC’s mission. They serve without compensation and answer to the membership at the annual general meeting.",
        empty: "The current roster is being updated. Write to the board for the latest list.",
        draft: "Draft",
        published: "Published",
        archived: "Archived",
        photoAlt: (name: string) => `Portrait of ${name}`,
        pronouns: "Pronouns",
      }
    : {
        title: "Conseil d’administration",
        heading: "Notre conseil",
        intro:
          "Faites connaissance avec les bénévoles élus qui veillent à la mission du CCTC. Ils siègent sans rémunération et rendent compte aux membres lors de l’assemblée générale annuelle.",
        empty:
          "Le conseil est en cours de mise à jour. Écrivez au conseil pour obtenir la liste à jour.",
        draft: "Brouillon",
        published: "Publié",
        archived: "Archivé",
        photoAlt: (name: string) => `Portrait de ${name}`,
        pronouns: "Pronoms",
      };
