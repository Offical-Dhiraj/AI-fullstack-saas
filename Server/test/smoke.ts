import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";

test("health, CORS and private routes without live credentials", async (t) => {
  process.env.DATABASE_URL = "postgresql://test:test@localhost/test";
  process.env.GROQ_API_KEY = "test";
  process.env.CLERK_SECRET_KEY = "sk_test_fake";
  process.env.CLERK_PUBLISHABLE_KEY = "pk_test_" + Buffer.from("example.clerk.accounts.dev$").toString("base64");
  process.env.CLIENT_URL = "https://example.invalid";
  const { default: app } = await import("../server.js");
  const server = app.listen(0, "127.0.0.1");
  t.after(() => { server.close(); });
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  const base = "http://127.0.0.1:" + address.port;
  const response = await fetch(base + "/health", { headers: { Origin: process.env.CLIENT_URL } });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(response.headers.get("access-control-allow-origin"), process.env.CLIENT_URL);
  for (const [method, path] of [
    ["GET", "/api/user/get-user-creations"],
    ["POST", "/api/ai/generate-article"],
    ["POST", "/api/ai/resume-review"],
  ]) {
    const result = await fetch(base + path, { method });
    assert.equal(result.status, 401, path);
  }
});
