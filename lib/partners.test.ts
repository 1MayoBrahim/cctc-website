import { expect, test } from "vitest";
import { partnerInput, website } from "./partners";
test("partner links allow only HTTPS websites without credentials", () => {
  expect(website.safeParse("https://example.test/about").success).toBe(true);
  for (const url of [
    "javascript:alert(1)",
    "http://example.test",
    "https://example.test@other.test",
    "https://example.test/\\abc",
    "https://example.test/ text",
  ]) {
    expect(website.safeParse(url).success).toBe(false);
  }
});
test("partner forms constrain status, categories and editable columns", () => {
  const input = {
    name: " Partner ",
    name_en: "",
    kind: "sponsor",
    status: "draft",
    order_index: "2",
    url: "",
  };
  expect(partnerInput.parse({ ...input, logo_media_id: "arbitrary" })).toEqual({
    ...input,
    name: "Partner",
    order_index: 2,
    name_en: null,
    url: null,
  });
  for (const change of [
    { status: "unknown" },
    { kind: "other" },
    { order_index: "1.5" },
    { name: "  " },
  ]) {
    expect(partnerInput.safeParse({ ...input, ...change }).success).toBe(false);
  }
});
