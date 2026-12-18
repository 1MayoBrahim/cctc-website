import { randomUUID } from "node:crypto";
import { type Page, expect, test } from "@playwright/test";
import sharp from "sharp";
import { localAccounts } from "./accounts";

test("admin publishes a page with private storage and withdraws the image", async ({
  page,
  request,
  browser,
  baseURL,
}) => {
  const { account, seed } = localAccounts();
  const admin = await account("admin");
  const staff = await account("staff");
  async function login(tab: Page, user: typeof admin) {
    await tab.goto("/en/connexion");
    await tab.getByLabel("Email address").fill(user.email);
    await tab.getByLabel("Password").fill(user.password);
    await tab.getByRole("button", { name: "Sign in" }).click();
    await expect(tab).toHaveURL(/\/en\/compte$/);
  }
  await login(page, admin);
  const title = `Sample ${randomUUID()}`;
  const slug = `photo-${randomUUID()}`;
  const alt = "Orange square";
  const buffer = await sharp({
    create: { width: 320, height: 320, channels: 3, background: "#de7114" },
  })
    .png()
    .withMetadata()
    .toBuffer();
  const upload = (tab: Page) =>
    tab.request.post("/api/studio/media", {
      headers: { origin: String(baseURL) },
      maxRedirects: 0,
      multipart: {
        locale: "en",
        title,
        folder: "review",
        alt_fr: "Carre orange",
        alt_en: alt,
        published: "on",
        file: { name: "synthetic-private.png", mimeType: "image/png", buffer },
      },
    });
  const reviewer = await browser.newPage();
  try {
    await login(reviewer, staff);
    expect((await upload(reviewer)).status()).toBe(403);
    const result = await upload(page);
    expect(result.headers().location).toMatch(/medias\?saved=1/);
    const { data: asset } = await admin.api
      .from("studio_media")
      .select("id")
      .eq("title", title)
      .single()
      .throwOnError();
    const path = `${asset.id}.webp`;
    const stored = await seed.storage.from("studio-media").download(path);
    expect(stored.error).toBeNull();
    if (!stored.data) throw Error("Missing uploaded object");
    const metadata = await sharp(Buffer.from(await stored.data.arrayBuffer())).metadata();
    expect(metadata.format).toBe("webp");
    expect(metadata.exif).toBeUndefined();
    expect((await staff.api.storage.from("studio-media").download(path)).data).toBeNull();
    await page.goto("/en/studio/pages-avancees");
    await page.getByRole("button", { name: "Add image" }).click();
    await page.getByRole("button", { name: "Choose from library" }).click();
    await page.getByRole("button", { name: new RegExp(title) }).click();
    await expect(page.getByRole("textbox", { name: "Alternative text" })).toHaveValue(alt);
    await page.locator("[name=slug]").fill(slug);
    await page.locator("[name=title]").fill("Photo page");
    await page.locator("[name=status]").selectOption("draft");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page).toHaveURL(/saved=1/);
    const guest = await browser.newPage();
    try {
      const url = `/en/pages/${slug}`;
      const editor = page.url().replace("&saved=1", "");
      const checkHidden = async () => {
        const response = await guest.goto(url);
        expect(response?.status()).toBe(404);
        await expect(guest.getByRole("heading", { name: "Photo page" })).toHaveCount(0);
      };
      const save = async (status: string) => {
        await page.goto(editor);
        await page.locator("[name=status]").selectOption(status);
        await page.getByRole("button", { name: "Save", exact: true }).click();
        await expect(page).toHaveURL(/saved=1/);
      };
      await checkHidden();
      await save("published");
      await guest.goto(url);
      const image = guest.getByAltText(alt);
      await expect(image).toBeVisible();
      const src = await image.getAttribute("src");
      if (!src) throw Error("Missing image source");
      expect((await request.get(src)).status()).toBe(200);
      await reviewer.goto("/en/studio/contenu?kind=posts&edit=new");
      await reviewer.locator("[name=slug]").fill(slug);
      await reviewer.locator("[name=title]").fill("Our cultural bulletin");
      await reviewer
        .locator("[name=category_id]")
        .selectOption({ label: "Culture" }, { timeout: 5000 });
      await reviewer.getByRole("button", { name: "Choose from library" }).click();
      await reviewer.getByRole("button", { name: new RegExp(title) }).click({ timeout: 5000 });
      await reviewer.locator("[name=body_mdx]").fill("First paragraph.\n\nSecond paragraph.");
      await reviewer.getByRole("button", { name: "Publish now" }).click();
      await expect(reviewer).toHaveURL(/saved=1/);
      const blog = await browser.newPage();
      await blog.goto("/en/blog?category=education");
      await expect(blog.getByText("Our cultural bulletin")).toHaveCount(0);
      await blog.getByRole("link", { name: "Culture", exact: true }).click({ timeout: 5000 });
      await expect(blog.getByAltText(alt)).toBeVisible();
      await blog.getByRole("heading", { name: "Our cultural bulletin" }).click();
      await expect(blog.getByText("Second paragraph.", { exact: true })).toBeVisible();
      await expect(blog.getByAltText(alt)).toBeVisible();
      await page.goto("/en/studio/medias");
      const item = page.locator("li").filter({ hasText: title });
      await item.locator("summary").click();
      await item.getByRole("checkbox", { name: /Publish this image/ }).uncheck();
      await item.getByRole("button", { name: "Save changes" }).click();
      await expect(page).toHaveURL(/saved=1/);
      expect((await request.get(src)).status()).toBe(404);
      expect((await reviewer.request.get(src)).status()).toBe(404);
      await blog.reload();
      await expect(blog.getByAltText(alt)).toHaveCount(0);
      await expect(blog.getByText("Second paragraph.", { exact: true })).toBeVisible();
      await blog.close();
      await guest.reload();
      await expect(guest.getByRole("heading", { name: "Photo page" })).toBeVisible();
      await expect(image).toHaveCount(0);
      await save("archived");
      await checkHidden();
    } finally {
      await guest.close();
    }
  } finally {
    await reviewer.close();
  }
});
