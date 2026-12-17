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
  const prefix = (await getLocale()) === "en" ? "/en" : "";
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
            ["/faq", "FAQ"],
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
