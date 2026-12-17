import { createHmac } from "node:crypto";
import { expect, test } from "vitest";
import {
  boundedBody,
  checkoutBody,
  checkoutInput,
  completed,
  testCredentials,
  verified,
} from "./stripe";
const id = "00000000-0000-4000-8000-000000000041";
test("explicit test configuration excludes live keys", () => {
  expect(testCredentials("true", "sk_test_abc", "whsec_abc")).toBe(true);
  expect(testCredentials("true", "sk_live_abc", "whsec_abc")).toBe(false);
  expect(testCredentials(undefined, "sk_test_abc", "whsec_abc")).toBe(false);
});
test("whole CAD and fixed server URLs", () => {
  const fields = { locale: "en", amount: "25", requestId: id };
  for (const amount of ["0", "1.2", "10001", "1e2", "-3"])
    expect(checkoutInput.safeParse({ ...fields, amount }).success).toBe(false);
  const body = checkoutBody(checkoutInput.parse(fields), id, "https://example.invalid");
  expect(body.get("line_items[0][price_data][unit_amount]")).toBe("2500");
  expect(body.get("success_url")).toBe(`https://example.invalid/en/faire-un-don/merci?ref=${id}`);
});
test("verified raw bytes, fresh timestamp and multiple signatures", () => {
  const raw = Buffer.from('{"value": 1}');
  const sig = createHmac("sha256", "secret").update("1000.").update(raw).digest("hex");
  const header = `t=1000,v1=bad,v1=${sig}`;
  expect(verified(raw, header, "secret", 1000)).toBe(true);
  expect(verified(raw, header, "secret", 1301)).toBe(false);
  expect(verified(raw, header, "secret", 699)).toBe(false);
  expect(verified(Buffer.from('{"value":1}'), header, "secret", 1000)).toBe(false);
});
test("only paid test donation events qualify", () => {
  const object = {
    id: "cs_test_abc",
    livemode: false,
    mode: "payment",
    payment_status: "paid",
    currency: "cad",
    amount_total: 2500,
    payment_intent: "pi_abc",
    metadata: { purpose: "cctc_test_donation", request_id: id, profile_id: id },
  };
  const event = {
    type: "checkout.session.completed",
    livemode: false,
    id: "evt_abc",
    data: { object },
  };
  expect(completed.safeParse(event).success).toBe(true);
  for (const patch of [
    { livemode: true },
    { currency: "usd" },
    { payment_status: "unpaid" },
    { metadata: {} },
    { amount_total: 1 },
  ]) {
    expect(
      completed.safeParse({ ...event, data: { object: { ...object, ...patch } } }).success,
    ).toBe(false);
  }
});
test("body size enforced without content length", async () => {
  expect(
    await boundedBody(new Request("https://example.invalid", { method: "POST", body: "12345" }), 4),
  ).toBeNull();
});
