import "server-only";
import { canEnterStudio } from "@/lib/auth/access";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export async function editor() {
  const client = await createClient();
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user) notFound();
  const result = await client.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (result.error || !canEnterStudio(result.data?.role)) notFound();
  return { client, author: user.id };
}
