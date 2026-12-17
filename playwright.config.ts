import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:3178";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL },
  webServer: {
    command: "npm run start -- --hostname localhost --port 3178",
    url: baseURL,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-test-only",
    },
  },
});
