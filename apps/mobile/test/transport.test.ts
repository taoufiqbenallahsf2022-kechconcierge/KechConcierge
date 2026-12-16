import { test } from "node:test";
import assert from "node:assert/strict";
import { ApiError, sendRequest } from "../src/lib/transport.ts";
const identity = {
  visitorId: "visitor-1234567890123456",
  journeyId: "journey-1234567890123456",
  sessionId: "session-1234567890123456",
  token: "test-token",
};
test("authenticated calls carry the existing API identity and preserve plan selection", async (t) => {
  const calls: { url: string; options: RequestInit }[] = [];
  t.mock.method(
    globalThis,
    "fetch",
    async (url: string, options: RequestInit) => {
      calls.push({ url, options });
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    },
  );
  const result = await sendRequest(
    "https://api.example.test",
    "/trip-cart/items",
    identity,
    "POST",
    { planId: "plan-42" },
  );
  assert.deepEqual(result, { ok: true });
  assert.equal(calls[0].url, "https://api.example.test/api/trip-cart/items");
  const headers = calls[0].options.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer test-token");
  assert.equal(headers["x-visitor-id"], identity.visitorId);
  assert.equal(headers["x-journey-id"], identity.journeyId);
  assert.deepEqual(JSON.parse(calls[0].options.body as string), {
    planId: "plan-42",
  });
});
test("401 stays an error and never retries a write as anonymous", async (t) => {
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => {
    calls++;
    return new Response(
      JSON.stringify({ message: "Expired", code: "TOKEN_EXPIRED" }),
      { status: 401 },
    );
  });
  await assert.rejects(
    () =>
      sendRequest(
        "https://api.example.test",
        "/contact-requests",
        identity,
        "POST",
        {},
      ),
    (e: unknown) =>
      e instanceof ApiError && e.status === 401 && e.code === "TOKEN_EXPIRED",
  );
  assert.equal(calls, 1);
});
test("204 typing response needs no JSON body", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 204 }),
  );
  assert.equal(
    await sendRequest(
      "https://api.example.test",
      "/chats/one/typing",
      identity,
      "POST",
      { typing: true },
    ),
    undefined,
  );
});
test("network failures produce a recoverable message", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("socket disconnected");
  });
  await assert.rejects(
    () => sendRequest("https://api.example.test", "/products/home", identity),
    /Unable to connect/,
  );
});
