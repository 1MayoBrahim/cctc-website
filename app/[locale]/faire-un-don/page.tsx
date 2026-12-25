import { randomUUID } from "node:crypto";
import { Submit } from "@/components/account-panel";
import { stripeTestEnabled } from "@/lib/stripe-config";
import { createClient } from "@/lib/supabase/server";
import { ArrowUpRight, Mail, Phone } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; cancel?: string }>;
};

export async function generateMetadata({ params }: Props) {
  const en = (await params).locale === "en";
  return {
    title: en ? "Support CCTC" : "Soutenir le CCTC",
    description: en
      ? "Support the Centre Communautaire Tchadien du Canada — a registered Canadian charity (CRA 708321021RR0001) serving the Chadian community in Canada."
      : "Soutenez le Centre Communautaire Tchadien du Canada — un organisme de bienfaisance enregistré (CRA 708321021RR0001) au service de la communauté tchadienne au Canada.",
    alternates: {
      canonical: en ? "/en/faire-un-don" : "/faire-un-don",
      languages: { fr: "/faire-un-don", en: "/en/faire-un-don" },
    },
  };
}

export default async function Donate({ params, searchParams }: Props) {
  const { locale } = await params;
  const en = locale === "en";
  const prefix = en ? "/en" : "";
  const { error, cancel } = await searchParams;
  const enabled = stripeTestEnabled();
  const user = enabled ? (await (await createClient()).auth.getUser()).data.user : null;

  return (
    <>
      <section
        aria-labelledby="donate-hero-title"
        className="relative isolate overflow-hidden bg-ink-950 text-paper-50"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(42rem 28rem at 8% 0%, rgba(254,203,46,0.18), transparent 70%), radial-gradient(44rem 32rem at 100% 100%, rgba(204,42,30,0.22), transparent 70%)",
          }}
        />
        <div
          className="relative mx-auto max-w-[1200px] px-6 sm:px-10 lg:px-20"
          style={{
            paddingTop: "var(--space-section-lg)",
            paddingBottom: "var(--space-section-lg)",
          }}
        >
          <p
            className="font-body text-saffron-300"
            style={{ fontSize: "clamp(0.95rem, 0.9rem + 0.2vw, 1.05rem)" }}
          >
            {en ? "Support the Centre" : "Soutenir le Centre"}
          </p>
          <h1
            id="donate-hero-title"
            className="mt-6 max-w-[22ch] font-display text-paper-50"
            style={{
              fontSize: "clamp(2.75rem, 1.8rem + 4.5vw, 6.5rem)",
              lineHeight: 0.98,
              letterSpacing: "-0.03em",
            }}
          >
            {en ? (
              <>
                Keep the doors <em className="italic font-light text-ember-400">open.</em>
              </>
            ) : (
              <>
                Gardez les portes <em className="italic font-light text-ember-400">ouvertes.</em>
              </>
            )}
          </h1>
          <p
            className="mt-10 max-w-[56ch] text-paper-200"
            style={{
              fontSize: "clamp(1.1rem, 1rem + 0.5vw, 1.35rem)",
              lineHeight: 1.55,
            }}
          >
            {en
              ? "The CCTC is a registered Canadian charity. Your gift funds the welcome, the referrals, the cultural moments, and the daily work of integration for the Chadian community in Canada."
              : "Le CCTC est un organisme de bienfaisance enregistré au Canada. Votre don finance l'accueil, l'orientation, les activités culturelles et le travail quotidien d'intégration pour la communauté tchadienne au Canada."}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-royal-500 via-saffron-500 to-ember-600"
        />
      </section>

      <section
        aria-labelledby="why-give-title"
        className="relative isolate bg-paper-50 text-ink-950"
      >
        <div
          className="relative mx-auto max-w-[1200px] px-6 sm:px-10 lg:px-20"
          style={{
            paddingTop: "var(--space-section-md)",
            paddingBottom: "var(--space-section-md)",
          }}
        >
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-20">
            <div>
              <p
                className="font-body text-ember-700"
                style={{ fontSize: "clamp(0.95rem, 0.9rem + 0.2vw, 1.05rem)" }}
              >
                {en ? "Why give" : "Pourquoi donner"}
              </p>
              <h2
                id="why-give-title"
                className="mt-6 max-w-[22ch] font-display text-ink-950"
                style={{
                  fontSize: "clamp(2rem, 1.4rem + 2.4vw, 3.5rem)",
                  lineHeight: 1.05,
                  letterSpacing: "-0.02em",
                }}
              >
                {en ? (
                  <>
                    Every gift goes to{" "}
                    <em className="italic font-light text-ember-700">the work.</em>
                  </>
                ) : (
                  <>
                    Chaque don soutient{" "}
                    <em className="italic font-light text-ember-700">le travail.</em>
                  </>
                )}
              </h2>
              <div
                className="mt-8 space-y-5 text-fog-700"
                style={{
                  fontSize: "clamp(1rem, 0.96rem + 0.2vw, 1.12rem)",
                  lineHeight: 1.65,
                }}
              >
                <p>
                  {en
                    ? "The Centre welcomes newly arrived Chadian families in Montréal, helps them navigate housing, schools, employment and administrative paperwork, and connects them to the services they need."
                    : "Le Centre accueille les familles tchadiennes nouvellement arrivées à Montréal, les accompagne dans leurs démarches de logement, d'école, d'emploi et d'administration, et les oriente vers les services dont elles ont besoin."}
                </p>
                <p>
                  {en
                    ? "Alongside integration support, the CCTC organizes cultural gatherings, intergenerational activities and a volunteer network that keeps the community close-knit."
                    : "En complément du soutien à l'intégration, le CCTC organise des rassemblements culturels, des activités intergénérationnelles et un réseau de bénévolat qui garde la communauté unie."}
                </p>
              </div>
            </div>
            <aside
              aria-labelledby="trust-title"
              className="rounded-2xl border border-ink-950/10 bg-ivory-50 p-8 sm:p-10"
            >
              <p
                id="trust-title"
                className="font-body text-ember-700"
                style={{ fontSize: "0.9rem", letterSpacing: "0.02em" }}
              >
                {en ? "Registered charity" : "Organisme de bienfaisance enregistré"}
              </p>
              <p
                className="mt-4 font-display text-ink-950"
                style={{
                  fontSize: "clamp(1.4rem, 1.1rem + 0.8vw, 1.9rem)",
                  lineHeight: 1.15,
                  letterSpacing: "-0.01em",
                }}
              >
                Centre Communautaire Tchadien du Canada
              </p>
              <dl className="mt-8 space-y-5 text-sm">
                <div>
                  <dt className="font-medium text-fog-700">
                    {en ? "CRA charity number" : "Numéro CRA"}
                  </dt>
                  <dd className="mt-1 font-mono text-ink-950">708321021RR0001</dd>
                </div>
                <div>
                  <dt className="font-medium text-fog-700">
                    {en ? "Mailing / visit address" : "Adresse postale / de visite"}
                  </dt>
                  <dd className="mt-1 text-ink-950">
                    6360, rue Jean-Talon Est, bureau 227
                    <br />
                    Montréal (QC) H1S 1M8
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-fog-700">
                    {en ? "Tax receipts" : "Reçus fiscaux"}
                  </dt>
                  <dd className="mt-1 text-ink-950">
                    {en
                      ? "Issued for every eligible gift, by email."
                      : "Émis pour chaque don admissible, par courriel."}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="how-give-title"
        className="relative isolate bg-ivory-50 text-ink-950"
      >
        <div
          className="relative mx-auto max-w-[1200px] px-6 sm:px-10 lg:px-20"
          style={{
            paddingTop: "var(--space-section-md)",
            paddingBottom: "var(--space-section-md)",
          }}
        >
          <p
            className="font-body text-ember-700"
            style={{ fontSize: "clamp(0.95rem, 0.9rem + 0.2vw, 1.05rem)" }}
          >
            {en ? "How to give" : "Comment donner"}
          </p>
          <h2
            id="how-give-title"
            className="mt-6 max-w-[24ch] font-display text-ink-950"
            style={{
              fontSize: "clamp(2rem, 1.4rem + 2.4vw, 3.5rem)",
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            {en ? (
              <>
                Three ways to{" "}
                <em className="italic font-light text-ember-700">support the Centre.</em>
              </>
            ) : (
              <>
                Trois façons de{" "}
                <em className="italic font-light text-ember-700">soutenir le Centre.</em>
              </>
            )}
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <article className="flex flex-col rounded-2xl border border-ink-950/10 bg-paper-50 p-8 sm:p-10">
              <p
                className="font-display text-ember-700"
                style={{ fontSize: "1.5rem", letterSpacing: "-0.01em" }}
              >
                01
              </p>
              <h3
                className="mt-4 font-display text-ink-950"
                style={{
                  fontSize: "clamp(1.3rem, 1.1rem + 0.5vw, 1.6rem)",
                  lineHeight: 1.15,
                }}
              >
                {en ? "By cheque" : "Par chèque"}
              </h3>
              <p className="mt-4 text-sm text-fog-700" style={{ lineHeight: 1.6 }}>
                {en
                  ? "Payable to the Centre Communautaire Tchadien du Canada and mailed to the address on the trust panel. A tax receipt follows by email."
                  : "À l'ordre du Centre Communautaire Tchadien du Canada, envoyé à l'adresse indiquée. Un reçu fiscal est acheminé par courriel."}
              </p>
            </article>

            <article className="flex flex-col rounded-2xl border border-ink-950/10 bg-paper-50 p-8 sm:p-10">
              <p
                className="font-display text-ember-700"
                style={{ fontSize: "1.5rem", letterSpacing: "-0.01em" }}
              >
                02
              </p>
              <h3
                className="mt-4 font-display text-ink-950"
                style={{
                  fontSize: "clamp(1.3rem, 1.1rem + 0.5vw, 1.6rem)",
                  lineHeight: 1.15,
                }}
              >
                {en ? "By contacting the Centre" : "En joignant le Centre"}
              </h3>
              <p className="mt-4 text-sm text-fog-700" style={{ lineHeight: 1.6 }}>
                {en
                  ? "Write or call to arrange an Interac e-Transfer, a monthly gift, or a planned donation. We confirm the details and the receipt method with you."
                  : "Écrivez ou appelez pour organiser un virement Interac, un don mensuel ou une donation planifiée. Nous confirmons les détails et le mode de reçu avec vous."}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-ink-950">
                <li className="flex items-center gap-2">
                  <Mail size={16} aria-hidden="true" className="text-ember-700" />
                  <a
                    href="mailto:info@cctc-td.ca"
                    className="underline decoration-ember-600/40 underline-offset-4 hover:decoration-ember-600"
                  >
                    info@cctc-td.ca
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone size={16} aria-hidden="true" className="text-ember-700" />
                  <a
                    href="tel:+15145725566"
                    className="underline decoration-ember-600/40 underline-offset-4 hover:decoration-ember-600"
                  >
                    (514) 572-5566
                  </a>
                </li>
              </ul>
            </article>

            <article className="flex flex-col rounded-2xl border border-ink-950/10 bg-ink-950 p-8 text-paper-50 sm:p-10">
              <p
                className="font-display text-saffron-300"
                style={{ fontSize: "1.5rem", letterSpacing: "-0.01em" }}
              >
                03
              </p>
              <h3
                className="mt-4 font-display text-paper-50"
                style={{
                  fontSize: "clamp(1.3rem, 1.1rem + 0.5vw, 1.6rem)",
                  lineHeight: 1.15,
                }}
              >
                {en ? "Online — coming soon" : "En ligne — bientôt"}
              </h3>
              <p className="mt-4 text-sm text-paper-200" style={{ lineHeight: 1.6 }}>
                {en
                  ? "Secure online giving with one-time and monthly options is being set up. Subscribe to the newsletter to be notified when it opens."
                  : "Les dons en ligne sécurisés, ponctuels ou mensuels, sont en préparation. Abonnez-vous à l'infolettre pour être averti·e dès leur ouverture."}
              </p>
              <a
                href={prefix + "/infolettre"}
                className="group mt-6 inline-flex items-center gap-2 self-start border-b border-saffron-500 pb-1 text-sm font-semibold text-saffron-300 transition hover:text-saffron-500"
              >
                <span>{en ? "Subscribe to the newsletter" : "S'abonner à l'infolettre"}</span>
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              </a>
            </article>
          </div>
        </div>
      </section>

      {enabled && (
        <section
          aria-labelledby="test-title"
          className="relative isolate bg-paper-100 text-ink-950"
        >
          <div
            className="relative mx-auto max-w-[768px] px-6 sm:px-10 lg:px-20"
            style={{
              paddingTop: "var(--space-section-sm)",
              paddingBottom: "var(--space-section-md)",
            }}
          >
            <p
              className="font-body text-ember-700"
              style={{ fontSize: "clamp(0.95rem, 0.9rem + 0.2vw, 1.05rem)" }}
            >
              {en ? "Test environment" : "Environnement de test"}
            </p>
            <h2
              id="test-title"
              className="mt-6 font-display text-ink-950"
              style={{
                fontSize: "clamp(1.75rem, 1.3rem + 1.8vw, 2.75rem)",
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
              }}
            >
              {en ? "Checkout simulation" : "Simulation de don"}
            </h2>
            <p className="mt-6 max-w-[56ch] text-fog-700" style={{ lineHeight: 1.6 }}>
              {en
                ? "Use a Stripe test card only. No money is collected and no tax receipt is issued."
                : "Utilisez uniquement une carte de test Stripe. Aucun montant ne sera prélevé et aucun reçu fiscal ne sera émis."}
            </p>
            {error && (
              <p
                role="alert"
                className="mt-6 rounded-lg border border-ember-500/40 bg-ember-500/5 px-4 py-3 text-sm text-ember-700"
              >
                {en ? "Checkout failed. Please try again." : "La simulation a échoué. Réessayez."}
              </p>
            )}
            {cancel && (
              <p className="mt-6 rounded-lg border border-ink-950/15 bg-paper-50 px-4 py-3 text-sm text-fog-700">
                {en ? "Checkout cancelled." : "Simulation annulée."}
              </p>
            )}
            {user?.email_confirmed_at ? (
              <form
                action="/api/stripe/checkout"
                method="post"
                className="mt-10 space-y-6 rounded-2xl border border-ink-950/10 bg-paper-50 p-6 sm:p-8"
              >
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="requestId" value={randomUUID()} />
                <label className="block text-sm font-medium text-ink-950">
                  {en ? "One-time amount (CAD 1 to 10,000)" : "Montant unique (1 à 10 000 $ CA)"}
                  <input
                    className="mt-2 block w-full rounded-lg border border-ink-950/15 bg-paper-50 px-4 py-3 text-base text-ink-950 placeholder:text-fog-500 focus:border-ember-600 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-ember-600"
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
              <div className="mt-10 rounded-2xl border border-ink-950/10 bg-paper-50 p-6 text-sm text-fog-700 sm:p-8">
                <a
                  className="font-semibold text-ember-700 underline decoration-ember-600/40 underline-offset-4 hover:decoration-ember-600"
                  href={prefix + "/connexion"}
                >
                  {en ? "Sign in with a verified account" : "Se connecter avec un compte vérifié"}
                </a>
                <span className="ml-1">
                  {en ? "to use the test checkout." : "pour utiliser la simulation de don."}
                </span>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
