const messages = new Map<string, [string, string]>([
  ["membership_active", ["Adhésion acceptée", "Membership approved"]],
  ["membership_rejected", ["Demande d’adhésion refusée", "Membership application declined"]],
  ["volunteer_approved", ["Demande de bénévolat acceptée", "Volunteer application approved"]],
  ["volunteer_rejected", ["Demande de bénévolat refusée", "Volunteer application declined"]],
  ["shift_assigned", ["Nouveau quart de bénévolat", "Volunteer shift assigned"]],
  ["shift_changed", ["Quart de bénévolat modifié", "Volunteer shift updated"]],
  ["shift_cancelled", ["Quart de bénévolat annulé", "Volunteer shift cancelled"]],
  ["event_confirmed", ["Inscription à un événement confirmée", "Event registration confirmed"]],
  ["event_cancelled", ["Inscription à un événement annulée", "Event registration cancelled"]],
]);
export function notificationTitle(kind: string, en: boolean) {
  return messages.get(kind)?.[en ? 1 : 0] ?? (en ? "Account update" : "Mise à jour du compte");
}
export function notificationPage(value: unknown) {
  return typeof value === "string" && /^[1-9]\d{0,4}$/.test(value) ? Number(value) : 1;
}
