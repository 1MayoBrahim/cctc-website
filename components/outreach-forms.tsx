"use client";
import { manage, sendRequest, subscribe } from "@/lib/outreach/actions";
import { outreach } from "@/lib/outreach/copy";
import type { Result } from "@/lib/outreach/validation";
import { useActionState, useState } from "react";

const input = "block mt-2 w-full rounded-md border border-fog-700 bg-white px-3 py-3";
const checkbox = "mt-1 size-5 shrink-0 accent-ember-700";
type Copy = ReturnType<typeof outreach>;
function SpamTrap() {
  return <input hidden tabIndex={-1} autoComplete="off" name="website" />;
}
function Feedback({ t, result }: { t: Copy; result: Result }) {
  if (result === "ready") return null;
  return ["failed", "invalid", "limit"].includes(result) ? (
    <p role="alert" className="font-medium text-ember-700">
      {t[result]}
    </p>
  ) : (
    <output className="block border-l-4 border-saffron-500 pl-4 font-medium">{t[result]}</output>
  );
}
function Button({ text, pending, t }: { text: string; pending: boolean; t: Copy }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="cursor-pointer rounded-full bg-ember-700 px-6 py-3 font-medium text-paper-50 hover:bg-ink-950 disabled:opacity-70"
    >
      {pending ? t.working : text}
    </button>
  );
}
export function ContactForm({ locale }: { locale: string }) {
  const t = outreach(locale);
  const [result, submit, pending] = useActionState(sendRequest, "ready");
  const [draft, setDraft] = useState({
    kind: "contact",
    full_name: "",
    email: "",
    message: "",
    consent: false,
  });
  return result === "sent" ? (
    <Feedback t={t} result={result} />
  ) : (
    <form action={submit} className="space-y-5">
      <SpamTrap />
      <label className="block">
        {t.kind}
        <select
          name="kind"
          className={input}
          value={draft.kind}
          onChange={(e) => setDraft({ ...draft, kind: e.target.value })}
        >
          <option value="contact">{t.general}</option>
          <option value="assistance">{t.help}</option>
        </select>
      </label>
      <label className="block">
        {t.name}
        <input
          name="full_name"
          autoComplete="name"
          required
          maxLength={120}
          className={input}
          value={draft.full_name}
          onChange={(e) => setDraft({ ...draft, full_name: e.target.value })}
        />
      </label>
      <label className="block">
        {t.email}
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={254}
          className={input}
          value={draft.email}
          onChange={(e) => setDraft({ ...draft, email: e.target.value })}
        />
      </label>
      <label className="block">
        {t.message}
        <textarea
          name="message"
          rows={5}
          required
          maxLength={4000}
          aria-describedby="safety"
          className={input}
          value={draft.message}
          onChange={(e) => setDraft({ ...draft, message: e.target.value })}
        />
      </label>
      <p id="safety" className="text-sm text-muted">
        {t.safety}
      </p>
      <label className="flex gap-3">
        <input
          name="consent"
          type="checkbox"
          required
          className={checkbox}
          checked={draft.consent}
          onChange={(e) => setDraft({ ...draft, consent: e.target.checked })}
        />
        {t.permission}
      </label>
      <Feedback t={t} result={result} />
      <Button pending={pending} text={t.send} t={t} />
    </form>
  );
}
export function NewsletterForms({ locale }: { locale: string }) {
  const t = outreach(locale);
  const [result, submit, pending] = useActionState(subscribe.bind(null, locale), "ready");
  const [status, update, busy] = useActionState(manage, "ready");
  return (
    <div className="space-y-10">
      {result === "requested" ? (
        <Feedback t={t} result={result} />
      ) : (
        <form action={submit} className="space-y-5">
          <SpamTrap />
          <label className="block">
            {t.email}
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              className={input}
            />
          </label>
          <label className="flex gap-3">
            <input name="consent" type="checkbox" required className={checkbox} />
            {t.optIn}
          </label>
          <Feedback t={t} result={result} />
          <Button pending={pending} text={t.subscribe} t={t} />
        </form>
      )}
      <form action={update} className="space-y-5 border-t border-fog-500 pt-8">
        <h2 className="text-3xl">{t.manage}</h2>
        <p>{t.instructions}</p>
        <fieldset className="space-y-2">
          <legend className="sr-only">{t.manage}</legend>
          {(["confirm", "unsubscribe"] as const).map((action) => (
            <label key={action} className="flex gap-3">
              <input name="action" type="radio" value={action} required className={checkbox} />
              {t[action]}
            </label>
          ))}
        </fieldset>
        <label className="block">
          {t.code}
          <input
            name="code"
            required
            maxLength={32}
            minLength={32}
            autoComplete="off"
            spellCheck={false}
            className={input}
          />
        </label>
        <Feedback t={t} result={status} />
        <Button pending={busy} text={t.apply} t={t} />
      </form>
    </div>
  );
}
