import { afterEach, expect, it, vi } from "vitest";
import { book } from "./actions";
const { rpc, getUser } = vi.hoisted(() => ({ rpc: vi.fn(), getUser: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: () => ({ rpc, auth: { getUser } }) }));
afterEach(() => {
  vi.resetAllMocks();
});
function input() {
  const form = new FormData();
  form.set("slug", "été-2027");
  form.set("consent", "on");
  form.set("profile_id", "someone-else");
  return form;
}
it("requires consent, a valid slug and a verified account", async () => {
  const form = input();
  form.delete("consent");
  expect(await book("event", "ready", form)).toBe("invalid");
  form.set("consent", "on");
  form.set("slug", "../hidden");
  expect(await book("service", "ready", form)).toBe("invalid");
  getUser.mockResolvedValue({ data: { user: {} } });
  expect(await book("event", "ready", input())).toBe("verify");
  expect(rpc).not.toHaveBeenCalled();
});
it("only sends the selected slug and consent, returning actionable errors", async () => {
  getUser.mockResolvedValue({ data: { user: { email_confirmed_at: "verified" } } });
  rpc
    .mockResolvedValueOnce({ error: { code: "P0001" } })
    .mockResolvedValueOnce({ error: null })
    .mockResolvedValueOnce({ error: { code: "P0002" } });
  expect(await book("event", "ready", input())).toBe("full");
  expect(rpc).toHaveBeenCalledWith("register_event", {
    event_slug: "été-2027",
    consent_given: true,
  });
  expect(await book("service", "ready", input())).toBe("done");
  expect(rpc).toHaveBeenCalledWith("request_service", {
    service_slug: "été-2027",
    consent_given: true,
  });
  expect(await book("event", "ready", input())).toBe("closed");
});
