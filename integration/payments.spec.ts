import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";
import { localAccounts } from "./accounts";

test("simulated checkout, concurrent webhook retries and private payment records", async ({
  page,
  request,
  baseURL,
}) => {
  const { account } = localAccounts();
  const [payer, other, staff, admin] = await Promise.all([
    account("member"),
    account("member"),
    account("staff"),
    account("admin"),
  ]);
  const totals = async () =>
    (await admin.api.rpc("dashboard_giving").single().throwOnError()).data as Record<
      string,
      number
    >;
  const before = await totals();
  expect((await staff.api.rpc("dashboard_giving")).error?.code).toBe("42501");
  await payer.api
    .rpc("apply_for_membership", { applicant_name: "Payment Test", consent_given: true })
    .throwOnError();
  await page.goto("/en/connexion");
  await page.getByLabel("Email address").fill(payer.email);
  await page.getByLabel("Password").fill(payer.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/en\/compte$/);
  await page.goto("/en/faire-un-don");
  const ref = await page.locator('input[name="requestId"]').inputValue();
  const checkout = () =>
    page.request.post("/api/stripe/checkout", {
      headers: { origin: String(baseURL) },
      maxRedirects: 0,
      form: { locale: "en", amount: "25", requestId: ref },
    });
  for (const res of await Promise.all([checkout(), checkout()])) {
    expect(res.status()).toBe(303);
    expect(res.headers().location).toBe(
      `https://checkout.stripe.com/local/${payer.id}/${ref}/2500`,
    );
  }
  const url = `/en/faire-un-don/merci?ref=${ref}`;
  await page.goto(url);
  await expect(page.getByText(/No verified test payment/)).toBeVisible();
  const token = ref.replaceAll("-", "");
  const session = {
    id: `cs_test_${token}`,
    livemode: false,
    mode: "payment",
    payment_status: "paid",
    currency: "cad",
    amount_total: 2500,
    payment_intent: `pi_${token}`,
    metadata: { purpose: "cctc_test_donation", profile_id: payer.id, request_id: ref },
  };
  const deliver = async (object = session, secret = "whsec_localonly", id = `evt_${token}`) => {
    const data = JSON.stringify({
      id,
      type: "checkout.session.completed",
      livemode: false,
      data: { object },
    });
    const t = Math.floor(Date.now() / 1000);
    const signature = createHmac("sha256", secret).update(`${t}.${data}`).digest("hex");
    return (
      await request.post("/api/stripe/webhook", {
        data,
        headers: {
          "content-type": "application/json",
          "stripe-signature": `t=${t},v1=${signature}`,
        },
      })
    ).status();
  };
  expect(await deliver(session, "wrong")).toBe(400);
  expect(await deliver({ ...session, payment_status: "unpaid" })).toBe(400);
  expect(await deliver({ ...session, livemode: true })).toBe(400);
  expect(await totals()).toEqual(before);
  expect(await Promise.all([deliver(), deliver()])).toEqual([204, 204]);
  expect(await deliver(session, "whsec_localonly", `evt_retry${token}`)).toBe(204);
  for (const user of [payer, other, staff, admin]) {
    const rows = await user.api
      .from("stripe_test_payments")
      .select("amount_cents,currency")
      .eq("id", ref)
      .throwOnError();
    expect(rows.data).toEqual(user === payer ? [{ amount_cents: 2500, currency: "CAD" }] : []);
  }
  await page.reload();
  await expect(page.getByText("$25.00", { exact: true })).toBeVisible();
  await expect(page.getByText(/Not a tax receipt/)).toBeVisible();
  expect(await totals()).toEqual({
    ...before,
    test_count: Number(before.test_count) + 1,
    test_cents: Number(before.test_cents) + 2500,
  });
  const membership = await payer.api
    .from("members")
    .select("status")
    .eq("profile_id", payer.id)
    .single()
    .throwOnError();
  expect(membership.data.status).toBe("pending");
});
