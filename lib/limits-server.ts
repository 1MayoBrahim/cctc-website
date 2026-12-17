import { serverEnv } from "@/lib/server-env";
import { createLimiter } from "./limits";

export const allowed = createLimiter(
  process.env.CCTC_SHARED_LIMITS === "true"
    ? {
        url: serverEnv.UPSTASH_REDIS_REST_URL ?? "",
        token: serverEnv.UPSTASH_REDIS_REST_TOKEN ?? "",
        secret: process.env.CCTC_LIMIT_SECRET ?? "",
      }
    : undefined,
);
