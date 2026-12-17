"use server";
import { credentials } from "@/lib/auth/credentials";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function signIn(locale: string, form: FormData) {
  const prefix = locale === "en" ? "/en" : "";
  const input = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!input.success) redirect(`${prefix}/connexion?error=invalid`);
  const client = await createClient();
  const { error } = await client.auth.signInWithPassword(input.data);
  if (error) redirect(`${prefix}/connexion?error=invalid`);
  redirect(`${prefix}/compte`);
}

export async function signOut(locale: string) {
  const prefix = locale === "en" ? "/en" : "";
  const client = await createClient();
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) redirect(`${prefix}/compte?error=logout`);
  redirect(`${prefix}/connexion`);
}
