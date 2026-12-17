import { expect, it } from "vitest";
import { auditAccess, auditColumns, auditLabel, auditPage } from "./audit";

it("limits access and excludes payloads", () => {
  expect(auditAccess("admin")).toBe(true);
  expect(auditAccess("super_admin")).toBe(true);
  for (const value of ["staff", "member", "admin ", null, undefined])
    expect(auditAccess(value)).toBe(false);
  expect(auditColumns).toBe("id,at,actor_id,action,entity_type,entity_id");
});
it("bounds page input", () => {
  expect(auditPage("42")).toBe(42);
  for (const value of [undefined, "0", "-1", "1.2", "1000000", "2e5", ["2"]])
    expect(auditPage(value)).toBe(1);
});
it("translates known events and suppresses unexpected text", () => {
  expect(auditLabel("action", "role_change", false)).toBe("Rôle modifié");
  expect(auditLabel("entity", "event_registrations", true)).toBe("Registration");
  expect(auditLabel("action", "private@example.org", true)).toBe("Other");
  expect(auditLabel("entity", "constructor", false)).toBe("Autre");
});
