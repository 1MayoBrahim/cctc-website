import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const checkoutInput = z.object({
  locale: z.enum(["fr", "en"]),
  requestId: z.string().uuid(),
  amount: z
    .string()
    .regex(/^(?:[1-9][0-9]{0,3}|10000)$/)
    .transform((amount) => Number(amount) * 100),
});
export function testCredentials(mode?: string, key?: string, secret?: string) {
  return (
    mode === "true" &&
    /^sk_test_[A-Za-z0-9]+$/.test(key ?? "") &&
    /^whsec_[A-Za-z0-9]+$/.test(secret ?? "")
  );
}
export function checkoutBody(
  { locale, requestId, amount }: z.infer<typeof checkoutInput>,
  profileId: string,
  origin: string,
) {
  const path = `${origin}${locale === "en" ? "/en" : ""}/faire-un-don`;
  return new URLSearchParams({
    mode: "payment",
    locale,
    "payment_method_types[0]": "card",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "cad",
    "line_items[0][price_data][unit_amount]": String(amount),
    "line_items[0][price_data][product_data][name]":
      locale === "en" ? "CCTC donation (test only)" : "Don au CCTC (test seulement)",
    "metadata[purpose]": "cctc_test_donation",
    "metadata[profile_id]": profileId,
    "metadata[request_id]": requestId,
    success_url: `${path}/merci?ref=${requestId}`,
    cancel_url: `${path}?cancel=1`,
  });
}

export function verified(
  payload: Uint8Array,
  header: string,
  secret: string,
  now = Math.floor(Date.now() / 1000),
) {
  const parts = header.split(",").map((value) => value.trim());
  const timestamp = parts.find((part) => /^t=\d+$/.test(part))?.slice(2);
  if (!timestamp || Math.abs(now - Number(timestamp)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${timestamp}.`).update(payload).digest();
  return parts.some(
    (part) =>
      /^v1=[a-f0-9]{64}$/i.test(part) &&
      timingSafeEqual(expected, Buffer.from(part.slice(3), "hex")),
  );
}

export const completed = z.object({
  id: z.string().regex(/^evt_[A-Za-z0-9]+$/),
  livemode: z.literal(false),
  type: z.literal("checkout.session.completed"),
  data: z.object({
    object: z.object({
      id: z.string().regex(/^cs_test_[A-Za-z0-9]+$/),
      livemode: z.literal(false),
      mode: z.literal("payment"),
      payment_status: z.literal("paid"),
      currency: z.literal("cad"),
      amount_total: z.number().int().min(100).max(1000000).multipleOf(100),
      payment_intent: z.string().regex(/^pi_[A-Za-z0-9]+$/),
      metadata: z.object({
        purpose: z.literal("cctc_test_donation"),
        profile_id: z.string().uuid(),
        request_id: z.string().uuid(),
      }),
    }),
  }),
});

export async function boundedBody(request: Request, limit: number) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks);
    length += value.byteLength;
    if (length > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}
