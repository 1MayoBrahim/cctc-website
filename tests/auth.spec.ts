import { createServer } from "node:http";
import { expect, test } from "@playwright/test";

const user = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "member@example.test",
  role: "authenticated",
  app_metadata: {},
  user_metadata: {},
};
let applied = false;
const session = {
  access_token: "local-access",
  refresh_token: "local-refresh",
  expires_in: 3600,
  token_type: "bearer",
  user,
};
const auth = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  if (req.url?.startsWith("/auth/v1/token?grant_type=password")) {
    let body = "";
    for await (const part of req) body += part;
    if (JSON.parse(body).email === user.email) {
      res.end(
        JSON.stringify({
          access_token: "local-access",
          refresh_token: "local-refresh",
          expires_in: 3600,
          token_type: "bearer",
          user,
        }),
      );
      return;
    }
  }

  if (req.url === "/auth/v1/signup" || req.url === "/auth/v1/recover") {
    res.end(JSON.stringify(user));
    return;
  }
  if (req.url === "/auth/v1/verify") {
    let body = "";
    for await (const part of req) body += part;
    if (JSON.parse(body).token === "123456") {
      res.end(JSON.stringify(session));
      return;
    }
  }
  if (req.headers.authorization === "Bearer local-access" && req.url?.startsWith("/rest/v1/")) {
    if (req.url.startsWith("/rest/v1/members?")) {
      res.end(JSON.stringify(applied ? [{ status: "pending" }] : []));
      return;
    }
    if (req.url === "/rest/v1/rpc/apply_for_membership") {
      let payload = "";
      for await (const part of req) payload += part;
      const args = JSON.parse(payload);
      if (args.consent_given !== true || args.applicant_name !== "Test Member") {
        res.writeHead(400).end();
        return;
      }
      applied = true;
      res.writeHead(204).end();
      return;
    }
  }
  if (req.headers.authorization === "Bearer local-access") {
    if (req.url === "/auth/v1/user") {
      res.end(JSON.stringify(user));
      return;
    }
    if (req.url?.startsWith("/auth/v1/logout")) {
      res.writeHead(204).end();
      return;
    }
  }
  res.writeHead(400).end(JSON.stringify({ message: "Invalid login credentials" }));
});
test.beforeAll(async () => {
  await new Promise<void>((resolve, reject) =>
    auth.once("error", reject).listen(3179, "127.0.0.1", resolve),
  );
});
test.afterAll(() => {
  auth.close();
});
test("existing account session and local sign-out", async ({ page }) => {
  await page.goto("/en/compte?next=https://example.test");
  await expect(page).toHaveURL(/\/en\/connexion$/);
  await page.getByLabel("Email address").fill("unknown@example.test");
  await page.getByLabel("Password").fill("fictional-test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(/Unable to sign in/)).toBeVisible();
  await page.getByLabel("Email address").fill(user.email);
  await page.getByLabel("Password").fill("fictional-test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(user.email)).toBeVisible();
  await page.reload();
  await expect(page.getByText(user.email)).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/en\/connexion$/);
  await page.goto("/compte");
  await expect(page).toHaveURL(/\/connexion$/);
});

test("verified application stays pending", async ({ page }) => {
  await page.goto("/en/inscription");
  await page.getByLabel("Email address").fill(user.email);
  await page.getByLabel(/Password/).fill("sample-long-password");
  await page.getByRole("button", { name: "Create an account" }).click();
  await page.getByLabel("Email verification code").fill("123456");
  await page.getByLabel("Email address").fill(user.email);
  await page.getByRole("button", { name: "Verify email" }).click();
  await page.getByLabel("Full name").fill("Test Member");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Submit application" }).click();
  await expect(page.getByText("Your membership application is under review.")).toBeVisible();
});
test("password recovery requires a valid code", async ({ page }) => {
  await page.goto("/en/mot-de-passe");
  await page.getByLabel("Email address").fill(user.email);
  await page.getByRole("button", { name: "Request a code" }).click();
  for (const code of ["000000", "123456"]) {
    await page.getByLabel("Email verification code").fill(code);
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel(/Password/).fill("new-sample-password");
    await page.getByRole("button", { name: "Save new password" }).click();
    if (code === "000000") await expect(page.getByText(/Unable to complete/)).toBeVisible();
  }
  await expect(page.getByText(/Password updated/)).toBeVisible();
});
