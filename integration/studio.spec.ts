import { type Page, expect, test } from "@playwright/test";
import { localAccounts } from "./accounts";
test("Studio approvals, role boundaries and private membership records", async ({ browser }) => {
  const { account, seed } = localAccounts();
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
    const inbox = async () =>
      (
        await member.api
          .from("member_notifications")
          .select("id,kind,read_at")
          .eq("source_id", application.id)
          .single()
          .throwOnError()
      ).data;
    const notice = await inbox();
    expect(notice).toMatchObject({ kind: "membership_active", read_at: null });
    for (const user of [other, staff, admin]) {
      const rows = await user.api
        .from("member_notifications")
        .select("id")
        .eq("id", notice.id)
        .throwOnError();
      expect(rows.data).toEqual([]);
      await user.api.rpc("read_notification", { notification_id: notice.id }).throwOnError();
    }
    expect((await inbox()).read_at).toBeNull();
    const mark = applicant.getByRole("button", { name: "Mark as read" });
    await mark.click();
    await expect(mark).toHaveCount(0);
    const timestamp = (await inbox()).read_at;
    expect(timestamp).toBeTruthy();
    await member.api.rpc("read_notification", { notification_id: notice.id }).throwOnError();
    expect((await inbox()).read_at).toBe(timestamp);
    await applicant.reload();
    await expect(mark).toHaveCount(0);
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
