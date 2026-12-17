import { expect, it } from "vitest";
import { homeRecord, homepage } from "./homepage";
it("clears every override when restoring defaults", () => {
  expect(Object.values(homeRecord(homepage.parse({ title: "  ", lead: null })))).toEqual(
    Array(6).fill(null),
  );
});
it("allows paired local links only", () => {
  for (const featured_path of [
    "//example.com",
    "/\\example.com",
    "javascript:void(0)",
    "/a b",
    "",
  ]) {
    expect(homepage.safeParse({ featured_title: "Read", featured_path }).success).toBe(false);
  }
  expect(homepage.safeParse({ featured_path: "/en/services" }).success).toBe(false);
  expect(
    homepage.safeParse({ featured_title: "Read", featured_path: "/en/services#help" }).success,
  ).toBe(true);
});
it("rejects arbitrary photo paths and long headlines", () => {
  expect(homepage.safeParse({ image_id: "/private.png" }).success).toBe(false);
  expect(homepage.safeParse({ title: "a".repeat(141) }).success).toBe(false);
});
