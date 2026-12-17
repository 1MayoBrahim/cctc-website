import { randomUUID } from "node:crypto";
import { type Page, expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

test("Studio approvals, role boundaries and private membership records", async ({ browser }) => {
  const local = "http://127.0.0.1:58421";
  const key = process.env.CCTC_LOCAL_SERVICE_KEY;
  const anon = process.env.CCTC_LOCAL_ANON_KEY ?? "";
  if (!key || !anon) throw new Error("Use the disposable stack credentials.");
  const options = { auth: { persistSession: false, autoRefreshToken: false } };
  const seed = createClient(local, key, options);
  async function account(role: string) {
    const email = `${randomUUID()}@example.test`;
    const password = randomUUID();
    const { data, error } = await seed.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error || !data.user) throw error;
    const id = data.user.id;
    await seed.from("profiles").update({ role }).eq("id", id).select("id").single().throwOnError();
    const api = createClient(local, anon, options);
    const result = await api.auth.signInWithPassword({ email, password });
    expect(result.error).toBeNull();
    return { email, password, id, api };
  }
  const member = await account("member");
  const other = await account("member");
  const staff = await account("staff");
  const admin = await account("admin");
  const pages: Page[] = [];
  async function login(user: typeof member) {
    const page = await browser.newPage();
    pages.push(page);
    await page.goto("/en/connexion");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill(user.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/en\/compte$/);
    return page;
  }
  try {
    for (const user of [member, other, staff]) {
      await user.api
        .rpc("apply_for_membership", { applicant_name: "Review Member", consent_given: true })
        .throwOnError();
    }
    async function membership() {
      const { data } = await member.api
        .from("members")
        .select("id,status")
        .eq("profile_id", member.id)
        .single()
        .throwOnError();
      return data;
    }
    const application = await membership();
    expect(application.status).toBe("pending");
    for (const table of ["profiles", "members"]) {
      const column = table === "profiles" ? "id" : "profile_id";
      const { data } = await other.api
        .from(table)
        .select(column)
        .in(column, [member.id, other.id])
        .throwOnError();
      expect(data).toEqual([{ [column]: other.id }]);
    }
    for (const user of [member, other, staff]) {
      const target = user === staff ? staff.id : member.id;
      const result = await user.api
        .from("members")
        .update({ status: "active" })
        .eq("profile_id", target)
        .select("id")
        .throwOnError();
      expect(result.data).toEqual([]);
    }
    for (const user of [member, staff, admin]) {
      const { error } = await user.api.rpc("change_profile_role", {
        target_id: user.id,
        new_role: "super_admin",
      });
      expect(error?.code).toBe("42501");
    }
    const applicant = await login(member);
    expect((await applicant.request.get("/en/studio")).status()).toBe(403);
    const reviewer = await login(staff);
    await reviewer.goto("/en/studio");
    await expect(
      reviewer.getByRole("heading", { name: "Upcoming events", exact: true }),
    ).toBeVisible();
    for (const name of ["Donations", "Recent activity"])
      await expect(reviewer.getByRole("heading", { name, exact: true })).toHaveCount(0);
    await reviewer
      .locator("#members > div")
      .filter({ hasText: member.email })
      .getByRole("button", { name: "Approve" })
      .click({ timeout: 5000 });
    await expect(reviewer.getByText("Status updated.")).toBeVisible();
    expect((await membership()).status).toBe("active");
    await applicant.reload();
    await expect(applicant.getByText("Your membership is active.")).toBeVisible();
    for (const user of [other, staff]) {
      const { data } = await user.api
        .from("members")
        .select("status")
        .eq("profile_id", user.id)
        .single()
        .throwOnError();
      expect(data.status).toBe("pending");
    }
    const { data } = await seed
      .from("audit_log")
      .select("actor_id,diff")
      .eq("entity_id", application.id)
      .eq("action", "status_change")
      .throwOnError();
    expect(data).toEqual([{ actor_id: staff.id, diff: { before: "pending", after: "active" } }]);
    await reviewer.goto("/en/studio/accueil");
    await expect(reviewer.getByRole("button", { name: "Publish homepage" })).toHaveCount(0);
    const manager = await login(admin);
    await manager.goto("/en/studio");
    for (const name of ["Donations", "Recent activity"])
      await expect(manager.getByRole("heading", { name, exact: true })).toBeVisible();
    await manager.goto("/en/studio/accueil");
    await expect(manager.getByRole("button", { name: "Publish homepage" })).toBeVisible();
  } finally {
    await Promise.all(pages.map((page) => page.close()));
  }
});
