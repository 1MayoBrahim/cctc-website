import { expect, it } from "vitest";
import { assignment, attendance } from "./shifts";
const shift = {
  profile_id: "00000000-0000-4000-8000-000000000111",
  title: "Welcome",
  location: "Centre",
  starts_at: "2026-03-08T01:30",
  ends_at: "2026-03-08T03:30",
};
it("uses elapsed Montréal time and rejects invalid or ambiguous times", () => {
  const row = assignment.parse(shift);
  expect(Date.parse(row.ends_at) - Date.parse(row.starts_at)).toBe(3600000);
  for (const ends_at of ["2026-03-08T01:30", "2026-03-08T02:30", "2026-03-09T04:30"])
    expect(assignment.safeParse({ ...shift, ends_at }).success).toBe(false);
  expect(
    assignment.safeParse({ ...shift, starts_at: "2026-11-01T01:30", ends_at: "2026-11-01T04:00" })
      .success,
  ).toBe(false);
});
it("counts only positive whole attendance minutes", () => {
  for (const minutes of ["0", "-1", "1.2", "1441", ""])
    expect(attendance.safeParse({ status: "attended", minutes }).success).toBe(false);
  expect(attendance.parse({ status: "attended", minutes: "135" }).minutes).toBe(135);
  for (const status of ["scheduled", "absent", "cancelled"])
    expect(attendance.parse({ status, minutes: "100" }).minutes).toBe(0);
});
