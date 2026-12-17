import { expect, it } from "vitest";
import { application, recovery, registration } from "./enrollment";
const email = "person@example.test";
const password = "a long test password";
it("requires a usable email and twelve characters", () => {
  expect(registration.safeParse({ email, password: "too short" }).success).toBe(false);
  expect(registration.safeParse({ email: "bad", password }).success).toBe(false);
  expect(registration.parse({ email, password }).password).toBe(password);
});
it("keeps leading zeroes and rejects malformed codes", () => {
  expect(recovery.parse({ email, password, token: "012345" }).token).toBe("012345");
  expect(recovery.safeParse({ email, password, token: "12x456" }).success).toBe(false);
});
it("requires consent and a name, and discards extra fields", () => {
  expect(application.safeParse({ name: "Test" }).success).toBe(false);
  expect(application.safeParse({ name: "  ", consent: "on" }).success).toBe(false);
  expect(application.parse({ name: "  Test  ", consent: "on", status: "active" })).toEqual({
    name: "Test",
    consent: "on",
  });
});
