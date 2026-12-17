import { createHash } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { manage, sendRequest, subscribe } from "./actions";
const rpc = vi.hoisted(() => vi.fn());
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ rpc }) }));
vi.mock("@/lib/env", () => ({ publicEnv: { NEXT_PUBLIC_SITE_URL: "https://example.test" } }));
vi.mock("@/lib/server-env", () => ({
  serverEnv: {
    SUPABASE_SERVICE_ROLE_KEY: "test",
    RESEND_API_KEY: "test",
    RESEND_FROM_NAME: "Centre",
    RESEND_FROM_EMAIL: "centre@example.test",
  },
}));
afterEach(() => {
  vi.unstubAllGlobals();
  rpc.mockReset();
});
it("rejects filled spam fields before processing either form", async () => {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    website: "filled",
    kind: "contact",
    full_name: "Test User",
    email: "trap@example.test",
    message: "Hello",
    consent: "on",
  }))
    form.set(key, value);
  expect(await sendRequest("ready", form)).toBe("invalid");
  expect(await subscribe("fr", "ready", form)).toBe("invalid");
  expect(rpc).not.toHaveBeenCalled();
});
it("returns the same newsletter result when repeated submissions are limited", async () => {
  const form = new FormData();
  form.set("email", "repeat@example.test");
  form.set("consent", "on");
  rpc.mockResolvedValue({ data: false, error: null });
  for (let i = 0; i < 4; i++) expect(await subscribe("en", "ready", form)).toBe("requested");
  expect(rpc).toHaveBeenCalledTimes(3);
});
it("emails separate confirmation and opt-out codes and submits only their digests", async () => {
  const send = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal("fetch", send);
  rpc.mockResolvedValue({ data: true, error: null });
  const form = new FormData();
  form.set("email", "person@example.test");
  form.set("consent", "on");
  expect(await subscribe("en", "ready", form)).toBe("requested");
  const mail = JSON.parse(send.mock.calls[0]?.[1].body);
  const codes = mail.text.match(/^[a-f0-9]{32}$/gm);
  expect(codes).toHaveLength(2);
  expect(codes[0]).not.toEqual(codes[1]);
  const digest = (code: string) => createHash("sha256").update(code).digest("hex");
  expect(rpc).toHaveBeenCalledWith("request_newsletter", {
    subscriber_email: "person@example.test",
    subscriber_locale: "en",
    token_digest: digest(codes[0]),
    unsubscribe_digest: digest(codes[1]),
  });
  for (const [i, action] of ["confirm", "unsubscribe"].entries()) {
    form.set("action", action);
    form.set("code", codes[i]);
    expect(await manage("ready", form)).toBe(i === 0 ? "confirmed" : "removed");
    expect(rpc).toHaveBeenLastCalledWith(`${action}_newsletter`, {
      token_digest: digest(codes[i]),
    });
  }
  rpc.mockResolvedValue({ data: false, error: null });
  expect(await subscribe("en", "ready", form)).toBe("requested");
  expect(send).toHaveBeenCalledTimes(1);
});
