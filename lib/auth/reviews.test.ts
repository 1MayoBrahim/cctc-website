import { expect, test } from "vitest";
import { decision, volunteer } from "./reviews";
test("volunteer choices are constrained and require consent", () => {
  const input = { period: "weekend", skills: ["welcome"], consent: "on" };
  expect(volunteer.safeParse(input).success).toBe(true);
  for (const change of [
    { consent: null },
    { period: "other" },
    { skills: [] },
    { skills: ["welcome", "welcome"] },
    { skills: ["other"] },
  ]) {
    expect(volunteer.safeParse({ ...input, ...change }).success).toBe(false);
  }
});
test("only known actions match each queue", () => {
  const input = { kind: "members", id: "00000000-0000-4000-8000-000000000011", action: "approve" };
  expect(decision.safeParse(input).success).toBe(true);
  for (const change of [
    { kind: "contact_requests" },
    { action: "reopen" },
    { id: "any" },
    { kind: "profiles" },
    { action: "delete" },
  ]) {
    expect(decision.safeParse({ ...input, ...change }).success).toBe(false);
  }
});
