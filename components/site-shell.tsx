import { Globe, Mail, Menu, Phone, X } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { getImageProps } from "next/image";
import { SiteHeader } from "./site-header";
export async function Header() {
  const english = (await getLocale()) === "en";
  const t = await getTranslations();
  const links = [
    ["/qui-sommes-nous", t("nav.about")],
    ["/services", t("nav.services")],
    ["/evenements", t("nav.events")],
    ["/blog", english ? "News" : "Actualit\u00e9s"],
    ["/contact", t("nav.contact")],
    ["/compte", t("nav.account")],
    ["/devenir-membre", t("nav.member")],
  ] as const;
  const { props: logo } = getImageProps({
    src: "/brand/cctc.png",
    width: 56,
    height: 56,
    alt: "",
    loading: "eager",
  });
  return (
    <SiteHeader
      languageIcon={<Globe size={16} aria-hidden="true" />}
      menuIcons={
        <>
          <Menu aria-hidden="true" className="group-open:hidden" />
          <X aria-hidden="true" className="hidden group-open:block" />
        </>
      }
      english={english}
      links={links}
    >
      <a href={english ? "/en" : "/"} className="flex items-center gap-2 text-ink-950 md:gap-3">
        <img {...logo} alt="" className="size-11 sm:size-14" />
        <span className="font-display text-2xl font-semibold tracking-tight sm:hidden">CCTC</span>
        <span className="sr-only max-w-44 text-sm font-semibold leading-tight sm:not-sr-only">
          {t("meta.siteName")}
        </span>
      </a>
    </SiteHeader>
  );
}
export async function Footer() {
  const t = await getTranslations();
  const locale = await getLocale();
  const en = locale === "en";
  const prefix = en ? "/en" : "";
  const email = t.raw("footer.email") as string;
  return (
    <footer
      id="contact"
      className="bg-ink-950 text-paper-50 [--color-ring:var(--color-saffron-500)]"
    >
      <div aria-hidden="true" className="flex h-1">
        <span className="flex-1 bg-ink-700" />
        <span className="flex-1 bg-saffron-500" />
        <span className="flex-1 bg-ember-600" />
      </div>
      <div className="mx-auto max-w-xl px-5 py-16 md:px-10 md:py-24">
        <div className="grid gap-14 md:grid-cols-[1.35fr_1fr] md:gap-20">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-saffron-500 before:h-0.5 before:w-8 before:shrink-0 before:bg-saffron-500">
              {en ? "The Centre" : "Le Centre"}
            </p>
            <h2 className="mt-5 max-w-[22ch] text-balance font-display text-4xl text-paper-50 hyphens-none [overflow-wrap:normal] sm:text-5xl">
              {t("meta.siteName")}
            </h2>
            <p className="mt-6 max-w-[52ch] text-lg text-paper-200">
              {t("meta.defaultDescription")}
            </p>
            <div className="mt-8 inline-flex items-center gap-3 rounded-full bg-ink-700/40 px-3 py-1.5 ring-1 ring-fog-500/30">
              <img
                src="/brand/flag-chad.webp"
                width={22}
                height={15}
                alt={en ? "Chad" : "Tchad"}
                loading="lazy"
                decoding="async"
                className="rounded-xs"
              />
              <span className="text-xs font-medium tracking-wide text-paper-100">
                {en ? "Chadian community of Canada" : "Communauté tchadienne du Canada"}
              </span>
            </div>
          </div>
          <address className="flex flex-col gap-4 not-italic">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-saffron-500 before:h-0.5 before:w-8 before:shrink-0 before:bg-saffron-500">
              {t("directory.contact")}
            </p>
            <a href={`mailto:${email}`} className="group inline-flex items-center gap-3 text-lg">
              <Mail size={18} className="shrink-0 text-saffron-500" aria-hidden="true" />
              <span className="underline-offset-4 group-hover:text-saffron-500 group-hover:underline">
                {email}
              </span>
            </a>
            <a href="tel:+15145725566" className="group inline-flex items-center gap-3 text-lg">
              <Phone size={18} className="shrink-0 text-saffron-500" aria-hidden="true" />
              <span className="underline-offset-4 group-hover:text-saffron-500 group-hover:underline">
                {t("footer.phone")}
              </span>
            </a>
            <p className="mt-1 text-sm text-paper-200">{t("footer.address")}</p>
          </address>
        </div>
        <nav
          aria-label={en ? "Footer" : "Pied de page"}
          className="mt-14 grid gap-x-8 gap-y-3 border-t border-fog-500/60 pt-8 text-sm sm:grid-cols-2 lg:grid-cols-3"
        >
          {[
            ["/contact", t("nav.contact")],
            ["/faq", "FAQ"],
            ["/pages", en ? "Resources" : "Ressources"],
            ["/confidentialite", t("footer.privacy")],
            ["/faire-un-don", t("nav.donate")],
            ["/devenir-benevole", t("nav.volunteer")],
            ["/infolettre", en ? "Newsletter" : "Infolettre"],
            ["/blog", en ? "News" : "Actualit\u00e9s"],
            ["/evenements", t("nav.events")],
          ].map(([path, label]) => (
            <a
              key={path}
              href={prefix + path}
              className="min-h-10 py-1 underline-offset-4 hover:text-saffron-500 hover:underline"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-fog-500/30 pt-6 text-xs text-paper-200">
          <span>
            © {new Date().getFullYear()} {t("meta.siteShortName")} ·{" "}
            {en ? "Registered charity" : "Organisme de bienfaisance"} 708321021RR0001
          </span>
          <a
            href={prefix + "/confidentialite"}
            className="underline underline-offset-4 hover:text-saffron-500"
          >
            {t("footer.privacy")}
          </a>
        </div>
      </div>
    </footer>
  );
}
