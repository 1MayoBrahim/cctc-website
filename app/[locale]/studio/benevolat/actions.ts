"use server";
import { reviewer } from "@/components/studio-access";
import { version } from "@/lib/cms";
import { assignment, attendance } from "@/lib/shifts";
import { notFound, redirect } from "next/navigation";
export async function saveShift(
  en: boolean,
  page: number,
  mode: "new" | "edit" | "attendance",
  form: FormData,
) {
  const { client, user } = await reviewer();
  const path = `${en ? "/en" : ""}/studio/benevolat?page=${page}`;
  const fail = (reason: string): never => redirect(`${path}&error=${reason}`);
  const values = Object.fromEntries(form);
  const input = mode === "attendance" ? attendance.safeParse(values) : assignment.safeParse(values);
  if (!input.success) return fail("invalid");
  if ("profile_id" in input.data && input.data.profile_id === user.id) notFound();
  const table = client.from("volunteer_shifts");
  const record = version.safeParse(values);
  if (mode !== "new" && !record.success) return fail("invalid");
  const query =
    mode === "new" && "profile_id" in input.data
      ? table.insert(input.data)
      : record.success
        ? table.update(input.data).eq("id", record.data.id).eq("updated_at", record.data.updated_at)
        : notFound();
  const { data, error } = await query.select("id").maybeSingle();
  if (error)
    return fail(error.code === "23P01" ? "overlap" : error.code === "23514" ? "invalid" : "failed");
  if (!data) return fail("stale");
  redirect(`${path}&saved=1`);
}
