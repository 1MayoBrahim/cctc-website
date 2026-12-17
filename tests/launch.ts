import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

export function launchChecks() {
  test("preview indexing, private pages and response headers", async ({ request, baseURL }) => {
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toMatch(/^Disallow: \/$/m);
    const map = await request.get("/sitemap.xml");
    expect(map.ok()).toBe(true);
    const urls = Array.from(
      (await map.text()).matchAll(/<loc>(.*?)<\/loc>/g),
      (m) => new URL(m[1] ?? ""),
    );
    expect(urls.length).toBeGreaterThanOrEqual(32);
    for (const url of urls) {
      expect(url.origin).toBe(baseURL);
      expect(url.pathname).not.toMatch(
        /^\/(en\/)?(studio|compte|connexion|mot-de-passe|inscription)(\/|$)/,
      );
    }
    for (const path of ["/", "/en", "/compte", "/en/studio"]) {
      const response = await request.get(path, { maxRedirects: 0 });
      const headers = response.headers();
      expect(headers["x-robots-tag"]).toContain("noindex");
      expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
      expect(headers["x-content-type-options"]).toBe("nosniff");
      if (path === "/compte" || path === "/en/studio") {
        expect(response.status()).toBe(303);
        expect(headers["cache-control"]).toContain("no-store");
      }
    }
  });

  test("report legacy destinations and homepage script budget", async ({
    page,
    request,
    baseURL,
  }) => {
    test.setTimeout(120000);
    const manifest = JSON.parse(readFileSync(".next/routes-manifest.json", "utf8"));
    const broken: string[] = [];
    for (const rule of manifest.redirects) {
      if (rule.internal) continue;
      const path = rule.source.replace(":slug", "sample");
      const response = await request.get(path);
      if (!response.ok())
        broken.push(`${path} -> ${new URL(response.url()).pathname} ${response.status()}`);
    }
    expect(broken).toEqual([]);
    for (const [source, target] of [
      ["/notre-histoire", "/qui-sommes-nous/histoire"],
      ["/faqs", "/faq"],
      ["/about-us", "/en/qui-sommes-nous"],
      ["/contact-us", "/en/contact"],
      ["/become-a-volunteer", "/en/devenir-benevole"],
      ["/soutien-aux-familles", "/services#family"],
      ["/programmes-educatifs", "/services#youth"],
      ["/initiatives-sociales-et-culturelles", "/services#culture"],
      ["/accompagnement-a-lintegration-culturelle", "/services#arrival"],
      ["/amelioration-des-conditions-de-vie", "/services#wellness"],
    ] as const) {
      await page.goto(source);
      await expect(page).toHaveURL(new URL(target, baseURL).href);
      const hash = new URL(page.url()).hash;
      if (hash) await expect(page.locator(hash)).toBeVisible();
    }
    for (const path of ["/", "/en"]) {
      await page.goto(path);
      for (const selector of ["header img", "main img[src*='performance']"]) {
        const image = page.locator(selector).first();
        await expect(image).toBeVisible();
        await expect
          .poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth))
          .toBeGreaterThan(0);
      }
      const urls = await page
        .locator("script[src]")
        .evaluateAll((nodes) => nodes.map((n) => (n as HTMLScriptElement).src));
      let bytes = 0;
      for (const url of new Set(urls)) {
        expect(new URL(url).origin).toBe(baseURL);
        const res = await request.get(url);
        expect(res.ok()).toBe(true);
        bytes += gzipSync(await res.body()).length;
      }
      process.stdout.write(`${path} initial script gzip bytes: ${bytes}\n`);
      expect.soft(bytes).toBeLessThan(150_000);
    }
  });
}
