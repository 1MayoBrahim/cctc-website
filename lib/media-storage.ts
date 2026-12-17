import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "./env";
import { serverEnv } from "./server-env";
export function mediaBucket() {
  const key = serverEnv.SUPABASE_SERVICE_ROLE_KEY;
  return key
    ? createClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      }).storage.from("studio-media")
    : null;
}
