"use server";
import { type ProfileEditResult, profileInput } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export async function saveProfile(
  en: boolean,
  version: string,
  _previous: ProfileEditResult,
  form: FormData,
): Promise<ProfileEditResult> {
  const prefix = en ? "/en" : "";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect(`${prefix}/connexion`);
  const parsed = profileInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "invalid";
  const { data, error } = await client
    .from("profiles")
    .update(parsed.data)
    .eq("id", user.id)
    .eq("updated_at", version)
    .select("id")
    .maybeSingle();
  if (error) return "failed";
  if (!data) return "conflict";
  redirect(`${prefix}/compte?saved=1`);
}
