"use client";
import { useFormStatus } from "react-dom";

export function StudioDecision({ label, value }: { label: string; value: string }) {
  const { pending, data } = useFormStatus();
  const active = pending && data?.get("decision") === value;
  return (
    <button
      type="submit"
      name="decision"
      value={value}
      disabled={pending}
      aria-busy={active}
      className={
        value === "reject"
          ? "rounded-full px-4 py-3 text-ember-700 underline underline-offset-4 hover:bg-paper-200 disabled:cursor-wait"
          : "rounded-full bg-ink-950 px-5 py-3 text-paper-50 hover:bg-ember-700 disabled:cursor-wait"
      }
    >
      {label}
      {active && "…"}
    </button>
  );
}
