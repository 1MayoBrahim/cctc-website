import { expect, it } from "vitest";
import { notificationPage, notificationTitle } from "./notifications";
it("localizes decisions without showing raw internal keys", () => {
  expect(notificationTitle("membership_active", true)).toBe("Membership approved");
  expect(notificationTitle("event_confirmed", false)).toContain("confirmée");
  expect(notificationTitle("unknown", true)).toBe("Account update");
});
it("bounds notification pages", () => {
  for (const value of [undefined, ["3"], "0", "-1", "1.5", "100000"])
    expect(notificationPage(value)).toBe(1);
  expect(notificationPage("2")).toBe(2);
});
