import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { serveEditorial } from "./editorial-fixtures";
import { launchChecks } from "./launch";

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
let partner: Record<string, unknown> | undefined;
let published = false;
let role = "member";
let closed = false;
let reviewedVolunteer = false;
let reviewedMember = false;
let volunteered = false;
const volunteerId = "00000000-0000-4000-8000-000000000081";
const shiftId = "00000000-0000-4000-8000-000000000082";
let shift: Record<string, unknown> | undefined;
const notificationId = "00000000-0000-4000-8000-000000000083";
let failRead = false;
let notificationReadAt: string | null = null;
const initialProfile = {
  full_name: "Sample Member",
  phone: "",
  locale: "fr",
  updated_at: "2026-01-01T00:00:00Z",
};
let profile = initialProfile;
let advancedPage: Record<string, unknown> | undefined;
let media: Record<string, unknown> | undefined;
const images = new Map<string, Buffer>();
const homepages = new Map<string, Record<string, unknown>>();
const auth = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");

  const { pathname: path, searchParams } = new URL(req.url ?? "/", "http://localhost");
  if (path === "/rest/v1/post_categories") {
    res.end(
      JSON.stringify([
        {
          id: "10000000-0000-4000-8000-000000000001",
          slug: "culture",
          name_fr: "Culture",
          name_en: "Culture",
        },
      ]),
    );
    return;
  }
  if (path === "/rest/v1/homepage") {
    const locale = searchParams.get("locale")?.replace(/^eq\./, "");
    const current = locale ? homepages.get(locale) : undefined;
    if (req.method === "GET") {
      res.end(JSON.stringify(locale ? (current ? [current] : []) : [...homepages.values()]));
      return;
    }
    if (role === "admin" && (req.method === "POST" || req.method === "PATCH")) {
      let body = "";
      for await (const chunk of req) body += chunk;
      const payload = JSON.parse(body);
      const fields = Array.isArray(payload) ? payload[0] : payload;
      if (
        req.method === "PATCH" &&
        (!current ||
          (searchParams.has("updated_at") &&
            searchParams.get("updated_at") !== `eq.${current.updated_at}`))
      ) {
        res.end("[]");
        return;
      }
      const row = {
        ...current,
        ...fields,
        locale: locale ?? fields.locale,
        updated_at: new Date().toISOString(),
      };
      homepages.set(row.locale, row);
      res.writeHead(req.method === "POST" ? 201 : 200).end(JSON.stringify([row]));
      return;
    }
    res.writeHead(403).end();
    return;
  }
  const object = path.match(
    /^\/storage\/v1\/object\/(?:authenticated\/)?studio-media\/([a-f0-9-]+)\.webp$/i,
  );
  const imageId = object?.[1];
  if (imageId && req.headers.authorization === "Bearer fixture-service") {
    if (req.method === "POST") {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(chunk);
      const bytes = Buffer.concat(chunks);
      if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") {
        res.writeHead(400).end();
        return;
      }
      images.set(imageId, bytes);
      res.end(JSON.stringify({ Key: `studio-media/${imageId}.webp`, Id: imageId }));
      return;
    }
    if (req.method === "GET" && images.has(imageId)) {
      res.writeHead(200, { "Content-Type": "image/webp" }).end(images.get(imageId));
      return;
    }
    res.writeHead(404).end();
    return;
  }
  if (path === "/rest/v1/studio_media" && role === "admin" && req.method === "POST") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const payload = JSON.parse(body);
    media = Array.isArray(payload) ? payload[0] : payload;
    res.writeHead(201).end(JSON.stringify([media]));
    return;
  }
  if (path === "/rest/v1/studio_media" && req.method === "PATCH" && role === "admin" && media) {
    let body = "";
    for await (const chunk of req) body += chunk;
    media = { ...media, ...JSON.parse(body) };
    res.end(JSON.stringify([media]));
    return;
  }
  if (path === "/rest/v1/studio_media" && req.method === "GET") {
    const publishedOnly =
      new URL(req.url ?? "/", "http://localhost").searchParams.get("published") === "eq.true";
    res.end(
      JSON.stringify(
        media && (media.published || (!publishedOnly && role === "admin")) ? [media] : [],
      ),
    );
    return;
  }

  if (req.url === "/rest/v1/partners" && req.method === "POST" && role === "staff") {
    let body = "";
    for await (const chunk of req) body += chunk;
    partner = JSON.parse(body);
    res.writeHead(201).end();
    return;
  }
  if (req.url?.startsWith("/rest/v1/partners?")) {
    res.end(JSON.stringify(partner?.status === "published" ? [{ ...partner, id: user.id }] : []));
    return;
  }
  if (path === "/rest/v1/rpc/dashboard_giving" && req.method === "POST" && role === "admin") {
    res.end(
      JSON.stringify([
        { donation_count: 2, donation_cents: 12500, test_count: 1, test_cents: 3300 },
      ]),
    );
    return;
  }
  if (
    path === "/rest/v1/audit_log" &&
    role === "admin" &&
    searchParams.get("select") === "id,at,entity_type,action"
  ) {
    res.end(
      JSON.stringify([
        { id: 2, at: user.email_confirmed_at, entity_type: "partners", action: "insert" },
      ]),
    );
    return;
  }
  if (req.url?.startsWith("/rest/v1/audit_log?") && role === "admin" && !req.url.includes("diff")) {
    res.end(
      JSON.stringify([
        {
          id: 1,
          at: user.email_confirmed_at,
          actor_id: user.id,
          entity_type: "partners",
          entity_id: user.id,
          action: "insert",
        },
      ]),
    );
    return;
  }
  if (role === "staff" && req.url === "/rest/v1/posts" && req.method === "POST") {
    let body = "";
    for await (const part of req) body += part;
    const input = JSON.parse(body);
    published =
      input.status === "published" &&
      input.author_profile_id === user.id &&
      input.slug === "studio-test";
    res.writeHead(published ? 201 : 400).end();
    return;
  }
  if (
    role === "staff" &&
    req.url?.startsWith("/rest/v1/posts?") &&
    req.url.includes("updated_at")
  ) {
    res.end("[]");
    return;
  }
  if (req.url?.startsWith("/rest/v1/services?")) {
    res.end(JSON.stringify([{ slug: "welcome", title_fr: "Accueil", title_en: "Welcome" }]));
    return;
  }
  if (
    path === "/rest/v1/events" &&
    searchParams.get("select") === "slug,title_fr,title_en,starts_at" &&
    searchParams.get("status") === "eq.published" &&
    searchParams.get("published_at")?.startsWith("lte.") &&
    searchParams.get("starts_at")?.startsWith("gt.")
  ) {
    res.end(
      JSON.stringify([
        {
          slug: "atelier",
          title_fr: "Atelier",
          title_en: "Reading workshop",
          starts_at: "2099-01-06T14:00:00Z",
        },
      ]),
    );
    return;
  }
  if (req.url?.startsWith("/rest/v1/pages") && req.method === "POST" && role === "admin") {
    let body = "";
    for await (const chunk of req) body += chunk;
    const payload = JSON.parse(body);
    const row = Array.isArray(payload) ? payload[0] : payload;
    advancedPage = {
      ...row,
      id: "00000000-0000-4000-8000-000000000033",
      updated_at: "2026-12-17T00:00:00Z",
    };
    res.writeHead(201, { "Content-Type": "application/json" }).end(JSON.stringify([advancedPage]));
    return;
  }
  if (req.url?.startsWith("/rest/v1/pages?")) {
    res.end(JSON.stringify(advancedPage ? [advancedPage] : []));
    return;
  }
  if (
    req.headers.authorization === "Bearer local-access" &&
    ["/rest/v1/rpc/register_event", "/rest/v1/rpc/request_service"].includes(req.url ?? "")
  ) {
    let body = "";
    for await (const chunk of req) body += chunk;
    const data = JSON.parse(body);
    res
      .writeHead(
        data.consent_given && (data.event_slug === "atelier" || data.service_slug === "welcome")
          ? 204
          : 400,
      )
      .end();
    return;
  }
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

    if (req.url.startsWith("/rest/v1/service_intakes?")) {
      res.end(
        JSON.stringify(
          req.method === "PATCH"
            ? [{ id: row.id }]
            : [
                {
                  ...row,
                  status: "new",
                  submitted_at: row.created_at,
                  services: { title_en: "New request", title_fr: "Demande" },
                },
              ],
        ),
      );
      return;
    }
    if (path === "/rest/v1/rpc/my_volunteer_history") {
      res.end("[]");
      return;
    }
    const own = searchParams.get("profile_id") === `eq.${user.id}`;
    if (path === "/rest/v1/member_notifications" && req.method === "GET" && own) {
      const notification = {
        id: notificationId,
        kind: "shift_assigned",
        created_at: row.created_at,
        starts_at: "2099-01-06T14:00:00Z",
        read_at: notificationReadAt,
      };
      res.end(
        JSON.stringify(
          notificationReadAt && searchParams.get("read_at") === "is.null" ? [] : [notification],
        ),
      );
      return;
    }
    if (path === "/rest/v1/rpc/read_notification" && req.method === "POST") {
      let body = "";
      for await (const part of req) body += part;
      if (JSON.parse(body).notification_id !== notificationId) {
        res.writeHead(400).end();
        return;
      }
      if (failRead) {
        res.writeHead(400).end(JSON.stringify({ message: "Rejected" }));
        return;
      }
      notificationReadAt = new Date().toISOString();
      res.writeHead(204).end();
      return;
    }
    if (path === "/rest/v1/rpc/my_upcoming_reminders") {
      res.end(
        JSON.stringify([
          {
            kind: "event",
            title_fr: "Atelier local",
            title_en: "Local workshop",
            starts_at: new Date(Date.now() + 3600000).toISOString(),
          },
        ]),
      );
      return;
    }
    if (path === "/rest/v1/rpc/my_volunteer_minutes") {
      res.end("135");
      return;
    }
    if (
      path === "/rest/v1/volunteers" &&
      searchParams.get("status") === "eq.approved" &&
      searchParams.get("select") === "profile_id,profiles(full_name,email)" &&
      (role === "staff" || role === "admin")
    ) {
      res.end(JSON.stringify([{ profile_id: volunteerId, profiles: row.profiles }]));
      return;
    }
    if (path === "/rest/v1/volunteer_shifts") {
      if (req.method === "GET" && own) {
        res.end(
          JSON.stringify([
            {
              id: row.id,
              title: "Welcome desk",
              location: "Community hall",
              starts_at: "2025-03-03T14:00:00Z",
              ends_at: "2025-03-03T17:00:00Z",
              status: "attended",
              minutes: 135,
              updated_at: "2025-03-04T14:00:00Z",
            },
          ]),
        );
        return;
      }
      if (role !== "staff" && role !== "admin") {
        res.writeHead(403).end();
        return;
      }
      if (req.method === "GET") {
        res.end(JSON.stringify(shift ? [{ ...shift, profiles: row.profiles }] : []));
        return;
      }
      let body = "";
      for await (const part of req) body += part;
      const payload = JSON.parse(body);
      const fields = Array.isArray(payload) ? payload[0] : payload;
      if (req.method === "POST" && fields.profile_id === volunteerId) {
        shift = {
          status: "scheduled",
          minutes: 0,
          ...fields,
          id: shiftId,
          updated_at: new Date().toISOString(),
        };
        res.writeHead(201).end(JSON.stringify([{ id: shiftId }]));
        return;
      }
      if (
        req.method === "PATCH" &&
        shift &&
        searchParams.get("id") === `eq.${shiftId}` &&
        fields.status === "attended" &&
        fields.minutes === 135
      ) {
        shift = { ...shift, ...fields, updated_at: new Date().toISOString() };
        res.end(JSON.stringify([{ id: shiftId }]));
        return;
      }
      res.writeHead(400).end();
      return;
    }
    if (path === "/rest/v1/event_registrations" && own) {
      res.end(
        JSON.stringify([
          {
            id: row.id,
            created_at: row.created_at,
            status: "confirmed",
            events: {
              slug: "atelier",
              title_fr: "Atelier de lecture",
              title_en: "Reading workshop",
              starts_at: "2099-01-06T14:00:00Z",
              ends_at: "2099-01-06T16:00:00Z",
            },
          },
        ]),
      );
      return;
    }
    if (
      path === "/rest/v1/volunteers" &&
      own &&
      searchParams.get("select") === "status,created_at,skills,availability"
    ) {
      res.end(
        JSON.stringify([
          {
            status: "pending",
            created_at: row.created_at,
            skills: ["tutoring"],
            availability: { period: "weekend" },
          },
        ]),
      );
      return;
    }
    if (req.url.startsWith("/rest/v1/event_registrations?")) {
      res.end(
        JSON.stringify([{ ...row, events: { title_en: "Workshop", starts_at: row.created_at } }]),
      );
      return;
    }
    if (req.url.startsWith("/rest/v1/profiles?")) {
      const ownProfile = searchParams.get("id") === `eq.${user.id}`;
      if (req.method === "PATCH") {
        let body = "";
        for await (const part of req) body += part;
        const payload = JSON.parse(body);
        if (
          !ownProfile ||
          searchParams.get("updated_at") !== `eq.${profile.updated_at}` ||
          searchParams.get("select") !== "id" ||
          Object.keys(payload).sort().join(",") !== "full_name,locale,phone"
        ) {
          res.writeHead(400).end();
          return;
        }
        profile = { ...payload, updated_at: new Date().toISOString() };
        res.end(JSON.stringify([{ id: user.id }]));
        return;
      }
      if (ownProfile && searchParams.get("select") === "role,full_name,phone,locale,updated_at") {
        res.end(JSON.stringify([{ ...profile, role }]));
        return;
      }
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
launchChecks();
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

test("member marks notifications as read and sees localized upcoming reminders", async ({
  page,
}) => {
  try {
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/en\/compte$/);
    await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Next 24 hours" })).toBeVisible();
    await expect(page.getByText("Local workshop")).toBeVisible();
    const mark = page.getByRole("button", { name: "Mark as read" });
    failRead = true;
    await mark.click();
    await expect(page.getByText(/Could not mark this notification/)).toBeVisible();
    failRead = false;
    await mark.click();
    await expect.poll(() => notificationReadAt).not.toBeNull();
    await expect(mark).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Notifications" })).toBeVisible();
    await expect(mark).toHaveCount(0);
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/compte");
    await expect(page.getByText("Atelier local")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
  } finally {
    failRead = false;
    notificationReadAt = null;
  }
});

test("member reviews registrations and updates their profile", async ({ page }) => {
  try {
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/en\/compte$/);
    await expect(page.getByRole("heading", { name: "My event registrations" })).toBeVisible();
    await expect(page.getByText("Reading workshop")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Volunteering" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "My volunteer shifts" })).toBeVisible();
    await expect(page.getByText("Welcome desk")).toBeVisible();
    await expect(page.getByText("2 h 15 min").first()).toBeVisible();
    await page.getByText("Application history").click();
    await expect(page.getByText(/Application submitted/)).toBeVisible();
    await page.getByRole("button", { name: "Edit profile" }).click();
    await page.getByLabel("Full name").fill("Updated Member");
    await page.getByLabel("Phone (optional)").fill("5145550123");
    await page.getByLabel("Preferred language").selectOption("en");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page.getByText("Profile updated.")).toBeVisible();
    expect(profile).toMatchObject({
      full_name: "Updated Member",
      phone: "5145550123",
      locale: "en",
    });
    await page.reload();
    await expect(page.getByText("Updated Member").first()).toBeVisible();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/compte");
    await expect(page.getByText("Updated Member").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
  } finally {
    profile = initialProfile;
  }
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

test("public assistance form limits repeated requests and preserves the draft", async ({
  page,
}) => {
  for (let attempt = 1; attempt <= 4; attempt++) {
    await page.goto("/en/contact");
    await page.getByLabel("Reason for contacting us").selectOption("assistance");
    await page.getByLabel("Full name").fill("Test Applicant");
    await page.getByLabel("Email address").fill(user.email);
    await page.locator("textarea").fill("Language classes");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Send request" }).click();
    if (attempt < 4) await expect(page.getByText(/Your request has been received/)).toBeVisible();
    else {
      await expect(page.getByRole("alert").filter({ hasText: "Too many requests" })).toBeVisible();
      await expect(page.locator("textarea")).toHaveValue("Language classes");
    }
  }
});
test("news and event publication filters and article rendering", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("link", { name: /Reading workshop/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Community update/ })).toBeVisible();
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
test("staff schedules an approved volunteer and records attendance", async ({ page }) => {
  role = "staff";
  try {
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/en\/compte$/);
    await page.goto("/en/studio/benevolat");
    await page.locator("[name=profile_id]").selectOption(volunteerId);
    await page.locator("[name=title]").fill("Reading support");
    await page.locator("[name=location]").fill("Library");
    await page.locator("[name=starts_at]").fill("2025-03-03T09:00");
    await page.locator("[name=ends_at]").fill("2025-03-03T12:00");
    await page.getByRole("button", { name: "Schedule shift" }).click();
    await expect(page).toHaveURL(/saved=1/);
    await expect(page.getByText("Reading support")).toBeVisible();
    expect(shift).toMatchObject({
      profile_id: volunteerId,
      title: "Reading support",
      location: "Library",
    });
    await page.locator("[name=status]").selectOption("attended");
    await page.locator("[name=minutes]").fill("135");
    await page.getByRole("button", { name: "Save attendance" }).click();
    await expect.poll(() => shift).toMatchObject({ status: "attended", minutes: 135 });
    await page.reload();
    await expect(page.locator("[name=status]")).toHaveValue("attended");
    await expect(page.locator("[name=minutes]")).toHaveValue("135");
  } finally {
    role = "member";
    shift = undefined;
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
  const upcoming = page.getByRole("heading", { name: "Upcoming events", exact: true });
  const donations = page.getByRole("heading", { name: "Donations", exact: true });
  const recent = page.getByRole("heading", { name: "Recent activity", exact: true });
  await expect(upcoming).toBeVisible();
  await expect(page.getByText("Reading workshop")).toBeVisible();
  await expect(donations).toHaveCount(0);
  await expect(recent).toHaveCount(0);
  await expect(page.getByText("Test payments")).toHaveCount(0);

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
  await expect(upcoming).toBeVisible();
  await expect(page.getByText("Reading workshop")).toBeVisible();
  await expect(donations).toBeVisible();
  await expect(recent).toBeVisible();
  await expect(page.getByText("Test payments")).toBeVisible();
  await expect(page.getByText(/125\.00/)).toBeVisible();
  await expect(page.getByText(/33\.00/)).toBeVisible();
  await page.getByText(/Test applicant/).click();
  await page.getByRole("button", { name: "Close request" }).click();
  await expect.poll(() => closed).toBe(true);
  await expect(page.getByText("Status updated.")).toBeVisible();
  await page.goto("/en/studio/suivi");
  await page.getByRole("button", { name: "Review request" }).click();
  await expect(page.getByText("Status updated.")).toBeVisible();
  await page.getByRole("link", { name: "Event registrations" }).click();
  await expect(page.getByRole("heading", { name: "Workshop" })).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/studio");
  await expect(page.getByRole("heading", { name: "Dons", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  role = "member";
});

test("verified event and service booking with sign-in return", async ({ page }) => {
  await page.goto("/en/inscription-evenement?slug=atelier");
  await page.locator("main").getByRole("link", { name: "Sign in" }).click();
  await page.getByLabel("Email address").fill(user.email);
  await page.getByLabel("Password").fill("fictional-test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("select")).toHaveValue("atelier");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Confirm registration" }).click();
  await expect(page.getByText("Your registration is confirmed.")).toBeVisible();
  await page.goto("/en/demande-service?slug=welcome");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Request an email reply" }).click();
  await expect(page.getByText(/Your request is on file/)).toBeVisible();
});
test("blog Atom feed lists published posts for the active locale", async ({ request }) => {
  const response = await request.get("/en/blog/feed.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/application\/atom\+xml/);
  const body = await response.text();
  expect(body).toMatch(/^<\?xml version="1\.0" encoding="utf-8"\?>/);
  expect(body).toContain('xmlns="http://www.w3.org/2005/Atom"');
  expect(body).toContain('xml:lang="en"');
  expect(body).toContain("<title>News — CCTC</title>");
  expect(body).toMatch(/<title[^>]*>Community update<\/title>/);
  expect(body).toContain("/en/blog/bulletin</id>");
  expect(body.trim().endsWith("</feed>")).toBe(true);
});

test("events iCalendar feed lists upcoming published events", async ({ request }) => {
  const response = await request.get("/evenements/feed.ics");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/text\/calendar/);
  expect(response.headers()["content-disposition"]).toMatch(/filename="cctc-events\.ics"/);
  const body = await response.text();
  expect(body).toMatch(/^BEGIN:VCALENDAR\r\n/);
  expect(body).toContain("BEGIN:VEVENT");
  expect(body).toContain("UID:atelier@cctc-td.ca");
  expect(body).toContain("DTSTART:20990106T140000Z");
  expect(body).toContain("SUMMARY:Atelier de lecture");
  expect(body).toMatch(/\r\nEND:VCALENDAR\r\n$/);
});

test("event ICS download serves a VCALENDAR body for a published event", async ({ request }) => {
  expect((await request.get("/en/evenements/offline/ics")).status()).toBe(503);
  const response = await request.get("/en/evenements/atelier/ics");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/text\/calendar/);
  expect(response.headers()["content-disposition"]).toMatch(/filename="atelier\.ics"/);
  const body = await response.text();
  expect(body).toMatch(/^BEGIN:VCALENDAR\r\n/);
  expect(body).toContain("BEGIN:VEVENT");
  expect(body).toContain("DTSTART:20990106T140000Z");
  expect(body).toContain("DTEND:20990106T150000Z");
  expect(body).toContain("SUMMARY:Reading workshop");
  expect(body).toContain("LOCATION:Bibliothèque\\, Laval");
  expect(body).toMatch(/\r\nEND:VCALENDAR\r\n$/);
});

test("staging indexing and disabled payment endpoint", async ({ request }) => {
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  const map = await (await request.get("/sitemap.xml")).text();
  expect(map).toContain("/en/qui-sommes-nous");
  expect(map).not.toContain("/studio");
  expect((await request.post("/api/stripe/checkout")).status()).toBe(404);
});

test("staff publish an article through Studio", async ({ page }) => {
  role = "staff";
  await page.goto("/en/connexion");
  await page.getByLabel("Email address").fill(user.email);
  await page.getByLabel("Password").fill("fictional-test-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(user.email)).toBeVisible();
  await page.goto("/en/studio/contenu?kind=posts&edit=new");
  await page.locator("[name=slug]").fill("studio-test");
  await page.locator("[name=title]").fill("Community update");
  await page.locator("[name=body_mdx]").fill("Local test article");
  await page.getByRole("button", { name: "Publish now" }).click();
  await expect.poll(() => published).toBe(true);
  await expect(page).toHaveURL(/saved=1/);
  role = "member";
});

test("admin publishes a rich page through the block editor", async ({ page }) => {
  role = "admin";
  try {
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(user.email)).toBeVisible();

    await page.goto("/en/studio/pages-avancees");
    await expect(page.getByRole("heading", { name: "Advanced pages" })).toBeVisible();
    await page.locator("[name=slug]").fill("resources-advanced");
    await page.locator("[name=locale]").selectOption("en");
    await page.locator("[name=title]").fill("Advanced resource page");
    await page.locator("[name=status]").selectOption("published");
    const blocks = JSON.stringify(
      [
        { type: "heading", level: 2, text: "Welcome" },
        { type: "media", src: "/brand/cctc.png", alt: "Resource illustration" },
        { type: "prose", text: "This page is composed of validated blocks." },
        {
          type: "callout",
          tone: "info",
          title: "Need help?",
          body: "Write to info@example.test for support.",
        },
      ],
      null,
      2,
    );
    await page.getByRole("button", { name: "Edit JSON" }).click();
    await page.locator("textarea[name=blocks]").fill(blocks);
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page).toHaveURL(/saved=1/);
    await expect(page.getByText("Saved.")).toBeVisible();
    const preview = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { level: 2, name: "Live preview" }) });
    await expect(preview).toBeVisible();
    await expect(preview.getByRole("heading", { level: 2, name: "Welcome" })).toBeVisible();
    await expect(preview.getByText("This page is composed of validated blocks.")).toBeVisible();
    await expect(preview.getByText("Need help?")).toBeVisible();
    await page.goto("/en/pages/resources-advanced");
    await expect(page.getByAltText("Resource illustration")).toHaveAttribute(
      "src",
      "/brand/cctc.png",
    );
    await expect(page.getByRole("heading", { name: "Welcome", exact: true })).toBeVisible();
    await expect(page.getByText("Need help?")).toBeVisible();
  } finally {
    role = "member";
    advancedPage = undefined;
  }
});

test("admin previews, publishes and restores the English homepage independently", async ({
  page,
}) => {
  role = "admin";
  try {
    const hero = page.getByRole("heading", { level: 1 });
    await page.goto("/");
    const frenchTitle = await hero.innerText();
    await page.goto("/en");
    const englishTitle = await hero.innerText();
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(user.email)).toBeVisible();
    await page.goto("/en/studio/accueil");
    const title = "A place to connect";
    const welcome = "Discover our community in Canada.";
    const announcement = "Explore the latest community resources.";
    const featured = "Browse community support";
    const fields = [
      ["Title", title],
      ["Welcome message", welcome],
      ["Announcement", announcement],
      ["Featured title", featured],
      ["Featured path", "/en/services"],
    ] as const;
    for (const [label, value] of fields) {
      await page.getByLabel(label, { exact: true }).fill(value);
    }
    await expect(page.getByRole("heading", { level: 2, name: "Live preview" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: title, exact: true })).toBeVisible();
    const publish = page.getByRole("button", { name: "Publish homepage" });
    await publish.click();
    await expect(page).toHaveURL(/saved=1/);
    await page.goto("/en");
    await expect(hero).toHaveText(title);
    await expect(page.getByText(welcome)).toBeVisible();
    await expect(page.getByText(announcement)).toBeVisible();
    await expect(page.getByRole("link", { name: featured })).toHaveAttribute(
      "href",
      "/en/services",
    );
    await page.goto("/");
    await expect(hero).toHaveText(frenchTitle);
    await expect(page.getByText(announcement)).toHaveCount(0);
    await page.goto("/en/studio/accueil");
    await page.getByRole("button", { name: "Restore defaults" }).click();
    for (const [label] of fields) {
      await expect(page.getByLabel(label, { exact: true })).toHaveValue("");
    }
    await publish.click();
    await expect(page).toHaveURL(/saved=1/);
    await page.goto("/en");
    await expect(hero).toHaveText(englishTitle);
    await expect(page.getByText(announcement)).toHaveCount(0);
    await expect(page.getByRole("link", { name: featured })).toHaveCount(0);
  } finally {
    role = "member";
    homepages.clear();
  }
});

test("admin uploads a verified image and chooses it in the visual editor", async ({ page }) => {
  role = "admin";
  try {
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(user.email)).toBeVisible();
    const title = "Community centre logo";
    const alt = "CCTC emblem";
    const upload = (buffer: Buffer) =>
      page.request.post("/api/studio/media", {
        headers: { origin: "http://localhost:3178" },
        maxRedirects: 0,
        multipart: {
          locale: "en",
          title,
          folder: "brand",
          alt_fr: "Emblème du CCTC",
          alt_en: alt,
          published: "on",
          file: { name: "photo.png", mimeType: "image/png", buffer },
        },
      });
    const invalid = await upload(Buffer.from("not an image"));
    expect(invalid.headers().location).toMatch(/\/en\/studio\/medias\?error=image$/);
    expect(images.size).toBe(0);
    expect(media).toBeUndefined();
    const valid = await upload(await readFile("public/brand/cctc.png"));
    expect(valid.headers().location).toMatch(/\/en\/studio\/medias\?saved=1$/);
    expect(images.size).toBe(1);
    expect(media).toMatchObject({
      id: [...images.keys()][0],
      title,
      folder: "brand",
      alt_fr: "Emblème du CCTC",
      alt_en: alt,
      published: true,
    });
    await page.goto("/en/studio/medias");
    await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
    await page.goto("/en/studio/pages-avancees");
    await page.getByRole("button", { name: "Add image" }).click();
    await page.getByRole("button", { name: "Choose from library" }).click();
    await page.getByRole("button", { name: new RegExp(title) }).click();
    await expect(page.getByRole("textbox", { name: "Alternative text" })).toHaveValue(alt);
    const preview = page.locator("section").filter({
      has: page.getByRole("heading", { level: 2, name: "Live preview" }),
    });
    const image = preview.getByRole("img", { name: alt });
    await image.scrollIntoViewIfNeeded();
    await expect(image).toBeVisible();
    await expect
      .poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth))
      .toBeGreaterThan(0);
    await page.getByLabel("Caption (optional)").fill("Image caption");
    const src = await image.getAttribute("src");
    if (!src) throw Error("Missing image");
    await page.locator("[name=slug]").fill("photo-page");
    await page.locator("[name=title]").fill("Photo page");
    await page.locator("[name=status]").selectOption("published");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page).toHaveURL(/saved=1/);
    await page.goto("/en/pages/photo-page");
    await expect(page.getByAltText(alt)).toBeVisible();
    await expect(page.getByText("Image caption")).toBeVisible();
    await page.goto("/en/studio/accueil");
    await page.getByRole("button", { name: "Choose from library" }).click();
    await page.getByRole("button", { name: new RegExp(title) }).click();
    await page.getByRole("button", { name: "Publish homepage" }).click();
    await expect(page).toHaveURL(/saved=1/);
    await page.goto("/en");
    await expect(page.getByAltText(alt)).toHaveAttribute("src", src);
    await page.goto("/en/studio/medias");
    await page.locator("summary").filter({ hasText: "Edit details" }).click();
    await page.getByRole("checkbox", { name: /Publish this image/ }).uncheck();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(/saved=1/);
    await expect(page.getByText("Private", { exact: true })).toBeVisible();
    await page.goto("/en");
    await expect(page.getByAltText(alt)).toHaveCount(0);
    await expect(page.locator('main img[src*="performance"]')).toBeVisible();
    role = "staff";
    expect((await upload(Buffer.from("blocked"))).status()).toBe(403);
    expect((await page.request.get(src)).status()).toBe(404);
    await page.goto("/en/pages/photo-page");
    await expect(page.getByRole("heading", { name: "Photo page" })).toBeVisible();
    await expect(page.getByAltText(alt)).toHaveCount(0);
    await expect(page.getByText("Image caption")).toHaveCount(0);
  } finally {
    role = "member";
    homepages.clear();
    advancedPage = undefined;
    media = undefined;
    images.clear();
  }
});

test("visual editor previews and saves reordered blocks", async ({ page }) => {
  role = "admin";
  try {
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(user.email)).toBeVisible();

    await page.goto("/en/studio/pages-avancees");
    await page.locator("[name=slug]").fill("visual-resource");
    await page.locator("[name=title]").fill("Visual resource");
    const paragraph = page.getByRole("textbox", { name: "Text", exact: true });
    const heading = page.getByRole("textbox", { name: "Heading", exact: true });
    await expect(paragraph).toHaveCount(0);
    await expect(heading).toHaveCount(0);
    await page.getByRole("button", { name: "Add paragraph" }).click();
    await paragraph.fill("A short introduction.");
    await page.getByRole("button", { name: "Add heading" }).click();
    await heading.fill("Getting started");
    await page.getByRole("button", { name: "Remove block 1" }).click();
    await expect(paragraph).toHaveCount(0);
    await page.getByRole("button", { name: "Undo removal" }).click();
    await expect(paragraph).toHaveValue("A short introduction.");
    await page.getByRole("button", { name: "Edit JSON" }).click();
    await page.getByRole("button", { name: "Visual editor" }).click();
    await page.getByRole("button", { name: "Move block 2 up" }).click();
    const preview = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { level: 2, name: "Live preview" }) });
    const content = preview.locator("h2, h3, p").filter({
      hasText: /^(Getting started|A short introduction\.)$/,
    });
    await expect(content).toHaveText(["Getting started", "A short introduction."]);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page).toHaveURL(/saved=1/);
    expect(advancedPage?.blocks).toEqual([
      expect.objectContaining({ type: "heading", text: "Getting started" }),
      { type: "prose", text: "A short introduction." },
    ]);
    await expect(content).toHaveText(["Getting started", "A short introduction."]);
  } finally {
    role = "member";
    advancedPage = undefined;
  }
});

test("block editor rejects invalid JSON with a bilingual error", async ({ page }) => {
  role = "admin";
  try {
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(user.email)).toBeVisible();

    await page.goto("/en/studio/pages-avancees");
    await page.getByRole("button", { name: "Edit JSON" }).click();
    await expect(page.locator("textarea[name=blocks]")).toHaveValue("");
    await page.locator("[name=slug]").fill("bad-json");
    await page.locator("[name=title]").fill("Broken page");
    await page.locator("textarea[name=blocks]").fill("{ not valid json");
    await page.getByRole("button", { name: "Save" }).click();

    await expect(page.getByText(/Invalid JSON/)).toBeVisible();
    await expect(page).toHaveURL(/\/en\/studio\/pages-avancees$/);
    await expect(page.locator("textarea[name=blocks]")).toHaveValue("{ not valid json");
  } finally {
    role = "member";
    advancedPage = undefined;
  }
});

test("publish a partner and review the admin journal", async ({ page }) => {
  role = "staff";
  try {
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(user.email)).toBeVisible();

    await page.goto("/en/studio/partenaires");
    await expect(page.locator('a[href="/en/studio/journal"]')).toHaveCount(0);
    await page.locator("[name=name]").fill("Test partner");
    await page.locator("[name=url]").fill("https://example.test");
    await page.locator("[name=status]").selectOption("published");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved.")).toBeVisible();
    await page.goto("/en");
    await expect(page.getByRole("link", { name: "Test partner" })).toBeVisible();
    role = "admin";
    await page.goto("/en/studio/journal");
    await expect(page.getByText(/Created/)).toBeVisible();
  } finally {
    role = "member";
    partner = undefined;
  }
});

test("French mobile editor previews local images and links", async ({ page }) => {
  role = "admin";
  try {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(user.email)).toBeVisible();
    await page.goto("/studio/pages-avancees");
    const click = async (name: string) => page.getByRole("button", { name, exact: true }).click();
    await click("Ajouter une image");
    await page.getByLabel(/Chemin de/).fill("/brand/cctc.png");
    await click("Modifier le JSON");
    await click("Éditeur visuel");
    await page.getByLabel("Texte alternatif").fill("Logo du Centre");
    await expect(page.getByAltText("Logo du Centre")).toBeVisible();
    await click("Ajouter une grille de liens");
    await page.getByLabel("Titre du lien").fill("Nos programmes");
    await page.getByLabel("Destination").fill("/services");
    await expect(page.getByText("Nos programmes", { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
  } finally {
    role = "member";
  }
});

test("responsive site review", async ({ page }) => {
  test.setTimeout(180000);
  role = "admin";
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill("fictional-test-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText(user.email)).toBeVisible();
    await page.setViewportSize({ width: 390, height: 780 });
    await page.goto("/studio");
    const menu = page.locator('[aria-controls="studio-links"]');
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    await expect(page.locator("#studio-links")).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await expect(page.locator("#studio-links")).toBeHidden();
    await page.setViewportSize({ width: 1280, height: 850 });
    for (const prefix of ["", "/en"]) {
      await page.goto(`${prefix}/studio`);
      await expect(menu).toBeHidden();
      await expect(page.locator('#studio-links [aria-current="page"]')).toHaveAttribute(
        "href",
        `${prefix}/studio`,
      );
      for (const kind of ["posts", "events"]) {
        const url = `${prefix}/studio/contenu?kind=${kind}&edit=new`;
        await page.locator(`a[href="${url}"]`).click();
        await expect(page.locator("[name=slug]")).toBeVisible();
        await page.goto(`${prefix}/studio`);
      }
    }
    const routes = [
      "/",
      "/services",
      "/qui-sommes-nous",
      "/contact",
      "/connexion",
      "/faire-un-don",
      "/devenir-membre",
      "/devenir-membre/adhesion",
      "/blog",
      "/blog/bulletin",
      "/evenements",
      "/evenements/atelier",
      "/compte",
      "/inscription-evenement",
      "/demande-service",
      "/studio",
      "/studio/accueil",
      "/studio/benevolat",
      "/studio/pages-avancees",
      "/studio/contenu?edit=new",
      "/studio/services",
      "/studio/suivi",
      "/studio/journal",
      "/studio/partenaires",
      "/studio/medias",
    ];
    for (const path of routes.flatMap((route) => [route, route === "/" ? "/en" : `/en${route}`])) {
      const res = await page.goto(path);
      expect.soft(res?.status(), path).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 850 });
        const info = await page.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          overflow: [...document.querySelectorAll("body *")]
            .filter((el) => el.getBoundingClientRect().right > innerWidth + 2)
            .slice(0, 3)
            .map((el) => `${el.tagName}.${el.className}`),
        }));
        expect
          .soft(info.width, `${path} ${width}${JSON.stringify(info.overflow)}`)
          .toBeLessThanOrEqual(width);
        if (process.env.CCTC_CAPTURE && (width === 390 || width === 1280))
          await page.screenshot({
            fullPage: true,
            path: `scratchpad/review/${path.slice(1).replace(/[^a-z-]/g, "-") || "home"}-${width}.png`,
          });
      }
      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect
        .soft(
          axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          path,
        )
        .toEqual([]);
    }
    expect(errors).toEqual([]);
  } finally {
    role = "member";
  }
});
