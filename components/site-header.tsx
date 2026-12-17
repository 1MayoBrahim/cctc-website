"use client";
import type { ReactNode } from "react";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

function LanguageLink({
  english,
  href,
  icon,
}: { icon: ReactNode; english: boolean; href: string }) {
  const alternate = english ? "fr" : "en";
  return (
    <a
      href={href}
      lang={alternate}
      hrefLang={alternate}
      className="ml-auto flex min-h-11 items-center gap-2 rounded-full border border-fog-500 px-3 py-2 xl:ml-0 text-sm hover:bg-paper-50"
    >
      {icon}
      {english ? "Français" : "English"}
    </a>
  );
}

function BookingLanguageLink({
  english,
  href,
  login,
  icon,
}: { english: boolean; href: string; login: boolean; icon: ReactNode }) {
  const query = useSearchParams();
  const target = query.get("returnTo");
  const slug = query.get("slug");
  const preserved = new URLSearchParams();
  if (login && (target === "service" || target === "event")) preserved.set("returnTo", target);
  if ((!login || preserved.has("returnTo")) && slug && /^[\p{L}\p{N}_-]{1,200}$/u.test(slug))
    preserved.set("slug", slug);
  return (
    <LanguageLink
      icon={icon}
      english={english}
      href={preserved.size ? `${href}?${preserved}` : href}
    />
  );
}

export function SiteHeader({
  english,
  children,
  languageIcon,
  menuIcons,
  links,
}: {
  english: boolean;
  children: ReactNode;
  languageIcon: ReactNode;
  menuIcons: ReactNode;
  links: ReadonlyArray<readonly [string, string]>;
}) {
  const pathname = usePathname().replace(/^\/(en|fr)(?=\/|$)/, "") || "/";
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
        {children}
        <div className="ml-auto hidden xl:block">{navigation}</div>
        {["/connexion", "/inscription-evenement", "/demande-service"].includes(pathname) ? (
          <BookingLanguageLink
            icon={languageIcon}
            english={english}
            href={alternateHref}
            login={pathname === "/connexion"}
          />
        ) : (
          <LanguageLink icon={languageIcon} english={english} href={alternateHref} />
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
            {menuIcons}
          </summary>
          <div className="absolute inset-x-0 top-full z-20 max-h-[75dvh] overflow-y-auto border-y border-paper-200 bg-paper-50 px-5 py-4 shadow-lg md:px-10">
            {navigation}
          </div>
        </details>
      </div>
    </header>
  );
}
