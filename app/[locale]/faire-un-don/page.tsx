import { randomUUID } from "node:crypto";
import { AccountPanel, Submit } from "@/components/account-panel";
import { stripeTestEnabled } from "@/lib/stripe-config";
import { createClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; cancel?: string }>;
};
export async function generateMetadata({ params }: Props) {
  const en = (await params).locale === "en";
  return {
    title: en ? "Support CCTC" : "Soutenir le CCTC",
    alternates: {
      canonical: en ? "/en/faire-un-don" : "/faire-un-don",
      languages: { fr: "/faire-un-don", en: "/en/faire-un-don" },
    },
  };
}
export default async function Donate({ params, searchParams }: Props) {
  const { locale } = await params;
  const en = locale === "en";
  const { error, cancel } = await searchParams;
  const enabled = stripeTestEnabled();
  const user = enabled ? (await (await createClient()).auth.getUser()).data.user : null;
  return (
    <AccountPanel title={en ? "Support CCTC" : "Soutenir le CCTC"}>
      <p>
        {en
          ? "Online donations are not open yet. Contact the Centre to discuss ways to support our community."
          : "Les dons en ligne ne sont pas encore ouverts. Communiquez avec le Centre pour connaître les façons de soutenir la communauté."}
      </p>
      <a href={en ? "/en/contact" : "/contact"} className="mt-5 inline-block underline">
        {en ? "Contact us" : "Nous joindre"}
      </a>
      {enabled && (
        <section className="mt-7 space-y-5 border-t border-fog-500 pt-6">
          <h2 className="text-3xl">{en ? "Test checkout" : "Simulation de don"}</h2>
          <p>
            {en
              ? "Use a Stripe test card only. No money is collected and no tax receipt is issued."
              : "Utilisez uniquement une carte de test Stripe. Aucun montant ne sera prélevé et aucun reçu fiscal ne sera émis."}
          </p>
          {error && (
            <p role="alert">
              {en ? "Checkout failed. Please try again." : "La simulation a échoué. Réessayez."}
            </p>
          )}
          {cancel && <p>{en ? "Checkout cancelled." : "Simulation annulée."}</p>}
          {user?.email_confirmed_at ? (
            <form action="/api/stripe/checkout" method="post" className="space-y-5">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="requestId" value={randomUUID()} />
              <label className="block">
                {en ? "One-time amount (CAD 1 to 10,000)" : "Montant unique (1 à 10 000 $ CA)"}
                <input
                  className="mt-2 block w-full rounded-md border border-fog-700 p-3"
                  name="amount"
                  type="number"
                  min={1}
                  max={10000}
                  step={1}
                  required
                />
              </label>
              <Submit>{en ? "Continue to Stripe test" : "Continuer vers le test Stripe"}</Submit>
            </form>
          ) : (
            <a className="underline" href={en ? "/en/connexion" : "/connexion"}>
              {en ? "Sign in with a verified account" : "Se connecter avec un compte vérifié"}
            </a>
          )}
        </section>
      )}
    </AccountPanel>
  );
}
