import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:3178";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL },
  webServer: {
    timeout: 180000,
    command: "npm run build && npm run start -- --hostname localhost --port 3178",
    url: baseURL,
    env: {
      NEXT_PUBLIC_SITE_URL: baseURL,
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:3179",
      SUPABASE_SERVICE_ROLE_KEY: "fixture-service",
      CCTC_SHARED_LIMITS: "false",
      RESEND_API_KEY: "",
      STRIPE_TEST_MODE: "false",
      CCTC_INDEXING: "false",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-test-only",
    },
  },
});
