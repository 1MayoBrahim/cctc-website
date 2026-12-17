import { AccountPanel } from "@/components/account-panel";
import { membership } from "@/lib/auth/membership";
import { createClient } from "@/lib/supabase/server";
import type { Kind } from "./actions";
import { BookingForm } from "./form";

export type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ slug?: string }>;
};
export function title(kind: Kind, locale: string) {
  return kind === "event"
    ? locale === "en"
      ? "Event registration"
      : "Inscription à un événement"
    : locale === "en"
      ? "Request a service"
      : "Demande de service";
}
export async function Booking({ params, searchParams, kind }: Props & { kind: Kind }) {
  const { locale } = await params;
  const { slug } = await searchParams;
  const english = locale === "en";
  const m = membership(locale);
  const heading = title(kind, locale);
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user?.email_confirmed_at)
    return (
      <AccountPanel title={heading}>
        <p>
          {english
            ? "Sign in with a verified email address to continue."
            : "Connectez-vous avec une adresse courriel vérifiée pour continuer."}
        </p>
        <div className="mt-6 flex flex-wrap gap-6 underline">
          <a
            href={`${m.prefix}/connexion?returnTo=${kind}${typeof slug === "string" ? `&slug=${encodeURIComponent(slug)}` : ""}`}
          >
            {m.login}
          </a>
          <a href={`${m.prefix}/inscription`}>{m.register}</a>
        </div>
      </AccountPanel>
    );
  const now = new Date().toISOString();
  const { data, error } =
    kind === "event"
      ? await client
          .from("events")
          .select("slug,title_fr,title_en,starts_at")
          .eq("status", "published")
          .lte("published_at", now)
          .gt("starts_at", now)
          .order("starts_at")
      : await client
          .from("services")
          .select("slug,title_fr,title_en")
          .eq("status", "published")
          .lte("published_at", now)
          .order("order_index");
  const formatter = new Intl.DateTimeFormat(english ? "en-CA" : "fr-CA", {
    dateStyle: "medium",
    timeStyle: "long",
    timeZone: "America/Toronto",
  });
  const choices = (data ?? []).map((item) => {
    const translated = english && item.title_en;
    const date =
      "starts_at" in item ? ` · ${formatter.format(new Date(String(item.starts_at)))}` : "";
    return {
      slug: item.slug,
      label: (translated || item.title_fr) + date,
      lang: translated ? "en" : "fr",
    };
  });
  const selected = choices.find((item) => item.slug === slug)?.slug ?? "";
  return (
    <AccountPanel title={heading}>
      {error ? (
        <p role="alert">{m.failed}</p>
      ) : !choices.length || (slug && !selected) ? (
        <p>
          {english
            ? "No matching option is available right now."
            : "Aucune option correspondante n’est disponible pour le moment."}
        </p>
      ) : (
        <BookingForm kind={kind} english={english} choices={choices} selected={selected} />
      )}
      <a
        href={m.prefix + (kind === "event" ? "/evenements" : "/contact")}
        className="mt-6 inline-block underline"
      >
        {kind === "event"
          ? english
            ? "Browse events"
            : "Voir les événements"
          : english
            ? "Contact CCTC"
            : "Contacter le CCTC"}
      </a>
    </AccountPanel>
  );
}
