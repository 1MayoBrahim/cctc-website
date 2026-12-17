"use server";

import { type SaveError, submission, version } from "@/lib/cms";
import { editor } from "@/lib/cms-server";
import { redirect } from "next/navigation";

export async function save(locale: string, form: FormData): Promise<SaveError> {
  const { client, author } = await editor();
  const raw = Object.fromEntries(form);
  const result = submission.safeParse(raw);
  if (!result.success) {
    const field = result.error.issues[0]?.path[0];
    if (field === "starts_at" || field === "ends_at") return "time";
    return field === "body_mdx" ? "body" : "invalid";
  }
  const { kind, ...values } = result.data;
  const row = {
    ...values,
    published_at: values.status === "published" ? new Date().toISOString() : null,
  };
  const path = `${locale === "en" ? "/en" : ""}/studio/contenu?kind=${kind}&saved=1`;
  if (raw.id !== undefined || raw.updated_at !== undefined) {
    const stamp = version.safeParse(raw);
    if (!stamp.success) return "invalid";
    const { id, updated_at } = stamp.data;
    const current = await client
      .from(kind)
      .select(kind === "events" ? "published_at,location" : "published_at")
      .eq("id", id)
      .eq("updated_at", updated_at)
      .maybeSingle();
    if (current.error) return "failed";
    if (!current.data) return "conflict";
    const existing = current.data as unknown as { published_at: string | null; location?: unknown };
    if (
      row.status === "published" &&
      existing.published_at &&
      Date.parse(existing.published_at) <= Date.now()
    )
      row.published_at = existing.published_at;
    // Preserve structured location metadata from other editors.
    if ("location" in row && existing.location && typeof existing.location === "object")
      Object.assign(row, { location: existing.location });
    const { error, data } = await client
      .from(kind)
      .update(row)
      .eq("id", id)
      .eq("updated_at", updated_at)
      .select("id")
      .maybeSingle();
    if (error) return error.code === "23505" ? "duplicate" : "failed";
    if (!data) return "conflict";
  } else {
    if (row.status === "archived") return "invalid";
    const { error } =
      "locale" in row
        ? await client.from("posts").insert({ ...row, author_profile_id: author })
        : await client.from("events").insert(row);
    if (error) return error.code === "23505" ? "duplicate" : "failed";
  }
  redirect(path);
}
