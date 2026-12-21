import type { ReactNode } from "react";

export function ActionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="group inline-flex items-center gap-3 rounded-full bg-ember-700 px-7 py-4 font-medium text-paper-50 shadow-[0_18px_30px_-16px_rgba(201,68,54,0.55)] transition duration-300 ease-[var(--ease-brand)] hover:bg-ink-950 hover:shadow-[0_22px_38px_-18px_rgba(11,24,48,0.55)] motion-safe:hover:-translate-y-0.5 motion-safe:[&>svg]:transition-transform motion-safe:group-hover:[&>svg]:translate-x-0.5"
    >
      {children}
    </a>
  );
}
