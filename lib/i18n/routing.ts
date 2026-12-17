import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  localePrefix: {
    mode: "as-needed",
    prefixes: { fr: "/", en: "/en" },
  },
  localeDetection: true,
});

export type Locale = (typeof routing.locales)[number];
