import type { ReactNode } from "react";

export function ActionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-3 rounded-full bg-ember-700 px-6 py-4 font-medium text-paper-50 transition-colors hover:bg-ink-950"
    >
      {children}
    </a>
  );
}
