import { ArrowUpRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

type Props = { params: Promise<{ locale: string }> };
const languages = { fr: "/faq", en: "/en/faq" };
function content(en: boolean, address: string) {
  return {
    title: en ? "Frequently asked questions" : "Questions fréquentes",
    lead: en
      ? "Find out how to visit the Centre, ask for help and take part in community life."
      : "Préparez votre visite au Centre, demandez de l’aide ou découvrez comment participer à la vie communautaire.",
    items: [
      [
        "/contact",
        "Where can I visit CCTC?",
        "Où puis-je me rendre pour rencontrer le CCTC ?",
        `${address}. Call ahead to confirm when someone can meet you.`,
        `${address}. Appelez avant de vous déplacer pour convenir d’un moment de rencontre.`,
        "Contact us",
        "Nous joindre",
      ],
      [
        "/services",
        "Can I ask for help without an account?",
        "Puis-je demander de l’aide sans compte ?",
        "Yes. Use the contact form and choose “Request assistance”. A short description is enough. The directory can help you decide which service to ask about.",
        "Oui. Dans le formulaire de contact, choisissez « Demande d’aide ». Une brève description suffit. Consultez le répertoire pour déterminer quel service pourrait vous convenir.",
        "Explore services",
        "Explorer les services",
      ],
      [
        "/devenir-membre",
        "Does creating an account make me a member?",
        "Suis-je membre dès la création de mon compte ?",
        "No. Verify your email, submit your membership application and check your account for the Centre’s decision.",
        "Non. Confirmez votre adresse courriel, envoyez votre demande d’adhésion et consultez votre compte pour connaître la décision du Centre.",
        "How to join",
        "Devenir membre",
      ],
      [
        "/evenements",
        "How do I register for an event?",
        "Comment m’inscrire à une activité ?",
        "Open the event and check its participation requirements. If registration is open, sign in and confirm your place. Your registrations appear in your account.",
        "Ouvrez la fiche de l’activité et vérifiez les conditions de participation. Si les inscriptions sont ouvertes, connectez-vous et confirmez votre place. Vos inscriptions figurent dans votre compte.",
        "Browse events",
        "Voir les activités",
      ],
      [
        "/devenir-benevole",
        "How can I volunteer?",
        "Comment faire du bénévolat ?",
        "Sign in and tell us your interests and availability. After the Centre reviews your application, check your account for the decision and any assigned shifts.",
        "Connectez-vous et indiquez vos intérêts et vos disponibilités. Après l’examen de votre demande, consultez votre compte pour connaître la décision et voir les quarts qui vous sont attribués.",
        "Volunteer with us",
        "Devenir bénévole",
      ],
      [
        "/infolettre",
        "How do I stop receiving the newsletter?",
        "Comment me désabonner de l’infolettre ?",
        "Enter the unsubscribe code from your email on the newsletter page. If you no longer have the code, contact the Centre.",
        "Sur la page de l’infolettre, entrez le code de désabonnement reçu par courriel. Si vous ne l’avez plus, communiquez avec le Centre.",
        "Manage my subscription",
        "Gérer mon abonnement",
      ],
      [
        "/qui-sommes-nous/conseil-administration",
        "How do I send a proposal to the board?",
        "Comment transmettre une proposition au conseil ?",
        "Use the email link on the board page. The subject line is already filled in. Describe your proposal and how to reach you.",
        "Utilisez le lien de courriel sur la page du conseil. L’objet est déjà rempli. Présentez votre proposition et indiquez comment vous joindre.",
        "Write to the board",
        "Écrire au conseil",
      ],
    ] as const,
  };
}
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const { title, lead } = content(locale === "en", "");
  return {
    title,
    description: lead,
    alternates: { languages, canonical: locale === "en" ? languages.en : languages.fr },
  };
}
export default async function FAQ({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const en = locale === "en";
  const t = await getTranslations();
  const { title, lead, items } = content(en, t("footer.address"));
  const questions = items.map(([path, q, fq, a, fa, label, fl]) => ({
    href: (en ? "/en" : "") + path,
    question: en ? q : fq,
    answer: en ? a : fa,
    link: en ? label : fl,
  }));
  return (
    <article className="mx-auto max-w-xl px-5 py-14 md:px-10 lg:py-20">
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: questions.map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }).replaceAll("<", "\\u003c")}
      </script>
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-ember-700 before:h-0.5 before:w-8 before:shrink-0 before:bg-ember-600">
        {en ? "Visitor help" : "Pour s’orienter"}
      </p>
      <h1 className="mt-4 text-balance text-4xl text-ink-950 sm:text-6xl">{title}</h1>
      <p className="mt-6 max-w-[55ch] text-xl text-muted">{lead}</p>
      <div className="mt-10 max-w-[52rem] border-b border-paper-200">
        {questions.map(({ href, question, answer, link }, i) => (
          <details key={href} open={i === 0} className="group border-t border-paper-200">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-lg font-semibold text-ink-950 [&::-webkit-details-marker]:hidden">
              {question}
              <span
                aria-hidden="true"
                className="text-3xl font-normal text-ember-700 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="max-w-[62ch] text-lg">{answer}</p>
            <a
              className="my-3 inline-flex min-h-11 items-center gap-2 font-medium text-ember-700 underline underline-offset-4"
              href={href}
            >
              {link}
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </details>
        ))}
      </div>
    </article>
  );
}
