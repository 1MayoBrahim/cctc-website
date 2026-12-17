import { describe, expect, it } from "vitest";
import { block, pageBlocks, simplePageBlocks } from "./catalog";

describe("block schema", () => {
  it("accepts a prose block", () => {
    const result = block.safeParse({ type: "prose", text: "Bonjour." });
    expect(result.success).toBe(true);
  });

  it("rejects an unknown type", () => {
    const result = block.safeParse({ type: "carousel", items: [] });
    expect(result.success).toBe(false);
  });

  it("rejects a prose block with extra properties", () => {
    const result = block.safeParse({ type: "prose", text: "Bonjour.", html: "<i>x</i>" });
    expect(result.success).toBe(false);
  });

  it("accepts a heading with level 2 or 3 only", () => {
    expect(block.safeParse({ type: "heading", level: 2, text: "Section" }).success).toBe(true);
    expect(block.safeParse({ type: "heading", level: 3, text: "Sub" }).success).toBe(true);
    expect(block.safeParse({ type: "heading", level: 1, text: "No" }).success).toBe(false);
  });

  it("accepts a callout with a known tone", () => {
    expect(
      block.safeParse({ type: "callout", tone: "info", title: "Avis", body: "Détails." }).success,
    ).toBe(true);
    expect(
      block.safeParse({ type: "callout", tone: "danger", title: "x", body: "y" }).success,
    ).toBe(false);
  });

  it("rejects linkGrid items with a javascript: url", () => {
    const result = block.safeParse({
      type: "linkGrid",
      items: [{ title: "Lien", href: "javascript:alert(1)" }],
    });
    expect(result.success).toBe(false);
  });

  it("accepts linkGrid items with relative and https hrefs", () => {
    const result = block.safeParse({
      type: "linkGrid",
      items: [
        { title: "Service", href: "/services" },
        { title: "Portail", description: "Vers un partenaire", href: "https://example.org" },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects ambiguous and incomplete media addresses", () => {
    for (const src of [
      "//example.test/img",
      "/\\example.test",
      "https://",
      "https://user@example.test",
    ]) {
      expect(block.safeParse({ type: "media", src, alt: "Photo" }).success).toBe(false);
    }
  });

  it("allows local image files only", () => {
    const media = { type: "media", alt: "Logo" };
    expect(block.safeParse({ ...media, src: "/brand/cctc.png" }).success).toBe(true);
    for (const src of ["https://example.org/image.png", "/api/action", "/../image.png"]) {
      expect(block.safeParse({ ...media, src }).success).toBe(false);
    }
  });

  it("rejects media with an inline data url", () => {
    const result = block.safeParse({
      type: "media",
      src: "data:image/png;base64,AAAA",
      alt: "x",
    });
    expect(result.success).toBe(false);
  });

  it("requires at least one block and caps at 40", () => {
    expect(pageBlocks.safeParse([]).success).toBe(false);
    const forty = Array.from({ length: 40 }, () => ({ type: "prose", text: "x" }));
    expect(pageBlocks.safeParse(forty).success).toBe(true);
    expect(pageBlocks.safeParse([...forty, { type: "prose", text: "x" }]).success).toBe(false);
  });

  it("simplePageBlocks accepts a single prose block", () => {
    expect(simplePageBlocks.safeParse([{ type: "prose", text: "x" }]).success).toBe(true);
  });

  it("simplePageBlocks rejects a rich page", () => {
    const rich = [
      { type: "prose", text: "x" },
      { type: "heading", level: 2, text: "y" },
    ];
    expect(simplePageBlocks.safeParse(rich).success).toBe(false);
    expect(pageBlocks.safeParse(rich).success).toBe(true);
  });
});
