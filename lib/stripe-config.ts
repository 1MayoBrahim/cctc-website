import "server-only";
import { serverEnv } from "@/lib/server-env";
import { testCredentials } from "./stripe";
export function stripeTestEnabled() {
  return (
    Boolean(serverEnv.SUPABASE_SERVICE_ROLE_KEY) &&
    testCredentials(
      process.env.STRIPE_TEST_MODE,
      serverEnv.STRIPE_SECRET_KEY,
      serverEnv.STRIPE_WEBHOOK_SECRET,
    )
  );
}
