import { createHmac } from "node:crypto";
import { afterEach, expect, test, vi } from "vitest";
import { POST as checkout } from "../app/api/stripe/checkout/route";
import { POST as webhook } from "../app/api/stripe/webhook/route";
const { getUser, insert } = vi.hoisted(() => ({ getUser: vi.fn(), insert: vi.fn() }));
vi.mock("@/lib/env", () => ({ publicEnv: { NEXT_PUBLIC_SITE_URL: "https://example.test" } }));
vi.mock("@/lib/server-env", () => ({
  serverEnv: {
    STRIPE_SECRET_KEY: "sk_test_demo",
    STRIPE_WEBHOOK_SECRET: "whsec_demo",
    SUPABASE_SERVICE_ROLE_KEY: "demo",
  },
}));
vi.mock("@/lib/stripe-config", () => ({ stripeTestEnabled: () => true }));
vi.mock("@/lib/supabase/server", () => ({ createClient: () => ({ auth: { getUser } }) }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: (name: string) => {
      expect(name).toBe("stripe_test_payments");
      return { insert };
    },
  }),
}));
const id = "00000000-0000-4000-8000-000000000041";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});
test("checkout enforces origin and verified account before starting a test session", async () => {
  const send = vi.fn().mockResolvedValue(
    Response.json({
      id: "cs_test_example",
      livemode: false,
      url: "https://checkout.stripe.com/example",
    }),
  );
  vi.stubGlobal("fetch", send);
  const request = (origin = "https://example.test") =>
    new Request("https://example.test/api/stripe/checkout", {
      method: "POST",
      headers: { origin },
      body: new URLSearchParams({
        requestId: id,
        amount: "10",
        locale: "en",
        profile_id: "ignored",
      }),
    });
  expect((await checkout(request("https://other.test"))).status).toBe(403);
  getUser.mockResolvedValueOnce({ data: { user: null } });
  expect((await checkout(request())).headers.get("location")).toBe(
    "https://example.test/en/connexion",
  );
  expect(send).not.toHaveBeenCalled();
  getUser.mockResolvedValue({ data: { user: { id, email_confirmed_at: "2026-01-01" } } });
  expect((await checkout(request())).headers.get("location")).toBe(
    "https://checkout.stripe.com/example",
  );
  expect(send.mock.calls[0]?.[1].body.get("metadata[profile_id]")).toBe(id);
  expect(send.mock.calls[0]?.[1].headers["Idempotency-Key"]).toBe(`cctc-test-${id}-${id}`);
});
test("webhook rejects tampering, tolerates duplicates and retries storage failures", async () => {
  const body = JSON.stringify({
    id: "evt_abc",
    type: "checkout.session.completed",
    livemode: false,
    data: {
      object: {
        id: "cs_test_abc",
        livemode: false,
        mode: "payment",
        payment_status: "paid",
        payment_intent: "pi_abc",
        currency: "cad",
        amount_total: 1000,
        metadata: { profile_id: id, request_id: id, purpose: "cctc_test_donation" },
      },
    },
  });
  const timestamp = Math.floor(Date.now() / 1000);
  const sig = createHmac("sha256", "whsec_demo").update(`${timestamp}.${body}`).digest("hex");
  const request = (payload = body) =>
    new Request("https://example.test/api/stripe/webhook", {
      method: "POST",
      body: payload,
      headers: { "stripe-signature": `t=${timestamp},v1=${sig}` },
    });
  expect((await webhook(request(`${body} `))).status).toBe(400);
  expect(insert).not.toHaveBeenCalled();
  insert
    .mockResolvedValueOnce({ error: null })
    .mockResolvedValueOnce({ error: { code: "23505" } })
    .mockResolvedValueOnce({ error: { code: "500" } });
  for (const status of [204, 204, 503]) expect((await webhook(request())).status).toBe(status);
  expect(insert).toHaveBeenCalledWith({
    profile_id: id,
    id,
    amount_cents: 1000,
    event_id: "evt_abc",
    checkout_session_id: "cs_test_abc",
    payment_intent_id: "pi_abc",
  });
});
vi.mock("@/lib/stripe", () => import("./stripe"));
