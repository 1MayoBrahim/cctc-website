import { publicEnv } from "@/lib/env";
import { serverEnv } from "@/lib/server-env";
import { boundedBody, completed, verified } from "@/lib/stripe";
import { stripeTestEnabled } from "@/lib/stripe-config";
import { createClient } from "@supabase/supabase-js";
export async function POST(request: Request) {
  const { STRIPE_WEBHOOK_SECRET: secret, SUPABASE_SERVICE_ROLE_KEY: key } = serverEnv;
  if (!stripeTestEnabled() || !secret || !key) return new Response(null, { status: 404 });
  const body = await boundedBody(request, 256 * 1024);
  if (!body) return new Response(null, { status: 413 });
  if (!verified(body, request.headers.get("stripe-signature") ?? "", secret))
    return new Response(null, { status: 400 });
  let event: {
    livemode?: unknown;
    type?: unknown;
    data?: { object?: { metadata?: { purpose?: unknown } } };
  };
  try {
    event = JSON.parse(body.toString());
  } catch {
    return new Response(null, { status: 400 });
  }
  if (event?.livemode !== false) return new Response(null, { status: 400 });
  if (
    event.type !== "checkout.session.completed" ||
    event.data?.object?.metadata?.purpose !== "cctc_test_donation"
  )
    return new Response(null, { status: 204 });
  const parsed = completed.safeParse(event);
  if (!parsed.success) return new Response(null, { status: 400 });
  const session = parsed.data.data.object;
  const client = createClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await client.from("stripe_test_payments").insert({
    id: session.metadata.request_id,
    profile_id: session.metadata.profile_id,
    amount_cents: session.amount_total,
    event_id: parsed.data.id,
    checkout_session_id: session.id,
    payment_intent_id: session.payment_intent,
  });
  return new Response(null, { status: error && error.code !== "23505" ? 503 : 204 });
}
