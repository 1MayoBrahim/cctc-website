import { createHmac, randomBytes } from "node:crypto";

// Attempts per action and identifier in a five-minute window.
const limits = {
  contact: 3,
  newsletter: 3,
  signup: 3,
  recovery: 3,
  signupCode: 6,
  recoveryCode: 6,
  login: 20,
  checkout: 10,
};
const seconds = 300;
const increment =
  "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n";

export function createLimiter(shared?: { url: string; token: string; secret: string }) {
  const secret = shared?.secret || randomBytes(32);
  const endpoint = shared && URL.parse(shared.url);
  if (
    shared &&
    (!endpoint ||
      endpoint.protocol !== "https:" ||
      endpoint.origin !== shared.url ||
      !endpoint.hostname.endsWith(".upstash.io") ||
      !shared.token ||
      shared.secret.length < 32 ||
      shared.secret === shared.token)
  ) {
    throw new Error("Check shared rate limit configuration");
  }
  const counters = new Map<string, number>();
  function local(key: string, limit: number) {
    const previous = counters.get(key);
    if (previous === undefined) {
      if (counters.size >= 10000) return false;
      setTimeout(() => counters.delete(key), seconds * 1000).unref();
    }
    const count = (previous ?? 0) + 1;
    counters.set(key, count);
    return count <= limit;
  }
  return async (action: keyof typeof limits, identifier: string) => {
    const digest = createHmac("sha256", secret)
      .update(`cctc:limits:v1:${action}:${identifier.trim().toLowerCase()}`)
      .digest("hex");
    const key = `cctc:limits:${digest}`;
    const limit = limits[action];
    if (!local(key, limit)) return false;
    if (!shared || !endpoint) return true;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(2000),
        headers: { Authorization: `Bearer ${shared.token}`, "Content-Type": "application/json" },
        body: JSON.stringify(["EVAL", increment, "1", key, String(seconds)]),
      });
      if (response.ok) {
        const { result } = await response.json();
        if (Number.isSafeInteger(result) && result > 0) return result <= limit;
      }
    } catch {
      // Keep an instance-local limit during a shared service outage.
    }
    return true;
  };
}
