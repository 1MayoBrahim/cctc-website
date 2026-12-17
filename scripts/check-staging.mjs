import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

// Offline only. Never print values or load the developer's .env.local.
const file = ".env.staging.local";
const env = existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : process.env;
const failures = [];
function requireValue(name, ok) {
  if (!ok) failures.push(name);
}
function secureOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.origin === value && url.hostname.includes(".");
  } catch {
    return false;
  }
}
requireValue("CCTC_INDEXING", env.CCTC_INDEXING === "false");
requireValue(
  "NEXT_PUBLIC_SITE_URL",
  secureOrigin(env.NEXT_PUBLIC_SITE_URL) &&
    !/^https:\/\/(www\.)?cctc[-.]td\.ca$/.test(env.NEXT_PUBLIC_SITE_URL),
);
requireValue(
  "NEXT_PUBLIC_SUPABASE_URL",
  secureOrigin(env.NEXT_PUBLIC_SUPABASE_URL) &&
    env.NEXT_PUBLIC_SUPABASE_URL !== "https://oiuqfcshoatajxcixikj.supabase.co",
);
for (const key of ["NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"])
  requireValue(key, Boolean(env[key]));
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
    env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY.startsWith("pk_test_"),
  );
for (const [key, value] of Object.entries(env)) {
  if (
    key.startsWith("NEXT_PUBLIC_") &&
    value &&
    ([
      env.SUPABASE_SERVICE_ROLE_KEY,
      env.RESEND_API_KEY,
      env.STRIPE_SECRET_KEY,
      env.STRIPE_WEBHOOK_SECRET,
    ].includes(value) ||
      /^(sb_secret_|sk_|whsec_|re_)/.test(value))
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
