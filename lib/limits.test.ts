import { afterEach, expect, it, vi } from "vitest";
import { createLimiter } from "./limits";
const shared = {
  url: "https://example.upstash.io",
  token: "synthetic-token",
  secret: "synthetic-secret".repeat(3),
};
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("normalizes identifiers, isolates actions and expires after five minutes", async () => {
  vi.useFakeTimers();
  const allowed = createLimiter();
  const counts = await Promise.all(
    Array.from({ length: 4 }, () => allowed("contact", " Person@EXAMPLE.test ")),
  );
  expect(counts).toEqual([true, true, true, false]);
  expect(await allowed("contact", "person@example.test")).toBe(false);
  expect(await allowed("contact", "other@example.test")).toBe(true);
  expect(await allowed("recovery", "person@example.test")).toBe(true);
  vi.advanceTimersByTime(300000);
  expect(await allowed("contact", "person@example.test")).toBe(true);
});
it("uses separate limits for code attempts, passwords and checkouts", async () => {
  const allowed = createLimiter();
  for (const [action, count] of [
    ["login", 20],
    ["signupCode", 6],
    ["recoveryCode", 6],
    ["checkout", 10],
  ] as const) {
    for (let i = 0; i < count; i++) expect(await allowed(action, "example")).toBe(true);
    expect(await allowed(action, "example")).toBe(false);
  }
});
it("shares only a stable keyed digest and respects a counter from another process", async () => {
  const send = vi.fn().mockImplementation(async () => Response.json({ result: 4 }));
  vi.stubGlobal("fetch", send);
  for (const email of ["A@example.test", "a@example.test"]) {
    expect(await createLimiter(shared)("newsletter", email)).toBe(false);
  }
  const options = send.mock.calls[0]?.[1];
  expect(options.body).toBe(send.mock.calls[1]?.[1].body);
  expect(options.body).not.toMatch(/example|synthetic|newsletter/i);
  expect(JSON.parse(options.body)).toEqual([
    "EVAL",
    expect.stringContaining("EXPIRE"),
    "1",
    expect.stringMatching(/^cctc:limits:[a-f0-9]{64}$/),
    "300",
  ]);
  expect(options.redirect).toBe("error");
});
it("keeps the local cap during an outage and never sends credentials to an invalid endpoint", async () => {
  const send = vi.fn().mockRejectedValue(new Error("offline"));
  vi.stubGlobal("fetch", send);
  expect(() => createLimiter({ ...shared, url: "https://example.test" })).toThrow();
  expect(() => createLimiter({ ...shared, secret: "" })).toThrow();
  expect(send).not.toHaveBeenCalled();
  const allowed = createLimiter(shared);
  for (let i = 0; i < 4; i++) expect(await allowed("signup", "id")).toBe(i < 3);
  expect(send).toHaveBeenCalledTimes(3);
});
