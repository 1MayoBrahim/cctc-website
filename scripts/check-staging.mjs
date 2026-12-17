import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

// Offline only. Never print values or load the developer's .env.local.
const file = ".env.staging.local";
const env = existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : process.env;
const failures = [];
function requireValue(name, ok) {
  if (!ok) failures.push(name);
}
function secureOrigin(value, blocked) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.origin === value &&
      url.hostname.includes(".") &&
      !url.hostname.endsWith(".") &&
      !blocked.test(url.hostname)
    );
  } catch {
    return false;
  }
}
requireValue("CCTC_INDEXING", env.CCTC_INDEXING === "false");
requireValue(
  "NEXT_PUBLIC_SITE_URL",
  secureOrigin(env.NEXT_PUBLIC_SITE_URL, /^(www\.)?cctc[-.]td\.ca$/),
);
const linkedProject = "oiuqfcshoatajxcixikj";
requireValue(
  "NEXT_PUBLIC_SUPABASE_URL",
  secureOrigin(env.NEXT_PUBLIC_SUPABASE_URL, /^oiuqfcshoatajxcixikj\.supabase\.co$/) &&
    env.NEXT_PUBLIC_SUPABASE_URL !== env.NEXT_PUBLIC_SITE_URL,
);
// Legacy JWT claims are hints only. Offline checks cannot verify signatures.
function supabaseKey(value, role) {
  if (!value) return false;
  const modern = role === "anon" ? /^sb_publishable_[\w-]+$/ : /^sb_secret_[\w-]+$/;
  if (modern.test(value)) return true;
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(value)) return false;
  try {
    const claims = JSON.parse(Buffer.from(value.split(".")[1], "base64url").toString());
    const host = new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname;
    return (
      claims.role === role &&
      claims.ref !== linkedProject &&
      (!host.endsWith(".supabase.co") || host === `${claims.ref}.supabase.co`)
    );
  } catch {
    return false;
  }
}
requireValue(
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  supabaseKey(env.NEXT_PUBLIC_SUPABASE_ANON_KEY, "anon"),
);
requireValue(
  "SUPABASE_SERVICE_ROLE_KEY",
  supabaseKey(env.SUPABASE_SERVICE_ROLE_KEY, "service_role"),
);
requireValue("STRIPE_TEST_MODE", ["true", "false"].includes(env.STRIPE_TEST_MODE));
if (env.STRIPE_TEST_MODE === "true" || env.STRIPE_SECRET_KEY)
  requireValue("STRIPE_SECRET_KEY", /^sk_test_[A-Za-z0-9]+$/.test(env.STRIPE_SECRET_KEY ?? ""));
if (env.STRIPE_TEST_MODE === "true")
  requireValue(
    "STRIPE_WEBHOOK_SECRET",
    /^whsec_[A-Za-z0-9]+$/.test(env.STRIPE_WEBHOOK_SECRET ?? ""),
  );
if (env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  requireValue(
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    /^pk_test_[A-Za-z0-9]+$/.test(env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY),
  );
for (const [key, value] of Object.entries(env)) {
  if (
    key.startsWith("NEXT_PUBLIC_") &&
    value &&
    ([
      env.SUPABASE_SERVICE_ROLE_KEY,
      env.RESEND_API_KEY,
      env.SENTRY_AUTH_TOKEN,
      env.UPSTASH_REDIS_REST_TOKEN,
      env.STRIPE_SECRET_KEY,
      env.STRIPE_WEBHOOK_SECRET,
    ].some((secret) => secret && value.includes(secret)) ||
      /^(sb_secret_|sk_|whsec_|re_|sntrys_|rk_)/.test(value.trim()))
  )
    failures.push(key);
}
if (failures.length) {
  process.stderr.write(`Staging checks failed for ${failures.join(", ")}\n`);
  process.exitCode = 1;
} else
  process.stdout.write(
    "Offline checks passed. Verify project ownership and key pairing separately.\n",
  );
