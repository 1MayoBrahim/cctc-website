import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["", "/en"].flatMap((prefix) =>
  [
    "",
    "/services",
    "/pages",
    "/contact",
    "/confidentialite",
    "/faire-un-don",
    "/infolettre",
    "/devenir-benevole",
    "/connexion",
    "/inscription",
    "/mot-de-passe",
    "/devenir-membre",
    "/qui-sommes-nous",
    "/qui-sommes-nous/mission",
    "/qui-sommes-nous/conseil-administration",
  ].map((page) => prefix + page || "/"),
)) {
  test(`@a11y ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute(
      "lang",
      path.startsWith("/en") ? "en-CA" : "fr-CA",
    );
    await expect(page.locator("h1")).toHaveCount(1);
    if (["/connexion", "/inscription", "/mot-de-passe"].some((route) => path.endsWith(route))) {
      await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
    } else
      expect(
        new URL((await page.locator("link[rel=canonical]").getAttribute("href")) ?? "").pathname,
      ).toBe(path);
    await page.keyboard.press("Tab");
    await expect(page.locator('a[href="#main"]')).toBeFocused();
    const skipScan = await new AxeBuilder({ page }).withRules(["target-size"]).analyze();
    expect(skipScan.violations).toEqual([]);
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 850 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}
