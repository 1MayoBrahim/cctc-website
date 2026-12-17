import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

test("member registration, pending application and password recovery", async ({
  page,
  request,
}) => {
  const email = `member-${randomUUID()}@example.test`;
  const password = randomUUID();
  const replacement = randomUUID();
  const seen = new Set<string>();
  async function nextCode() {
    const api = "http://127.0.0.1:58424/api/v1";
    let code = "";
    await expect
      .poll(
        async () => {
          const { messages } = await (await request.get(`${api}/messages`)).json();
          for (const message of messages) {
            if (seen.has(message.ID) || message.To[0]?.Address !== email) continue;
            const mail = await (await request.get(`${api}/message/${message.ID}`)).json();
            code = mail.HTML.match(/<strong>(\d{6})<\/strong>/)?.[1] ?? "";
            if (code) seen.add(message.ID);
            break;
          }
          return Boolean(code);
        },
        { timeout: 15000 },
      )
      .toBe(true);
    return code;
  }
  const click = (name: string) => page.getByRole("button", { name, exact: true }).click();
  const address = () => page.getByLabel("Email address").fill(email);
  const verify = async (code: string) => {
    await page.getByLabel("Email verification code").fill(code);
    await address();
  };
  await page.goto("/en/inscription");
  await address();
  await page.getByLabel(/Password/).fill(password);
  await click("Create an account");
  await verify(await nextCode());
  await click("Verify email");
  await page.getByLabel("Full name").fill("Test Member");
  await page.getByRole("checkbox").check();
  await click("Submit application");
  const pending = page.getByText("Your membership application is under review.");
  await expect(pending).toBeVisible();
  await click("Sign out");
  await expect(page).toHaveURL(/\/en\/connexion$/);
  await page.goto("/en/mot-de-passe");
  await address();
  await click("Request a code");
  const code = await nextCode();
  for (const token of [code === "000000" ? "111111" : "000000", code]) {
    await verify(token);
    await page.getByLabel(/Password/).fill(replacement);
    await click("Save new password");
    if (token !== code) await expect(page.getByText(/Unable to complete/)).toBeVisible();
  }
  await expect(page.getByText(/Password updated/)).toBeVisible();
  for (const value of [password, replacement]) {
    await address();
    await page.getByLabel("Password").fill(value);
    await click("Sign in");
    if (value === password) await expect(page.getByText(/Unable to sign in/)).toBeVisible();
  }
  await expect(pending).toBeVisible();
  await page.reload();
  await expect(pending).toBeVisible();
  await click("Sign out");
  await expect(page).toHaveURL(/\/en\/connexion$/);
  await page.goto("/compte");
  await expect(page).toHaveURL(/\/connexion$/);
});
