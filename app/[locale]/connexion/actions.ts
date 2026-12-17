"use server";
import { credentials } from "@/lib/auth/credentials";
import { allowed } from "@/lib/limits-server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function signIn(locale: string, form: FormData) {
  const prefix = locale === "en" ? "/en" : "";
  const target = form.get("returnTo");
  const slug = form.get("slug");
  const booking =
    target === "event"
      ? "/inscription-evenement"
      : target === "service"
        ? "/demande-service"
        : null;
  const query = new URLSearchParams();
  if (booking) {
    query.set("returnTo", String(target));
    if (typeof slug === "string" && /^[\p{L}\p{N}_-]{1,200}$/u.test(slug)) query.set("slug", slug);
  }
  const retry = `${prefix}/connexion?error=invalid&${query}`;
  const input = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!input.success || !(await allowed("login", input.data.email))) redirect(retry);
  const client = await createClient();
  const { error } = await client.auth.signInWithPassword(input.data);
  if (error) redirect(retry);
  query.delete("returnTo");
  if (booking) redirect(`${prefix}${booking}${query.size ? "?" : ""}${query}`);
  redirect(`${prefix}/compte`);
}

export async function signOut(locale: string) {
  const prefix = locale === "en" ? "/en" : "";
  const client = await createClient();
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) redirect(`${prefix}/compte?error=logout`);
  redirect(`${prefix}/connexion`);
}
