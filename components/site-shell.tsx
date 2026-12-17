"use client";

import { usePathname } from "@/lib/i18n/navigation";
import { Globe, Mail, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

export function Header() {
  const locale = useLocale();
  const t = useTranslations();
  const pathname = usePathname();
  const english = locale === "en";
  const prefix = english ? "/en" : "";
  const alternate = english ? "fr" : "en";

  return (
    <header className="border-b border-paper-200">
      <div className="mx-auto flex max-w-xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-4 md:px-10 md:py-6">
        <a href={prefix || "/"} className="flex items-center gap-4 text-ink-950">
          <span className="font-display text-4xl font-bold tracking-tight">CCTC</span>
          <span className="sr-only max-w-48 border-l border-fog-500 text-sm leading-tight sm:not-sr-only sm:pl-4">
            {t("meta.siteName")}
          </span>
        </a>
        <nav className="order-last flex w-full flex-wrap justify-between gap-x-3 text-sm font-medium lg:order-none lg:ml-auto lg:w-auto lg:gap-9 lg:pr-6">
          <a
            href={`${prefix}/services`}
            aria-current={pathname === "/services" ? "page" : undefined}
            className="py-2 underline-offset-8 hover:underline aria-[current=page]:underline"
          >
            {t("nav.services")}
          </a>
          <a href="#contact" className="py-2 underline-offset-8 hover:underline">
            {t("nav.contact")}
          </a>
          <a
            href={`${prefix}/compte`}
            aria-current={pathname === "/compte" ? "page" : undefined}
            className="py-2 underline-offset-8 hover:underline aria-[current=page]:underline"
          >
            {t("nav.account")}
          </a>
        </nav>
        <a
          href={(english ? "" : "/en") + (pathname === "/" && !english ? "" : pathname)}
          lang={alternate}
          hrefLang={alternate}
          className="flex items-center gap-2 rounded-full border border-fog-500 px-4 py-2 text-sm hover:bg-paper-50"
        >
          <Globe size={16} aria-hidden="true" />
          {english ? "Français" : "English"}
        </a>
      </div>
    </header>
  );
}

export function Footer() {
  const t = useTranslations();
  const email = t.raw("footer.email") as string;
  return (
    <footer
      id="contact"
      className="bg-ink-950 text-paper-50 [--color-ring:var(--color-saffron-500)]"
    >
      <div className="mx-auto grid max-w-xl gap-8 px-5 py-14 md:grid-cols-2 md:px-10 md:py-20">
        <div>
          <h2 className="text-4xl">{t("directory.contact")}</h2>
          <p className="mt-4 max-w-md text-paper-200">{t("directory.privacy")}</p>
        </div>
        <address className="flex flex-col items-start gap-3 not-italic">
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-3 text-xl underline-offset-4 hover:underline"
          >
            <Mail size={20} className="text-saffron-500" aria-hidden="true" />
            {email}
          </a>
          <a
            href="tel:+15145725566"
            className="flex items-center gap-3 text-xl underline-offset-4 hover:underline"
          >
            <Phone size={20} className="text-saffron-500" aria-hidden="true" />
            {t("footer.phone")}
          </a>
          <p className="mt-2 text-sm">{t("footer.address")}</p>
        </address>
      </div>
    </footer>
  );
}
