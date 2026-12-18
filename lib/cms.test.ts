import { expect, it } from "vitest";
import { submission, toInstant, version } from "./cms";

const post = {
  kind: "posts",
  title: "Rentrée",
  locale: "fr",
  slug: "rentrée-2027",
  status: "draft",
  body_mdx: "",
  excerpt: "",
};
const event = {
  kind: "events",
  slug: "lecture",
  title_fr: "Atelier",
  title_en: "",
  description_fr: "",
  description_en: "",
  starts_at: "2027-01-02T10:00",
  ends_at: "2027-01-02T11:00",
  status: "published",
  location: "",
};
it("accepts partial drafts but requires text to publish news", () => {
  expect(submission.safeParse(post).success).toBe(true);
  expect(submission.safeParse({ ...post, status: "published" }).success).toBe(false);
  const result = submission.parse({
    ...post,
    status: "published",
    body_mdx: "Texte",
    author_profile_id: "foreign",
  });
  expect(result).not.toHaveProperty("author_profile_id");
});
it("rejects invalid slugs, unsupported actions and malformed edit versions", () => {
  for (const overrides of [
    { slug: "../abc" },
    { status: "deleted" },
    { kind: "profiles" },
    { locale: "es" },
    { title: " " },
  ])
    expect(submission.safeParse({ ...post, ...overrides }).success).toBe(false);
  expect(version.safeParse({ id: "bad", updated_at: "yesterday" }).success).toBe(false);
});
it("converts winter and summer Montréal times and rejects ambiguous or invalid hours", () => {
  expect(toInstant("2027-01-02T10:00")).toBe("2027-01-02T15:00:00.000Z");
  expect(toInstant("2027-07-02T10:00")).toBe("2027-07-02T14:00:00.000Z");
  for (const local of ["2027-03-14T02:30", "2027-11-07T01:30", "2027-02-30T10:00", "bad"])
    expect(toInstant(local)).toBeNull();
});
it("rejects non-positive durations and normalizes optional fields", () => {
  expect(submission.parse(event)).toMatchObject({
    title_en: null,
    location: null,
    starts_at: "2027-01-02T15:00:00.000Z",
  });
  expect(submission.safeParse({ ...event, ends_at: event.starts_at }).success).toBe(false);
});

it("validates optional article category and featured image references", () => {
  expect(submission.parse({ ...post, category_id: "", featured_image_id: "" })).toMatchObject({
    category_id: null,
    featured_image_id: null,
  });
  for (const field of ["category_id", "featured_image_id"])
    expect(submission.safeParse({ ...post, [field]: "invalid" }).success).toBe(false);
});
