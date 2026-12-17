import { z } from "zod";
import { toInstant } from "./cms";
const time = z.string().transform(toInstant).pipe(z.string().datetime());
export const assignment = z
  .object({
    profile_id: z.string().uuid(),
    title: z.string().trim().min(1).max(120),
    location: z.string().trim().min(1).max(160),
    starts_at: time,
    ends_at: time,
  })
  .refine(({ starts_at, ends_at }) => {
    const duration = Date.parse(ends_at) - Date.parse(starts_at);
    return duration > 0 && duration <= 86400000;
  });
export const attendance = z
  .discriminatedUnion("status", [
    z.object({
      status: z.literal("attended"),
      minutes: z
        .string()
        .regex(/^\d{1,4}$/)
        .transform(Number)
        .pipe(z.number().int().min(1).max(1440)),
    }),
    z.object({ status: z.enum(["scheduled", "cancelled", "absent"]) }),
  ])
  .transform((input) => ({
    status: input.status,
    minutes: input.status === "attended" ? input.minutes : 0,
  }));
export function shiftLabels(en: boolean) {
  return en
    ? { scheduled: "Scheduled", attended: "Attended", absent: "Absent", cancelled: "Cancelled" }
    : {
        scheduled: "Prévu",
        attended: "Présence confirmée",
        absent: "Absence",
        cancelled: "Annulé",
      };
}
