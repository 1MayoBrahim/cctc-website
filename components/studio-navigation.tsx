"use client";

import { usePathname } from "@/lib/i18n/navigation";
import {
  Blocks as BlocksIcon,
  CalendarDays,
  ClipboardList,
  Files,
  Handshake,
  History,
  House,
  Image as ImageIcon,
  LayoutDashboard,
  Newspaper,
} from "lucide-react";
import { useLocale } from "next-intl";

export function StudioNavigation({ admin }: { admin: boolean }) {
  const en = useLocale() === "en";
  const current = usePathname();
  const items = [
    ["", en ? "Overview" : "Vue d’ensemble", LayoutDashboard, false],
    [
      "/suivi",
      en ? "Requests and registrations" : "Demandes et inscriptions",
      ClipboardList,
      false,
    ],
    ["/benevolat", en ? "Volunteer shifts" : "Quarts de bénévolat", CalendarDays, false],
    ["/contenu", en ? "News and events" : "Nouvelles et activités", Newspaper, false],
    ["/services", en ? "Services and pages" : "Services et pages", Files, false],
    ["/pages-avancees", en ? "Advanced pages" : "Pages avancées", BlocksIcon, true],
    ["/accueil", en ? "Homepage" : "Accueil", House, true],
    ["/medias", en ? "Media library" : "Médiathèque", ImageIcon, true],
    ["/partenaires", en ? "Partners" : "Partenaires", Handshake, false],
    ["/journal", en ? "Audit log" : "Journal d’audit", History, true],
  ] as const;
  return (
    <nav
      aria-label="Studio"
      className="bg-ink-950 text-paper-50 [--color-ring:var(--color-saffron-500)]"
    >
      <div className="mx-auto grid max-w-xl grid-cols-2 gap-1 px-5 py-4 text-sm font-medium sm:grid-cols-3 md:px-10 lg:flex lg:flex-wrap">
        {items.map(([part, label, Icon, adminOnly]) => {
          if (adminOnly && !admin) return null;
          const path = `/studio${part}`;
          return (
            <a
              key={part}
              href={en ? `/en${path}` : path}
              aria-current={current === path ? "page" : undefined}
              className="flex items-center gap-2 rounded-md px-2 py-3 hover:underline aria-[current=page]:bg-paper-50 aria-[current=page]:text-ink-950 md:px-3"
            >
              <Icon aria-hidden="true" className="shrink-0" size={16} />
              {label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
