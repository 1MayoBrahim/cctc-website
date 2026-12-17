// Loaded only by the integration server. Never forward checkout requests.
const original = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  if (!url.startsWith("https://api.stripe.com/")) return original(input, init);
  const request = new Request(input, init);
  if (
    url !== "https://api.stripe.com/v1/checkout/sessions" ||
    request.method !== "POST" ||
    request.headers.get("authorization") !== "Bearer sk_test_localonly"
  )
    return new Response(null, { status: 400 });
  const form = new URLSearchParams(await request.text());
  const profile = form.get("metadata[profile_id]");
  const ref = form.get("metadata[request_id]");
  if (
    request.headers.get("idempotency-key") !== `cctc-test-${profile}-${ref}` ||
    form.get("metadata[purpose]") !== "cctc_test_donation" ||
    form.get("line_items[0][price_data][currency]") !== "cad"
  )
    return new Response(null, { status: 400 });
  const amount = form.get("line_items[0][price_data][unit_amount]");
  return Response.json({
    livemode: false,
    id: "cs_test_local",
    url: `https://checkout.stripe.com/local/${profile}/${ref}/${amount}`,
  });
};
