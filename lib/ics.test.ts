import { describe, expect, it } from "vitest";
import { buildIcs, buildIcsCalendar } from "./ics";

const base = {
  uid: "atelier@cctc-td.ca",
  start: "2099-01-06T14:00:00Z",
  end: "2099-01-06T15:00:00Z",
  summary: "Atelier de lecture",
};
const now = new Date("2026-12-17T09:00:00Z");

describe("buildIcs", () => {
  it("wraps a valid VEVENT with required headers and CRLF line endings", () => {
    const text = buildIcs(base, now);
    expect(text).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(text).toMatch(/\r\nEND:VCALENDAR\r\n$/);
    expect(text).toContain("VERSION:2.0");
    expect(text).toContain("PRODID:-//CCTC//Events//EN");
    expect(text).toContain("BEGIN:VEVENT");
    expect(text).toContain("END:VEVENT");
  });

  it("formats datetimes as UTC YYYYMMDDTHHMMSSZ", () => {
    const text = buildIcs(base, now);
    expect(text).toContain("DTSTAMP:20261217T090000Z");
    expect(text).toContain("DTSTART:20990106T140000Z");
    expect(text).toContain("DTEND:20990106T150000Z");
  });

  it("escapes commas, semicolons, backslashes, and newlines in text fields", () => {
    const text = buildIcs(
      {
        ...base,
        summary: "Workshop; drinks, snacks",
        description: "Line one\nLine two\\with slash",
        location: "123 Main St, Laval",
      },
      now,
    );
    expect(text).toContain("SUMMARY:Workshop\\; drinks\\, snacks");
    expect(text).toContain("DESCRIPTION:Line one\\nLine two\\\\with slash");
    expect(text).toContain("LOCATION:123 Main St\\, Laval");
  });

  it("omits optional fields when absent", () => {
    const text = buildIcs(base, now);
    expect(text).not.toContain("DESCRIPTION:");
    expect(text).not.toContain("LOCATION:");
    expect(text).not.toContain("URL:");
  });

  it("throws on an invalid date", () => {
    expect(() => buildIcs({ ...base, start: "not-a-date" }, now)).toThrow(/Invalid date/);
  });
});

describe("buildIcsCalendar", () => {
  it("emits a bare VCALENDAR wrapper when the event list is empty", () => {
    const text = buildIcsCalendar([], now);
    expect(text).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(text).toMatch(/\r\nEND:VCALENDAR\r\n$/);
    expect(text).not.toContain("BEGIN:VEVENT");
  });

  it("concatenates one VEVENT block per event in order", () => {
    const second = {
      uid: "concert@cctc-td.ca",
      start: "2099-02-10T19:00:00Z",
      end: "2099-02-10T21:00:00Z",
      summary: "Concert",
    };
    const text = buildIcsCalendar([base, second], now);
    const bodies = text.match(/BEGIN:VEVENT/g);
    expect(bodies).toHaveLength(2);
    expect(text).toContain("UID:atelier@cctc-td.ca");
    expect(text).toContain("UID:concert@cctc-td.ca");
    expect(text.indexOf("UID:atelier")).toBeLessThan(text.indexOf("UID:concert"));
  });
});

it("folds calendar lines at 75 bytes without splitting Unicode", () => {
  const summary = "Été 🌿".repeat(30);
  const text = buildIcs({ ...base, summary }, now);
  for (const line of text.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
  expect(text.replaceAll("\r\n ", "")).toContain(summary);
});
