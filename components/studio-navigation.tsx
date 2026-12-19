"use client";

import {
  ArrowUpRight,
  Blocks as BlocksIcon,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Files,
  Handshake,
  History,
  House,
  Image as ImageIcon,
  LayoutDashboard,
  Newspaper,
  Users,
} from "lucide-react";
import { usePathname } from "next/navigation";

import { useRef, useState } from "react";

export function StudioNavigation({ admin, en }: { admin: boolean; en: boolean }) {
  const current = usePathname().replace(/^\/(fr|en)(?=\/)/, "");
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
    ["/conseil", en ? "Board" : "Conseil", Users, false],
    ["/journal", en ? "Audit log" : "Journal d’audit", History, true],
  ] as const;
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const active = items.find(([part]) => current === `/studio${part}`);
  return (
    <nav
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      aria-label="Studio"
      className="bg-ink-950 xl:min-h-screen text-paper-50 [--color-ring:var(--color-saffron-500)]"
    >
      <button
        type="button"
        ref={trigger}
        aria-controls="studio-links"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left text-sm xl:hidden"
      >
        <span className="font-semibold text-saffron-500">Studio</span>
        <span className="border-l border-white/40 pl-3">{active?.[1]}</span>
        <ChevronDown
          aria-hidden="true"
          size={18}
          className={open ? "ml-auto rotate-180" : "ml-auto"}
        />
      </button>
      <div className="xl:sticky xl:top-0 xl:max-h-dvh xl:overflow-y-auto">
        <div className="hidden items-center gap-3 px-6 py-7 xl:flex">
          <span aria-hidden="true" className="h-6 w-1 rounded-full bg-saffron-500" />
          <span className="text-xl font-semibold">CCTC Studio</span>
        </div>
        <div
          id="studio-links"
          className={`gap-1 px-4 pb-5 text-sm font-medium sm:grid-cols-2 md:grid-cols-3 xl:grid xl:grid-cols-1 ${open ? "grid" : "hidden"}`}
        >
          {items.map(([part, label, Icon, adminOnly]) => {
            if (adminOnly && !admin) return null;
            const path = `/studio${part}`;
            return (
              <a
                key={part}
                onClick={() => setOpen(false)}
                href={en ? `/en${path}` : path}
                aria-current={current === path ? "page" : undefined}
                className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-white/10 aria-[current=page]:bg-paper-50 aria-[current=page]:text-ink-950"
              >
                <Icon aria-hidden="true" className="shrink-0" size={18} />
                {label}
              </a>
            );
          })}
          <a
            className="mt-4 flex items-center gap-3 border-t border-white/20 px-3 py-4 text-saffron-500 hover:underline sm:col-span-full"
            href={en ? "/en" : "/"}
          >
            <ArrowUpRight aria-hidden="true" size={18} />
            {en ? "View website" : "Voir le site"}
          </a>
        </div>
      </div>
    </nav>
  );
}
