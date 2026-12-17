import { expect, it } from "vitest";
import { cad, giving, queueTotal } from "./dashboard";
it("distinguishes missing or partial queues from zero", () => {
  expect(queueTotal(null, undefined, 1, 25)).toBeNull();
  expect(queueTotal(null, 26, 1, 25)).toBeNull();
  expect(queueTotal(null, 0, 2, 25)).toBeNull();
  expect(queueTotal(null, 0, 1, 25)).toBe(0);
  expect(queueTotal(83, 26, 2, 25)).toBe(83);
});
it("requires separate valid totals for both ledgers", () => {
  const data = { donation_count: 2, donation_cents: 12550, test_count: 1, test_cents: 500 };
  expect(giving.parse(data)).toEqual(data);
  for (const cents of [null, -1, 1.2, Number.MAX_SAFE_INTEGER + 1])
    expect(giving.safeParse({ ...data, test_cents: cents }).success).toBe(false);
  expect(cad(12550, true)).toContain("125.50");
  expect(cad(12550, false)).toContain("125,50");
});
