import { expect, it } from "vitest";
import { change, contact, subscription } from "./validation";
it("rejects missing consent and client-provided workflow fields", () => {
  const form = {
    kind: "assistance",
    email: " Example@example.test ",
    full_name: "Test",
    message: "Help",
    status: "closed",
  };
  expect(contact.safeParse(form).success).toBe(false);
  expect(subscription.safeParse(form).success).toBe(false);
  expect(contact.parse({ ...form, consent: "on" })).toEqual({
    kind: "assistance",
    email: "example@example.test",
    full_name: "Test",
    message: "Help",
    consent: "on",
  });
  expect(contact.safeParse({ ...form, consent: "on", message: " " }).success).toBe(false);
});
it("only accepts explicit newsletter actions and well-formed codes", () => {
  expect(change.safeParse({ action: "confirm", code: "short" }).success).toBe(false);
  expect(change.safeParse({ action: "subscribe", code: "a".repeat(32) }).success).toBe(false);
  expect(change.parse({ action: "unsubscribe", code: "A".repeat(32) }).code).toBe("a".repeat(32));
});
