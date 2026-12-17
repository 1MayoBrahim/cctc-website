import { markNotificationRead } from "@/app/[locale]/compte/notifications";
import { notificationTitle } from "@/lib/notifications";
import { createClient } from "@/lib/supabase/server";
import { Bell, BellRing } from "lucide-react";
import { MemberReminders } from "./member-reminders";

type Row = {
  id: string;
  kind: string;
  created_at: string;
  starts_at: string | null;
  read_at: string | null;
};

const pageSize = 10;

export async function MemberNotifications({
  locale,
  userId,
  page,
  readFailed,
}: { locale: string; userId: string; page: number; readFailed: boolean }) {
  const en = locale === "en";
  const current = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const offset = (current - 1) * pageSize;
  const client = await createClient();
  const { data, error } = await client
    .from("member_notifications")
    .select("id,kind,created_at,starts_at,read_at")
    .eq("profile_id", userId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + pageSize);

  const dates = new Intl.DateTimeFormat(en ? "en-CA" : "fr-CA", {
    timeZone: "America/Toronto",
    dateStyle: "medium",
    timeStyle: "short",
  });
  const heading = "Notifications";
  const rows: Row[] = (data as Row[] | null) ?? [];
  return (
    <section
      id="notifications"
      aria-labelledby="notifications-title"
      className="my-8 scroll-mt-6 space-y-5 border-t border-paper-200 pt-7"
    >
      <h2 id="notifications-title" className="text-3xl text-ink-950">
        {heading}
      </h2>
      <MemberReminders locale={locale} />
      {readFailed && (
        <p role="alert">
          {en
            ? "Could not mark this notification as read. Try again."
            : "Impossible de marquer cette notification comme lue. Réessayez."}
        </p>
      )}
      {error ? (
        <p role="alert" className="text-ember-700">
          {en
            ? "Unable to load your notifications. Please try again later."
            : "Impossible de charger vos notifications. Veuillez réessayer plus tard."}
        </p>
      ) : rows.length === 0 ? (
        <p className="text-muted">
          {en ? "No notifications yet." : "Aucune notification pour le moment."}
        </p>
      ) : (
        <ul className="space-y-3">
          {rows.slice(0, pageSize).map((row) => {
            const unread = row.read_at === null;
            const Icon = unread ? BellRing : Bell;
            const start = row.starts_at ? Date.parse(row.starts_at) : Number.NaN;
            const created = Date.parse(row.created_at);
            return (
              <li
                key={row.id}
                className={`flex flex-wrap items-start justify-between gap-4 rounded-xl border p-4 ${
                  unread ? "border-ember-700 bg-paper-50" : "border-paper-200 bg-paper-100"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <p className="flex items-center gap-2 font-medium text-ink-950">
                    <Icon
                      aria-hidden="true"
                      size={18}
                      className={unread ? "text-ember-700" : "text-muted"}
                    />
                    {notificationTitle(row.kind, en)}
                  </p>
                  {Number.isFinite(start) && row.starts_at && (
                    <p className="text-sm text-muted">
                      {row.kind.endsWith("_cancelled")
                        ? en
                          ? "Previously scheduled for"
                          : "Ancienne date"
                        : en
                          ? "Scheduled for"
                          : "Prévu le"}{" "}
                      <time dateTime={row.starts_at}>{dates.format(start)}</time>
                    </p>
                  )}
                  {Number.isFinite(created) && (
                    <p className="text-sm text-muted">
                      {en ? "Received" : "Reçu"}{" "}
                      <time dateTime={row.created_at}>{dates.format(created)}</time>
                    </p>
                  )}
                </div>
                {unread && (
                  <form action={markNotificationRead.bind(null, en, row.id, current)}>
                    <button
                      type="submit"
                      className="rounded-full border border-ink-950 px-4 py-3 text-sm font-medium hover:bg-ink-950 hover:text-paper-50"
                    >
                      {en ? "Mark as read" : "Marquer comme lu"}
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {(current > 1 || rows.length > pageSize) && (
        <nav
          aria-label={heading}
          className="flex flex-wrap items-center justify-between gap-3 text-sm"
        >
          {current > 1 && (
            <a
              href={`?notifications=${current - 1}#notifications`}
              rel="prev"
              className="py-3 underline"
            >
              {en ? "Previous page" : "Page précédente"}
            </a>
          )}
          <span>Page {current}</span>
          {rows.length > pageSize && (
            <a
              href={`?notifications=${current + 1}#notifications`}
              rel="next"
              className="py-3 underline"
            >
              {en ? "Next page" : "Page suivante"}
            </a>
          )}
        </nav>
      )}
    </section>
  );
}
