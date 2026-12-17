export const auditColumns = "id,at,actor_id,action,entity_type,entity_id";
export const auditPageSize = 25;
export function auditPage(input: unknown) {
  return typeof input === "string" && /^[1-9][0-9]{0,5}$/.test(input) ? Number(input) : 1;
}
export function auditAccess(role: unknown) {
  return role === "admin" || role === "super_admin";
}

const actions = new Map<string, [string, string]>([
  ["role_change", ["Rôle modifié", "Role changed"]],
  ["membership_application", ["Demande d’adhésion", "Membership application"]],
  ["volunteer_application", ["Candidature bénévole", "Volunteer application"]],
  ["event_registration", ["Inscription à un événement", "Event registration"]],
  ["service_request", ["Demande de service", "Service request"]],
  ["status_change", ["Statut modifié", "Status changed"]],
  ["insert", ["Création", "Created"]],
  ["update", ["Modification", "Updated"]],
]);
const entities = new Map<string, [string, string]>([
  ["profile", ["Profil", "Profile"]],
  ["member", ["Adhésion", "Membership"]],
  ["members", ["Adhésion", "Membership"]],
  ["volunteer_shifts", ["Quart de bénévolat", "Volunteer shift"]],
  ["volunteers", ["Bénévolat", "Volunteering"]],
  ["contact_requests", ["Contact", "Contact"]],
  ["event_registrations", ["Inscription", "Registration"]],
  ["service_intakes", ["Dossier", "Service intake"]],
  ["posts", ["Article", "Post"]],
  ["events", ["Événement", "Event"]],
  ["services", ["Service", "Service"]],
  ["partners", ["Partenaires", "Partners"]],
  ["studio_media", ["Médiathèque", "Media library"]],
  ["homepage", ["Accueil", "Homepage"]],
  ["pages", ["Page", "Page"]],
]);
export function auditLabel(field: "action" | "entity", value: string, english: boolean) {
  const dictionary = field === "action" ? actions : entities;
  return dictionary.get(value)?.[english ? 1 : 0] ?? (english ? "Other" : "Autre");
}
