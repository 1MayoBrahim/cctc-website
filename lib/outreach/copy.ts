export function outreach(locale: string) {
  return locale === "en"
    ? {
        contact: "Contact us",
        lead: "Ask a question or request help finding a community service.",
        safety:
          "Describe what you need in a few words. Leave out medical details, legal documents and identification numbers. This inbox is not monitored for emergencies.",
        kind: "Reason for contacting us",
        general: "General question",
        help: "Request assistance",
        name: "Full name",
        email: "Email address",
        message: "Message (up to 4,000 characters)",
        send: "Send request",
        permission:
          "I agree that CCTC administrators may use my information to respond to this request.",
        newsletter: "Newsletter",
        intro: "Receive CCTC news, events and community announcements by email.",
        subscribe: "Request subscription",
        optIn: "I agree to receive the CCTC newsletter. I can unsubscribe at any time.",
        manage: "Manage your subscription",
        instructions:
          "Enter the corresponding code from your confirmation email. Keep the email to unsubscribe later.",
        code: "Code from email",
        confirm: "Confirm subscription",
        unsubscribe: "Unsubscribe",
        apply: "Submit code",
        ready: "",
        invalid: "Check the information you entered and try again.",
        failed: "We could not complete your request. Please try again later or contact CCTC.",
        limit: "Too many requests. Please wait before trying again.",
        sent: "Your request has been received. Thank you.",
        requested:
          "If your address is eligible, check your inbox for a confirmation code. It expires in 24 hours.",
        confirmed: "Your newsletter subscription is confirmed.",
        removed: "You have unsubscribed from the newsletter.",
        subject: "Confirm your CCTC newsletter subscription",
        ignore: "If you did not request this email, ignore it.",
        expires: "Your confirmation code expires in 24 hours.",
        working: "Sending…",
      }
    : {
        contact: "Nous joindre",
        lead: "Posez une question ou demandez de l’aide pour trouver un service communautaire.",
        safety:
          "Décrivez brièvement votre besoin. Évitez les renseignements médicaux, les documents juridiques et les numéros d’identification. Cette boîte de réception ne traite pas les urgences.",
        kind: "Objet de la demande",
        general: "Question générale",
        help: "Demande d’aide",
        name: "Nom complet",
        email: "Adresse courriel",
        message: "Message (4 000 caractères maximum)",
        send: "Envoyer ma demande",
        permission:
          "J’accepte que les administrateurs du CCTC utilisent mes renseignements pour répondre à cette demande.",
        newsletter: "Infolettre",
        intro:
          "Recevez par courriel les nouvelles du CCTC, les événements et les annonces de la communauté.",
        subscribe: "Demander mon inscription",
        optIn: "J’accepte de recevoir l’infolettre du CCTC. Je peux me désabonner en tout temps.",
        manage: "Gérer mon abonnement",
        instructions:
          "Entrez le code correspondant dans le courriel de confirmation. Conservez ce courriel pour vous désabonner plus tard.",
        code: "Code reçu par courriel",
        confirm: "Confirmer mon abonnement",
        unsubscribe: "Me désabonner",
        apply: "Valider le code",
        ready: "",
        invalid: "Vérifiez les renseignements saisis et réessayez.",
        failed: "Impossible de traiter votre demande. Réessayez plus tard ou contactez le CCTC.",
        limit: "Trop de demandes. Veuillez patienter avant de réessayer.",
        sent: "Merci, nous avons reçu votre demande.",
        requested:
          "Si votre adresse est admissible, vous recevrez un code de confirmation par courriel. Il expire dans 24 heures.",
        confirmed: "Votre abonnement à l’infolettre est confirmé.",
        removed: "Vous êtes désabonné de l’infolettre.",
        subject: "Confirmez votre abonnement à l’infolettre du CCTC",
        ignore: "Si vous n’avez pas demandé cet envoi, ignorez ce courriel.",
        expires: "Votre code de confirmation expire dans 24 heures.",
        working: "Envoi en cours…",
      };
}
