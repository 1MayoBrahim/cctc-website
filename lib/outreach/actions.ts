"use server";
import { createHash, randomBytes } from "node:crypto";
import { publicEnv } from "@/lib/env";
import { serverEnv } from "@/lib/server-env";
import { createClient } from "@supabase/supabase-js";
import { allowed } from "../limits-server";
import { outreach } from "./copy";
import { type Result, change, contact, subscription } from "./validation";

function service() {
  const key = serverEnv.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Missing server configuration");
  return createClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}
function digest(code: string) {
  return createHash("sha256").update(code).digest("hex");
}

export async function sendRequest(_: Result, form: FormData): Promise<Result> {
  if (form.get("website")) return "invalid";
  const input = contact.safeParse(Object.fromEntries(form));
  if (!input.success) return "invalid";
  if (!(await allowed("contact", input.data.email))) return "limit";
  const { full_name, email, message, kind } = input.data;
  try {
    const { error } = await service()
      .from("contact_requests")
      .insert({ full_name, email, message, kind });
    if (error?.code === "P0001") return "limit";
    return error ? "failed" : "sent";
  } catch {
    return "failed";
  }
}

export async function subscribe(locale: string, _: Result, form: FormData): Promise<Result> {
  if (form.get("website")) return "invalid";
  const input = subscription.safeParse(Object.fromEntries(form));
  if (!input.success) return "invalid";
  if (!(await allowed("newsletter", input.data.email))) return "requested";
  const key = serverEnv.RESEND_API_KEY;
  if (!key) return "failed";
  const lang = locale === "en" ? "en" : "fr";
  const t = outreach(lang);
  const token = randomBytes(16).toString("hex");
  const remove = randomBytes(16).toString("hex");
  try {
    const { data, error } = await service().rpc("request_newsletter", {
      subscriber_email: input.data.email,
      subscriber_locale: lang,
      token_digest: digest(token),
      unsubscribe_digest: digest(remove),
    });
    if (error) return "failed";
    if (!data) return "requested";
    const url = new URL(
      lang === "en" ? "/en/infolettre" : "/infolettre",
      publicEnv.NEXT_PUBLIC_SITE_URL,
    );
    const text = [
      t.subject,
      url.href,
      "",
      t.confirm,
      token,
      t.expires,
      "",
      t.unsubscribe,
      remove,
      "",
      t.ignore,
    ].join("\n");
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `${serverEnv.RESEND_FROM_NAME} <${serverEnv.RESEND_FROM_EMAIL}>`,
        to: [input.data.email],
        subject: t.subject,
        text,
      }),
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    });
    return response.ok ? "requested" : "failed";
  } catch {
    return "failed";
  }
}

export async function manage(_: Result, form: FormData): Promise<Result> {
  const input = change.safeParse(Object.fromEntries(form));
  if (!input.success) return "invalid";
  const confirm = input.data.action === "confirm";
  try {
    const { data, error } = await service().rpc(
      confirm ? "confirm_newsletter" : "unsubscribe_newsletter",
      { token_digest: digest(input.data.code) },
    );
    if (error) return "failed";
    if (!data) return "invalid";
    return confirm ? "confirmed" : "removed";
  } catch {
    return "failed";
  }
}
