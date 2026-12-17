export function accessFor(pathname: string) {
  const path = pathname.replace(/^\/(fr|en)(?=\/|$)/i, "");
  if (/^\/studio(?:\/|$)/i.test(path)) return "staff";
  if (/^\/(compte|account)(?:\/|$)/i.test(path)) return "member";
  return "public";
}

export function canEnterStudio(role: unknown) {
  return role === "staff" || role === "admin" || role === "super_admin";
}
