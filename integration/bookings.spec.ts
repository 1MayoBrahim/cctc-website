import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { localAccounts } from "./accounts";

test("last seat, repeat submissions and service privacy", async ({ page }) => {
  const { seed, account } = localAccounts();
  const users = await Promise.all([account("member"), account("member")]);
  const slug = `review-${randomUUID()}`;
  const published = {
    slug,
    title_fr: "Atelier",
    title_en: "Workshop",
    status: "published",
    published_at: new Date(Date.now() - 60000).toISOString(),
  };
  const { data: event } = await seed
    .from("events")
    .insert({
      ...published,
      capacity: 1,
      starts_at: new Date(Date.now() + 86400000).toISOString(),
      ends_at: new Date(Date.now() + 90000000).toISOString(),
    })
    .select("id")
    .single()
    .throwOnError();
  const { data: service } = await seed
    .from("services")
    .insert(published)
    .select("id")
    .single()
    .throwOnError();
  const book = (user: (typeof users)[number], consent = true) =>
    user.api.rpc("register_event", { event_slug: slug, consent_given: consent });
  expect((await book(users[0], false)).error?.code).toBe("22023");
  const race = await Promise.all(users.map((user) => book(user)));
  expect(race.filter((result) => !result.error)).toHaveLength(1);
  expect(race.find((result) => result.error)?.error).toMatchObject({
    code: "P0001",
    message: "Event full",
  });
  const winner = users[race.findIndex((result) => !result.error)];
  if (!winner) throw new Error("No successful booking");
  await book(winner).throwOnError();
  const request = (consent = true) =>
    winner.api.rpc("request_service", { service_slug: slug, consent_given: consent });
  expect((await request(false)).error?.code).toBe("22023");
  await Promise.all([request().throwOnError(), request().throwOnError()]);
  await page.goto("/en/connexion");
  await page.getByLabel("Email address").fill(winner.email);
  await page.getByLabel("Password").fill(winner.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/en\/compte$/);
  await expect(page.getByText("Workshop", { exact: true }).first()).toBeVisible();
  await page.goto(`/en/demande-service?slug=${slug}`);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Request an email reply" }).click();
  await expect(page.getByText(/Your request is on file/)).toBeVisible();
  for (const [table, column, id, status] of [
    ["event_registrations", "event_id", event.id, "confirmed"],
    ["service_intakes", "service_id", service.id, "new"],
  ] as const) {
    const { data } = await seed
      .from(table)
      .select("profile_id,status")
      .eq(column, id)
      .throwOnError();
    expect(data).toEqual([{ profile_id: winner.id, status }]);
    for (const user of users) {
      const rows = await user.api.from(table).select("status").eq(column, id).throwOnError();
      expect(rows.data).toEqual(user === winner ? [{ status }] : []);
    }
  }
});

test("volunteer approval, shift conflicts, privacy and earned minutes", async () => {
  const { account } = localAccounts();
  const [member, staff, other] = await Promise.all([
    account("member"),
    account("staff"),
    account("member"),
  ]);
  await member.api
    .rpc("apply_to_volunteer", {
      chosen_skills: ["welcome"],
      chosen_period: "weekend",
      consent_given: true,
    })
    .throwOnError();
  const { data: application } = await member.api
    .from("volunteers")
    .select("id")
    .eq("profile_id", member.id)
    .single()
    .throwOnError();
  const base = Math.floor(Date.now() / 60000);
  const time = (offset: number) => new Date((base + offset) * 60000).toISOString();
  const schedule = (start: number) =>
    staff.api
      .from("volunteer_shifts")
      .insert({
        profile_id: member.id,
        title: "Welcome",
        location: "Hall",
        starts_at: time(start),
        ends_at: time(start + 60),
      })
      .select("id")
      .single();
  expect((await schedule(120)).error?.code).toBe("23514");
  await staff.api
    .rpc("review_volunteer", {
      application_id: application.id,
      decision: "approved",
      checked_at: null,
    })
    .throwOnError();
  const future = await schedule(120).throwOnError();
  expect((await schedule(130)).error?.code).toBe("23P01");
  await schedule(180).throwOnError();
  const attend = (id: string, minutes: number) =>
    staff.api
      .from("volunteer_shifts")
      .update({ status: "attended", minutes })
      .eq("id", id)
      .select("id")
      .single();
  expect((await attend(future.data.id, 60)).error?.code).toBe("23514");
  const past = await schedule(-120).throwOnError();
  expect((await attend(past.data.id, 61)).error?.code).toBe("23514");
  await attend(past.data.id, 45).throwOnError();
  for (const user of [member, other]) {
    const shifts = await user.api
      .from("volunteer_shifts")
      .select("id")
      .eq("profile_id", member.id)
      .throwOnError();
    expect(shifts.data).toHaveLength(user === member ? 3 : 0);
    expect((await user.api.rpc("my_volunteer_minutes").throwOnError()).data).toBe(
      user === member ? 45 : 0,
    );
  }
});
