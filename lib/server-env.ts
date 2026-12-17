import "server-only";
import { z } from "zod";
const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z.string().email().default("info@cctc-td.ca"),
  RESEND_FROM_NAME: z.string().default("Centre Communautaire Tchadien du Canada"),
  SENTRY_DSN: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().url().optional(),
  ),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
});

export const serverEnv = serverSchema.parse(process.env);
