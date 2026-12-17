import { publicEnv } from "@/lib/env";
import { serverEnv } from "@/lib/server-env";
import { boundedBody, checkoutBody, checkoutInput } from "@/lib/stripe";
import { stripeTestEnabled } from "@/lib/stripe-config";
import { createClient } from "@/lib/supabase/server";
import { allowed } from "../../../../lib/limits-server";
export async function POST(request: Request) {
  if (!stripeTestEnabled()) return new Response(null, { status: 404 });
  const origin = new URL(publicEnv.NEXT_PUBLIC_SITE_URL).origin;
  if (request.headers.get("origin") !== origin) return new Response(null, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded")
    return new Response(null, { status: 415 });
  const body = await boundedBody(request, 2048);
  if (!body) return new Response(null, { status: 413 });
  const form = new URLSearchParams(body.toString());
  const prefix = form.get("locale") === "en" ? "/en" : "";
  const fail = () => Response.redirect(`${origin}${prefix}/faire-un-don?error=1`, 303);
  const parsed = checkoutInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail();
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user?.email_confirmed_at) return Response.redirect(`${origin}${prefix}/connexion`, 303);
  if (!(await allowed("checkout", user.id)))
    return new Response(null, {
      status: 429,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  try {
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: `Bearer ${serverEnv.STRIPE_SECRET_KEY}`,
        "Idempotency-Key": `cctc-test-${user.id}-${parsed.data.requestId}`,
      },
      body: checkoutBody(parsed.data, user.id, origin),
    });
    if (!response.ok) return fail();
    const session = await response.json();
    if (
      session.livemode !== false ||
      !session.id?.startsWith("cs_test_") ||
      new URL(session.url).origin !== "https://checkout.stripe.com"
    )
      return fail();
    return Response.redirect(session.url, 303);
  } catch {
    return fail();
  }
}
