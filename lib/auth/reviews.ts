import { z } from "zod";
export const periods = ["weekday", "evening", "weekend", "flexible"] as const;
export const skills = ["welcome", "tutoring", "events", "translation"] as const;
export const volunteer = z.object({
  period: z.enum(periods),
  skills: z
    .array(z.enum(skills))
    .min(1)
    .max(skills.length)
    .refine((values) => new Set(values).size === values.length),
  consent: z.literal("on"),
});
export const decision = z
  .object({
    id: z.string().uuid(),
    kind: z.enum(["members", "volunteers", "contact_requests"]),
    action: z.enum(["approve", "reject", "close", "reopen"]),
  })
  .refine(
    ({ kind, action }) =>
      (kind === "contact_requests") === (action === "close" || action === "reopen"),
  );
export function volunteerCopy(locale: string) {
  const en = locale === "en";
  return {
    title: en ? "Become a volunteer" : "Devenir bénévole",
    period: en ? "Availability" : "Disponibilité",
    skill: en
      ? "How would you like to help? Choose at least one."
      : "Comment souhaitez-vous aider ? Choisissez au moins une activité.",
    consent: en
      ? "I agree that CCTC may use my choices and account email to review my application and contact me about volunteering."
      : "J’accepte que le CCTC utilise mes choix et le courriel de mon compte pour examiner ma demande et me contacter au sujet du bénévolat.",
    pending: en
      ? "Your volunteer application is under review."
      : "Votre demande de bénévolat est à l’étude.",
    approved: en
      ? "Your volunteer application has been approved."
      : "Votre demande de bénévolat a été acceptée.",
    rejected: en
      ? "Your volunteer application was declined."
      : "Votre demande de bénévolat a été refusée.",
    labels: en
      ? {
          weekday: "Weekdays",
          evening: "Evenings",
          weekend: "Weekends",
          flexible: "Flexible",
          welcome: "Welcoming families",
          tutoring: "Tutoring",
          events: "Events",
          translation: "Translation",
        }
      : {
          weekday: "En semaine",
          evening: "En soirée",
          weekend: "En fin de semaine",
          flexible: "Flexible",
          welcome: "Accueil des familles",
          tutoring: "Aide aux devoirs",
          events: "Événements",
          translation: "Traduction",
        },
  };
}
