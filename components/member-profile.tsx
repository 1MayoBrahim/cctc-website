"use client";
import type { ProfileEditResult } from "@/lib/auth/profile";
import { useActionState, useState } from "react";
type Fields = { full_name: string; phone: string; locale: string };
const field = "mt-2 w-full rounded-lg border border-fog-700 bg-white p-3";
export function MemberProfile({
  en,
  initial,
  save,
}: {
  en: boolean;
  initial: Fields;
  save: (previous: ProfileEditResult, form: FormData) => Promise<ProfileEditResult>;
}) {
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState(initial);
  const [error, submit, pending] = useActionState(save, null);
  if (!editing)
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="rounded-full bg-paper-50 px-5 py-3 font-medium text-ink-950 hover:bg-saffron-500"
      >
        {en ? "Edit profile" : "Modifier mon profil"}
      </button>
    );
  return (
    <form action={submit} className="w-full space-y-5 rounded-xl bg-paper-50 p-5 text-ink-950">
      <div className="grid gap-5 md:grid-cols-3">
        <label>
          {en ? "Full name" : "Nom complet"}
          <input
            className={field}
            name="full_name"
            autoComplete="name"
            required
            maxLength={120}
            value={values.full_name}
            onChange={(e) => setValues({ ...values, full_name: e.target.value })}
          />
        </label>
        <label>
          {en ? "Phone (optional)" : "Téléphone (facultatif)"}
          <input
            type="tel"
            autoComplete="tel"
            className={field}
            name="phone"
            maxLength={32}
            value={values.phone}
            onChange={(e) => setValues({ ...values, phone: e.target.value })}
          />
        </label>
        <label>
          {en ? "Preferred language" : "Langue préférée"}
          <select
            className={field}
            name="locale"
            value={values.locale}
            onChange={(e) => setValues({ ...values, locale: e.target.value })}
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="text-ember-700">
          {error === "invalid"
            ? en
              ? "Enter your name and a valid phone number or leave the number blank."
              : "Indiquez votre nom et un numéro valide ou laissez le téléphone vide."
            : error === "conflict"
              ? en
                ? "Your profile changed. Reload before editing."
                : "Votre profil a changé. Rechargez la page."
              : en
                ? "Unable to save. Please try again."
                : "Enregistrement impossible. Réessayez."}
        </p>
      )}
      <div className="flex flex-wrap gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-ember-700 px-5 py-3 font-medium text-white"
        >
          {en ? "Save profile" : "Enregistrer le profil"}
        </button>
        <button
          type="button"
          disabled={pending}
          className="underline"
          onClick={() => {
            setValues(initial);
            setEditing(false);
          }}
        >
          {en ? "Cancel" : "Annuler"}
        </button>
      </div>
    </form>
  );
}
