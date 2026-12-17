import type { ReactNode } from "react";
export function AccountPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-[36rem] px-5 py-14 md:py-24">
      <div className="rounded-2xl border border-paper-200 bg-paper-50 p-6 sm:p-10">
        <h1 className="mb-7 text-4xl text-ink-950">{title}</h1>
        {children}
      </div>
    </article>
  );
}
export function Submit({ children }: { children: ReactNode }) {
  return (
    <button
      type="submit"
      className="cursor-pointer rounded-full bg-ember-700 px-6 py-3 font-medium text-paper-50 hover:bg-ink-950"
    >
      {children}
    </button>
  );
}
