"use server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function markNotificationRead(en: boolean, id: string, page: number) {
  const prefix = en ? "/en" : "";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect(`${prefix}/connexion`);
  const { error } = await client.rpc("read_notification", { notification_id: id });
  const params = new URLSearchParams();
  if (page > 1) params.set("notifications", String(page));
  if (error) params.set("error", "notification");
  redirect(`${prefix}/compte${params.size ? `?${params}` : ""}#notifications`);
}
