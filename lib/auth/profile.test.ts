import { expect, it } from "vitest";
import { profileInput } from "./profile";
const input = { full_name: "  Amélie Noël  ", phone: "", locale: "fr" };
it("trims names and omits privileged fields", () => {
  expect(profileInput.parse({ ...input, id: "other", role: "admin", email: "x" })).toEqual({
    full_name: "Amélie Noël",
    phone: null,
    locale: "fr",
  });
});
it("accepts formatted numbers and rejects invalid profile data", () => {
  expect(profileInput.safeParse({ ...input, phone: "+1 (514) 555-0100" }).success).toBe(true);
  for (const change of [
    { phone: "abc" },
    { phone: "123" },
    { full_name: " " },
    { full_name: "A\nB" },
    { locale: "xx" },
  ])
    expect(profileInput.safeParse({ ...input, ...change }).success).toBe(false);
});
