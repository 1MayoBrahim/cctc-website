export const membership = (locale: string) =>
  locale === "en"
    ? {
        prefix: "/en",
        join: "Become a member",
        apply: "Apply for membership",
        intro:
          "Join the Chadian community in Canada. Sign in or create an account, then submit your request for review.",
        notice:
          "CCTC uses your name and account email to review your application and contact you about membership. Your account and membership are separate.",
        name: "Full name",
        send: "Submit application",
        pending: "Your membership application is under review.",
        active: "Your membership is active.",
        record: "A membership record already exists. Contact CCTC for details.",
        register: "Create an account",
        recover: "Forgot your password?",
        reset: "Reset password",
        request: "Request a code",
        change: "Save new password",
        email: "Email address",
        password: "Password (at least 12 characters)",
        code: "Email verification code",
        verify: "Verify email",
        check:
          "If your address is eligible, check your inbox for a code. Enter the same email address below.",
        again: "Start again",
        failed: "Unable to complete this step. Check your information or try again later.",
        saved: "Password updated. Sign in with your new password.",
        login: "Sign in",
        consent: "I request membership and agree to the use of my details for this application.",
      }
    : {
        prefix: "",
        join: "Devenir membre",
        apply: "Demande d’adhésion",
        intro:
          "Rejoignez la communauté tchadienne au Canada. Connectez-vous ou créez un compte, puis soumettez votre demande pour examen.",
        notice:
          "Le CCTC utilise votre nom et le courriel de votre compte pour examiner votre demande et vous contacter au sujet de votre adhésion. La création d’un compte ne vaut pas adhésion.",
        name: "Nom complet",
        send: "Envoyer ma demande",
        pending: "Votre demande d’adhésion est en cours d’examen.",
        active: "Votre adhésion est active.",
        record: "Vous avez déjà un dossier d’adhésion. Contactez le CCTC pour en savoir plus.",
        register: "Créer un compte",
        recover: "Mot de passe oublié ?",
        reset: "Réinitialiser le mot de passe",
        request: "Demander un code",
        change: "Enregistrer le nouveau mot de passe",
        email: "Adresse courriel",
        password: "Mot de passe (12 caractères minimum)",
        code: "Code reçu par courriel",
        verify: "Confirmer mon courriel",
        check:
          "Si votre adresse est admissible, vous recevrez un code par courriel. Saisissez la même adresse ci-dessous.",
        again: "Recommencer",
        failed:
          "Impossible de terminer cette étape. Vérifiez vos renseignements ou réessayez plus tard.",
        saved: "Mot de passe modifié. Connectez-vous avec votre nouveau mot de passe.",
        login: "Connexion",
        consent:
          "Je demande mon adhésion et j’accepte que mes renseignements soient utilisés pour traiter cette demande.",
      };
export function membershipStatus(locale: string, status: string) {
  const t = membership(locale);
  return status === "pending" ? t.pending : status === "active" ? t.active : t.record;
}
