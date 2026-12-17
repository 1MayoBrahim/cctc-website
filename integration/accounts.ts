import { randomUUID } from "node:crypto";
import { expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

export function localAccounts() {
  const local = "http://127.0.0.1:58421";
  const key = process.env.CCTC_LOCAL_SERVICE_KEY;
  const anon = process.env.CCTC_LOCAL_ANON_KEY ?? "";
  if (!key || !anon) throw new Error("Use the disposable stack credentials.");
  const options = { auth: { persistSession: false, autoRefreshToken: false } };
  const seed = createClient(local, key, options);
  async function account(role: string) {
    const email = `${randomUUID()}@example.test`;
    const password = randomUUID();
    const { data, error } = await seed.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error || !data.user) throw error;
    const id = data.user.id;
    await seed.from("profiles").update({ role }).eq("id", id).select("id").single().throwOnError();
    const api = createClient(local, anon, options);
    const result = await api.auth.signInWithPassword({ email, password });
    expect(result.error).toBeNull();
    return { email, password, id, api };
  }
  return { account, seed };
}
