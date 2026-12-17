"use server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

export type Kind = "event" | "service";
export type Result = "ready" | "invalid" | "verify" | "full" | "failed" | "done" | "closed";

export async function book(kind: Kind, _state: Result, form: FormData): Promise<Result> {
  const slug = z
    .string()
    .max(200)
    .regex(/^[\p{L}\p{N}_-]+$/u)
    .safeParse(form.get("slug"));
  if (!slug.success || form.get("consent") !== "on" || (kind !== "event" && kind !== "service"))
    return "invalid";
  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user?.email_confirmed_at) return "verify";
  const { error } =
    kind === "event"
      ? await client.rpc("register_event", { event_slug: slug.data, consent_given: true })
      : await client.rpc("request_service", { service_slug: slug.data, consent_given: true });
  if (!error) return "done";
  if (error.code === "P0001" && kind === "event") return "full";
  if (error.code === "P0002") return "closed";
  return "failed";
}
