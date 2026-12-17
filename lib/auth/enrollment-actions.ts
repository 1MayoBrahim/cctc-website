"use server";
import { publicEnv } from "@/lib/env";
import { allowed } from "@/lib/limits-server";
import { createClient } from "@/lib/supabase/server";
import { createClient as isolatedClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { application, recovery, registration, verification } from "./enrollment";
import { membership } from "./membership";

export async function enroll(
  locale: string,
  mode: "signup" | "recovery",
  confirm: boolean,
  form: FormData,
) {
  const { prefix } = membership(locale);
  const signup = mode === "signup";
  const path = prefix + (signup ? "/inscription" : "/mot-de-passe");
  const values = {
    email: form.get("email"),
    password: form.get("password"),
    token: form.get("token"),
  };
  const fail = path + (confirm ? "?step=code&error=1" : "?error=1");
  if (signup) {
    const client = await createClient();
    if (confirm) {
      const input = verification.safeParse(values);
      if (!input.success) redirect(fail);
      if (!(await allowed("signupCode", input.data.email))) redirect(fail);
      const { data, error } = await client.auth.verifyOtp({ ...input.data, type: "signup" });
      if (error || !data.session) redirect(fail);
      redirect(`${prefix}/devenir-membre/adhesion`);
    }
    const input = registration.safeParse(values);
    if (!input.success) redirect(fail);
    if (!(await allowed("signup", input.data.email))) redirect(`${path}?step=code`);
    const { data, error } = await client.auth.signUp(input.data);
    if (error && error.code !== "user_already_exists") redirect(fail);
    if (data.session) redirect(`${prefix}/devenir-membre/adhesion`);
  } else {
    // Keep recovery tokens out of the browser and independent of any current session.
    const client = isolatedClient(
      publicEnv.NEXT_PUBLIC_SUPABASE_URL,
      publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
    );
    if (confirm) {
      const input = recovery.safeParse(values);
      if (!input.success) redirect(fail);
      const { email, token, password } = input.data;
      if (!(await allowed("recoveryCode", email))) redirect(fail);
      const { error, data } = await client.auth.verifyOtp({ email, token, type: "recovery" });
      if (error || !data.session) redirect(fail);
      const result = await client.auth.updateUser({ password });
      await client.auth.signOut({ scope: result.error ? "local" : "global" });
      if (result.error) redirect(`${path}?error=1`);
      redirect(`${prefix}/connexion?updated=1`);
    }
    const input = registration.shape.email.safeParse(values.email);
    if (!input.success) redirect(fail);
    if (await allowed("recovery", input.data)) await client.auth.resetPasswordForEmail(input.data);
  }
  redirect(`${path}?step=code`);
}

export async function apply(locale: string, form: FormData) {
  const { prefix } = membership(locale);
  const input = application.safeParse({ name: form.get("name"), consent: form.get("consent") });
  const fail = `${prefix}/devenir-membre/adhesion?error=1`;
  if (!input.success) redirect(fail);
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect(`${prefix}/connexion`);
  const { error } = await client.rpc("apply_for_membership", {
    applicant_name: input.data.name,
    consent_given: true,
  });
  if (error) redirect(fail);
  redirect(`${prefix}/compte`);
}
