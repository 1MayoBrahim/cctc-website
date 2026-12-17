import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./check-staging.mjs", import.meta.url));
const fixture = {
  NEXT_PUBLIC_SUPABASE_URL: "https://sandbox.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_fixture",
  SUPABASE_SERVICE_ROLE_KEY: "sb_secret_fixture",
  NEXT_PUBLIC_SITE_URL: "https://preview.example.test",
  CCTC_INDEXING: "false",
  STRIPE_TEST_MODE: "false",
};
function check(t, changes = {}, files = {}) {
  const cwd = mkdtempSync(join(tmpdir(), "cctc-check-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const [name, contents] of Object.entries(files)) writeFileSync(join(cwd, name), contents);
  const result = spawnSync(process.execPath, [script], {
    cwd,
    env: { ...fixture, ...changes },
    encoding: "utf8",
  });
  assert.ifError(result.error);
  return result;
}
test("checks only explicit preview settings, never developer files", (t) => {
  assert.equal(check(t, {}, { ".env.local": "CCTC_INDEXING=true" }).status, 0);
  const result = check(t, {}, { ".env.staging.local": "CCTC_INDEXING=false" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /NEXT_PUBLIC_SITE_URL/);
});
test("blocks production host aliases and indexing", (t) => {
  for (const url of [
    "https://www.cctc.td.ca:8443",
    "https://cctc-td.ca.",
    "http://preview.example.test",
    "https://preview.example.test/",
  ])
    assert.equal(check(t, { NEXT_PUBLIC_SITE_URL: url }).status, 1);
  assert.equal(
    check(t, { NEXT_PUBLIC_SUPABASE_URL: "https://oiuqfcshoatajxcixikj.supabase.co:444" }).status,
    1,
  );
  assert.equal(check(t, { CCTC_INDEXING: "true" }).status, 1);
});
test("legacy key roles and hosted project hints must match", (t) => {
  const key = (role, ref = "sandbox") =>
    `header.${Buffer.from(JSON.stringify({ role, ref })).toString("base64url")}.signature`;
  assert.equal(
    check(t, {
      NEXT_PUBLIC_SUPABASE_ANON_KEY: key("anon"),
      SUPABASE_SERVICE_ROLE_KEY: key("service_role"),
    }).status,
    0,
  );
  for (const value of [
    key("service_role"),
    key("anon", "other"),
    "dummy-anon-key-for-build-only",
    " ",
  ])
    assert.equal(check(t, { NEXT_PUBLIC_SUPABASE_ANON_KEY: value }).status, 1);
});
test("reports secret copies without printing values", (t) => {
  const value = "privateFixtureOnly";
  const result = check(t, {
    UPSTASH_REDIS_REST_TOKEN: value,
    NEXT_PUBLIC_EXTRA: `prefix-${value}`,
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /NEXT_PUBLIC_EXTRA/);
  assert.doesNotMatch(result.stderr + result.stdout, /privateFixtureOnly/);
});
test("rejects live Stripe and incomplete test configurations", (t) => {
  const enabled = { STRIPE_TEST_MODE: "true", STRIPE_SECRET_KEY: "sk_test_fixture" };
  assert.equal(check(t, { STRIPE_SECRET_KEY: "sk_live_fixture" }).status, 1);
  assert.equal(check(t, enabled).status, 1);
  assert.equal(check(t, { ...enabled, STRIPE_WEBHOOK_SECRET: "whsec_fixture" }).status, 0);
});
