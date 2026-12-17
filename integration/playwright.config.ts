import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:3188";
const key = process.env.CCTC_LOCAL_ANON_KEY;
if (!key) throw new Error("Set CCTC_LOCAL_ANON_KEY from the disposable stack.");

export default defineConfig({
  testDir: ".",
  timeout: 90000,
  use: { baseURL },
  webServer: {
    cwd: process.cwd(),
    command:
      "npm run build && node --require ./integration/stripe-local.cjs node_modules/next/dist/bin/next start --hostname localhost --port 3188",
    url: baseURL,
    timeout: 180000,
    env: {
      NEXT_PUBLIC_SITE_URL: baseURL,
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:58421",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: key,
      SUPABASE_SERVICE_ROLE_KEY: process.env.CCTC_LOCAL_SERVICE_KEY ?? "unused",
      CCTC_SHARED_LIMITS: "false",
      RESEND_API_KEY: "",
      STRIPE_TEST_MODE: "true",
      STRIPE_SECRET_KEY: "sk_test_localonly",
      STRIPE_WEBHOOK_SECRET: "whsec_localonly",
      CCTC_INDEXING: "false",
    },
  },
});
