"use client";
import Image from "next/image";

import { usePathname } from "@/lib/i18n/navigation";
import { Globe, Mail, Menu, Phone, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

function LanguageLink({ english, href }: { english: boolean; href: string }) {
  const alternate = english ? "fr" : "en";
  return (
    <a
      href={href}
      lang={alternate}
      hrefLang={alternate}
      className="ml-auto flex min-h-11 items-center gap-2 rounded-full border border-fog-500 px-3 py-2 xl:ml-0 text-sm hover:bg-paper-50"
    >
      <Globe size={16} aria-hidden="true" />
      {english ? "Français" : "English"}
    </a>
  );
}

function BookingLanguageLink({
  english,
  href,
  login,
}: { english: boolean; href: string; login: boolean }) {
  const query = useSearchParams();
  const target = query.get("returnTo");
  const slug = query.get("slug");
  const preserved = new URLSearchParams();
  if (login && (target === "service" || target === "event")) preserved.set("returnTo", target);
  if ((!login || preserved.has("returnTo")) && slug && /^[\p{L}\p{N}_-]{1,200}$/u.test(slug))
    preserved.set("slug", slug);
  return <LanguageLink english={english} href={preserved.size ? `${href}?${preserved}` : href} />;
}

export function Header() {
  const locale = useLocale();
  const t = useTranslations();
  const pathname = usePathname();
  const english = locale === "en";
  const prefix = english ? "/en" : "";
  const alternatePath = pathname.startsWith("/blog/")
    ? "/blog"
    : pathname.startsWith("/pages/")
      ? "/pages"
      : pathname;
  const alternateHref = english
    ? alternatePath
    : alternatePath === "/"
      ? "/en"
      : `/en${alternatePath}`;
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (
        menu.current?.open &&
        event.target instanceof Node &&
        !menu.current.contains(event.target)
      )
        menu.current.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  const links = [
    ["/qui-sommes-nous", t("nav.about")],
    ["/services", t("nav.services")],
    ["/evenements", t("nav.events")],
    ["/blog", english ? "News" : "Actualit\u00e9s"],
    ["/contact", t("nav.contact")],
    ["/compte", t("nav.account")],
    ["/devenir-membre", t("nav.member")],
  ] as const;
  const navigation = (
    <nav
      aria-label={english ? "Main" : "Principale"}
      className="flex flex-col gap-1 text-sm font-medium xl:flex-row xl:items-center xl:gap-5"
    >
      {links.map(([path, label]) => (
        <a
          key={path}
          href={path.startsWith("#") ? path : prefix + path}
          aria-current={pathname === path ? "page" : undefined}
          onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
          className={
            path === "/devenir-membre"
              ? "rounded-full bg-ink-950 px-4 py-3 text-center text-paper-50 hover:bg-ember-700 aria-[current=page]:underline"
              : "py-3 underline-offset-8 hover:underline aria-[current=page]:underline"
          }
        >
          {label}
        </a>
      ))}
    </nav>
  );

  return (
    <header className="relative border-b border-paper-200">
      <div className="mx-auto flex max-w-xl flex-wrap items-center justify-between gap-x-2 gap-y-2 sm:gap-x-5 px-5 py-3 md:px-10 md:py-4">
        <a href={prefix || "/"} className="flex items-center gap-2 text-ink-950 md:gap-3">
          <Image
            width={56}
            height={56}
            priority
            alt=""
            className="size-11 sm:size-14"
            src="/brand/cctc.png"
          />
          <span className="font-display text-2xl font-semibold tracking-tight sm:hidden">CCTC</span>
          <span className="sr-only max-w-44 text-sm font-semibold leading-tight sm:not-sr-only">
            {t("meta.siteName")}
          </span>
        </a>
        <div className="ml-auto hidden xl:block">{navigation}</div>
        {["/connexion", "/inscription-evenement", "/demande-service"].includes(pathname) ? (
          <BookingLanguageLink
            english={english}
            href={alternateHref}
            login={pathname === "/connexion"}
          />
        ) : (
          <LanguageLink english={english} href={alternateHref} />
        )}
        <details
          ref={menu}
          className="group xl:hidden"
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
              event.currentTarget.open = false;
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && event.currentTarget.open) {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full bg-ink-950 text-paper-50 [&::-webkit-details-marker]:hidden">
            <span className="sr-only">Menu</span>
            <Menu aria-hidden="true" className="group-open:hidden" />
            <X aria-hidden="true" className="hidden group-open:block" />
          </summary>
          <div className="absolute inset-x-0 top-full z-20 max-h-[75dvh] overflow-y-auto border-y border-paper-200 bg-paper-50 px-5 py-4 shadow-lg md:px-10">
            {navigation}
          </div>
        </details>
      </div>
    </header>
  );
}

export function Footer() {
  const t = useTranslations();
  const prefix = useLocale() === "en" ? "/en" : "";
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
        <nav
          aria-label={prefix ? "Footer" : "Pied de page"}
          className="flex flex-wrap gap-x-8 gap-y-4 border-t border-fog-500 pt-6 underline underline-offset-4 md:col-span-2"
        >
          {[
            ["/contact", t("nav.contact")],
            ["/pages", prefix ? "Resources" : "Ressources"],
            ["/confidentialite", t("footer.privacy")],
            ["/faire-un-don", t("nav.donate")],
            ["/devenir-benevole", t("nav.volunteer")],
            ["/infolettre", prefix ? "Newsletter" : "Infolettre"],
            ["/blog", prefix ? "News" : "Actualit\u00e9s"],
            ["/evenements", t("nav.events")],
          ].map(([path, label]) => (
            <a key={path} href={prefix + path}>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
