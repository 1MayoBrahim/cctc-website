import { setRequestLocale } from "next-intl/server";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const en = (await params).locale === "en";
  return {
    title: en ? "Privacy and cookies" : "Confidentialité et témoins",
    alternates: {
      canonical: en ? "/en/confidentialite" : "/confidentialite",
      languages: { fr: "/confidentialite", en: "/en/confidentialite" },
    },
  };
}
export default async function Privacy({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const en = locale === "en";
  const sections = en
    ? [
        [
          "Requests and applications",
          "CCTC uses your email and the information you provide to answer questions, review applications and manage registrations. Administrators handle contact messages. Staff review membership and volunteer applications. Please leave out medical records, identification numbers and legal documents.",
        ],
        [
          "Email and storage",
          "Supabase handles accounts and database records. Resend delivers newsletter confirmation codes. Use the unsubscribe code from your email on the newsletter page or contact us for help.",
        ],
        [
          "Spam prevention",
          "To limit repeated requests, we count attempts for five minutes using a coded version of your email address or account ID. These counters may be processed by Upstash. They do not contain your message, password or verification code.",
        ],
        [
          "Cookies",
          "Signing in stores session cookies in this browser. Signing out ends the session on this device. This version does not load advertising or analytics trackers.",
        ],
        [
          "Your information",
          "Contact the Centre to ask about retention, request access or corrections, withdraw consent or request deletion. Do not include sensitive information in your initial message.",
        ],
      ]
    : [
        [
          "Demandes et inscriptions",
          "Le CCTC utilise votre courriel et les renseignements fournis pour vous répondre, examiner les demandes et gérer les inscriptions. Les administrateurs traitent les messages. Le personnel examine les demandes d’adhésion et de bénévolat. Évitez de transmettre des dossiers médicaux, numéros d’identification ou documents juridiques.",
        ],
        [
          "Courriel et stockage",
          "Supabase gère les comptes et les données. Resend transmet les codes de confirmation de l’infolettre. Utilisez le code de désabonnement reçu par courriel sur la page de l’infolettre ou demandez notre aide.",
        ],
        [
          "Prévention des pourriels",
          "Pour limiter les demandes répétées, nous comptons les tentatives pendant cinq minutes à l’aide d’une version codée de votre adresse courriel ou de votre identifiant de compte. Upstash peut traiter ces compteurs. Ils ne contiennent ni votre message, ni votre mot de passe, ni votre code de vérification.",
        ],
        [
          "Témoins",
          "La connexion enregistre des témoins de session dans ce navigateur. La déconnexion met fin à la session sur cet appareil. Cette version ne charge aucun outil de suivi publicitaire ou analytique.",
        ],
        [
          "Vos renseignements",
          "Contactez le Centre pour connaître les délais de conservation, demander l’accès, la correction ou la suppression de vos renseignements, ou retirer votre consentement. Évitez les détails sensibles dans votre premier message.",
        ],
      ];
  return (
    <article className="mx-auto max-w-prose space-y-8 px-5 py-16">
      <h1 className="text-4xl md:text-6xl">
        {en ? "Privacy and cookies" : "Confidentialité et témoins"}
      </h1>
      {sections.map(([heading, body]) => (
        <section key={heading}>
          <h2 className="mb-3 text-3xl">{heading}</h2>
          <p>{body}</p>
        </section>
      ))}
      <a className="inline-block underline" href={en ? "/en/contact" : "/contact"}>
        {en ? "Contact the Centre" : "Nous joindre"}
      </a>
    </article>
  );
}
