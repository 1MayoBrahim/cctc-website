import "server-only";
import { canEnterStudio } from "@/lib/auth/access";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { cache } from "react";

export const reviewer = cache(async () => {
  const client = await createClient();
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user) notFound();
  const result = await client.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const role = result.data?.role;
  if (result.error || !canEnterStudio(role)) notFound();
  return { client, user, admin: role === "admin" || role === "super_admin" };
});
