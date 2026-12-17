"use client";
import { useActionState } from "react";
import { type Kind, book } from "./actions";

export function BookingForm({
  kind,
  english,
  choices,
  selected,
}: {
  kind: Kind;
  english: boolean;
  choices: { slug: string; label: string; lang: string }[];
  selected: string;
}) {
  const [state, action, pending] = useActionState(book.bind(null, kind), "ready");
  const event = kind === "event";
  const copy = english
    ? {
        label: event ? "Event" : "Service",
        consent: event
          ? "I agree that CCTC may use my account details to register me and contact me about this event."
          : "I agree that CCTC may record my choice of service and contact me at my account email about this request.",
        send: event ? "Confirm registration" : "Request an email reply",
        done: event
          ? "Your registration is confirmed."
          : "Your request is on file. CCTC can reply by email.",
        invalid: "Choose an option and check the consent box.",
        verify: "Sign in with a verified email address.",
        full: "This event is full.",
        closed: "This option is no longer available.",
        failed: "Unable to submit. Please try again later.",
        busy: "Sending…",
      }
    : {
        label: event ? "Événement" : "Service",
        consent: event
          ? "J’accepte que le CCTC utilise les renseignements de mon compte pour m’inscrire et me contacter au sujet de cet événement."
          : "J’accepte que le CCTC enregistre mon choix de service et me contacte à l’adresse courriel de mon compte au sujet de cette demande.",
        send: event ? "Confirmer mon inscription" : "Demander une réponse par courriel",
        done: event
          ? "Votre inscription est confirmée."
          : "Votre demande est enregistrée. Le CCTC pourra vous répondre par courriel.",
        invalid: "Choisissez une option et cochez la case de consentement.",
        verify: "Connectez-vous avec une adresse courriel vérifiée.",
        full: "Cet événement est complet.",
        closed: "Cette option n’est plus disponible.",
        failed: "Envoi impossible. Veuillez réessayer plus tard.",
        busy: "Envoi en cours…",
      };
  if (state === "done") return <output className="block">{copy.done}</output>;
  return (
    <form action={action} className="space-y-6">
      {state !== "ready" && <p role="alert">{copy[state]}</p>}
      <label className="block">
        {copy.label}
        <select
          disabled={pending}
          required
          name="slug"
          className="mt-2 block w-full rounded-lg border p-3"
          defaultValue={selected}
        >
          <option value="" disabled>
            —
          </option>
          {choices.map((item) => (
            <option key={item.slug} value={item.slug} lang={item.lang}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex gap-3">
        <input
          disabled={pending}
          type="checkbox"
          name="consent"
          required
          className="mt-1 size-5 shrink-0"
        />
        {copy.consent}
      </label>
      <button
        disabled={pending}
        type="submit"
        className="cursor-pointer rounded-full bg-ember-700 px-6 py-3 font-medium text-paper-50 hover:bg-ink-950 disabled:cursor-wait"
      >
        {pending ? copy.busy : copy.send}
      </button>
    </form>
  );
}
