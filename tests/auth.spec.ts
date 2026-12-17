import { createServer } from "node:http";
import { expect, test } from "@playwright/test";
import { serveEditorial } from "./editorial-fixtures";

const user = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "member@example.test",
  email_confirmed_at: "2025-01-01T00:00:00Z",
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
let role = "member";
let closed = false;
let reviewedVolunteer = false;
let reviewedMember = false;
let volunteered = false;
const auth = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");

  if (req.url?.startsWith("/rest/v1/events?") || req.url?.startsWith("/rest/v1/posts?"))
    return serveEditorial(req, res);
  if (
    req.headers.apikey === "fixture-service" &&
    req.url === "/rest/v1/contact_requests" &&
    req.method === "POST"
  ) {
    let body = "";
    for await (const part of req) body += part;
    const data = JSON.parse(body);
    res
      .writeHead(data.kind === "assistance" && data.message === "Language classes" ? 201 : 400)
      .end();
    return;
  }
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
    const row = {
      id: "00000000-0000-4000-8000-000000000022",
      created_at: "2025-01-01T00:00:00Z",
      profiles: { email: "test@example.test", full_name: "Example" },
      membership_year: 2026,
    };
    if (req.url.startsWith("/rest/v1/profiles?")) {
      res.end(JSON.stringify([{ role }]));
      return;
    }
    if (req.url.startsWith("/rest/v1/contact_requests?")) {
      if (req.method === "PATCH") {
        closed = true;
        res.end(JSON.stringify({ id: row.id }));
        return;
      }
      res.end(
        JSON.stringify([
          { ...row, full_name: "Test applicant", message: "Private fixture", kind: "assistance" },
        ]),
      );
      return;
    }

    if (req.url === "/rest/v1/rpc/review_volunteer") {
      let body = "";
      for await (const part of req) body += part;
      reviewedVolunteer = JSON.parse(body).decision === "approved";
      res.writeHead(204).end();
      return;
    }
    if (req.url.startsWith("/rest/v1/members?") && req.method === "PATCH") {
      let body = "";
      for await (const part of req) body += part;
      reviewedMember = JSON.parse(body).status === "active";
      res.end(JSON.stringify({ id: row.id }));
      return;
    }
    if (req.url.includes("profiles") && req.url.includes("pending")) {
      res.end(
        JSON.stringify(
          req.url.includes("/volunteers")
            ? [{ ...row, skills: ["tutoring"], availability: { period: "weekend" } }]
            : [row],
        ),
      );
      return;
    }
    if (
      req.url.startsWith("/rest/v1/volunteers") ||
      req.url === "/rest/v1/rpc/apply_to_volunteer"
    ) {
      if (req.method === "POST") {
        volunteered = true;
        res.writeHead(201).end();
        return;
      }
      res.end(JSON.stringify(volunteered ? [{ status: "pending" }] : []));
      return;
    }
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

test("public assistance form", async ({ page }) => {
  await page.goto("/en/contact");
  await page.getByLabel("Reason for contacting us").selectOption("assistance");
  await page.getByLabel("Full name").fill("Test Applicant");
  await page.getByLabel("Email address").fill(user.email);
  await page.locator("textarea").fill("Language classes");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText(/Your request has been received/)).toBeVisible();
});
test("news and event publication filters and article rendering", async ({ page }) => {
  for (const [path, title] of [
    ["/en/blog", "Community update"],
    ["/en/evenements", "Reading workshop"],
  ] as const) {
    await page.goto(path);
    await page
      .getByRole("link", { name: new RegExp(title) })
      .first()
      .click();
    await expect(page.locator("h1")).toHaveText(title);
    if (path.endsWith("blog")) {
      await expect(page.getByText(/window.injected/)).toBeVisible();
      expect(await page.evaluate(() => "injected" in window)).toBe(false);
    }
    await page.goto(`${path}/offline`);
    await expect(page.getByText(/temporarily unavailable/)).toBeVisible();
  }
});
test("volunteer status and role-dependent Studio inbox", async ({ page }) => {
  await page.goto("/en/connexion");
  await page.getByLabel("Email address").fill(user.email);
  await page.getByLabel("Password").fill("fictional-test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(user.email)).toBeVisible();
  await page.goto("/en/devenir-benevole");
  await page.getByLabel("Tutoring").check();
  await page.getByLabel("Availability").selectOption("weekend");
  await page.locator('[name="consent"]').check();
  await page.getByRole("button", { name: "Submit application" }).click();
  await expect(page.getByText(/volunteer application is under review/)).toBeVisible();
  expect((await page.request.get("/en/studio")).status()).toBe(403);
  role = "staff";
  await page.goto("/en/studio");
  await expect(page.getByRole("heading", { name: "Volunteering" })).toBeVisible();
  await expect(page.getByText("Private fixture")).toHaveCount(0);

  await page
    .locator("section")
    .filter({ hasText: "Membership" })
    .getByRole("button", { name: "Approve" })
    .click();
  await expect.poll(() => reviewedMember).toBe(true);
  await expect(page.getByText("Status updated.")).toBeVisible();
  await page
    .locator("section")
    .filter({ hasText: "Volunteering" })
    .getByRole("button", { name: "Approve" })
    .click();
  await expect.poll(() => reviewedVolunteer).toBe(true);
  role = "admin";
  await page.reload();
  await page.getByText(/Test applicant/).click();
  await page.getByRole("button", { name: "Close request" }).click();
  await expect.poll(() => closed).toBe(true);
  await expect(page.getByText("Status updated.")).toBeVisible();
  role = "member";
});
