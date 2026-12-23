import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import { setTimeout as wait } from "node:timers/promises";

// This is a self-contained read-only HTTP test against a freshly built app;
// never invoke the deployment/startup migration command or real Stripe.
// Even populated fixture keys must not enable payment functionality.
if (process.env.CI !== "true") throw new Error("Run this test only in isolated CI.");
const probe = createServer();
probe.listen(0, "127.0.0.1");
await once(probe, "listening");
const { port } = probe.address();
await new Promise((resolve, reject) => probe.close((err) => err ? reject(err) : resolve()));
const origin = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
  env: {
    ...process.env, NODE_ENV: "production", NCI_BILLING_MODE: "internal-only",
    DATABASE_URL: "mysql://no_user:no_password@127.0.0.1:1/no_db",
    NEXTAUTH_URL: origin + "/api/auth",
    NEXTAUTH_SECRET: "ci-only-internal-http-auth-proof-key",
    STRIPE_SECRET_KEY: "sk_live_disposable_fixture",
    STRIPE_SUBSCRIPTION_WEBHOOK_SECRET: "whsec_disposable_fixture",
    STRIPE_PROJECT_PASS_WEBHOOK_SECRET: "whsec_disposable_fixture",
    STRIPE_PRO_PRICE_ID: "price_fixture1", STRIPE_BUSINESS_PRICE_ID: "price_fixture2"
  },
  stdio: "ignore"
});
try {
  let health;
  for (let i = 0; i < 60 && !health?.ok; i++) {
    if (child.exitCode !== null) throw new Error("Test app startup failed");
    try { health = await fetch(origin + "/api/health"); } catch {}
    if (!health?.ok) await wait(500);
  }
  assert.equal(health?.status, 200);
  assert.equal((await health.json()).ok, true);
  const login = await fetch(origin + "/login", { redirect: "manual" });
  assert.equal(login.status, 200);
  assert.match(await login.text(), /Sign in to Command Center/);
  for (const path of ["/dashboard", "/billing", "/projects/fixture/project-pass", "/projects/fixture/project-pass/return"]) {
    const response = await fetch(origin + path, { redirect: "manual" });
    assert.ok([302, 303, 307, 308, 404].includes(response.status), `${path}: ${response.status}`);
    if (response.status !== 404) assert.match(response.headers.get("location") ?? "", /login/);
  }
  for (const path of ["/register", "/signup", "/bootstrap/first-admin"]) {
    assert.equal((await fetch(origin + path, { redirect: "manual" })).status, 404, path);
  }
  const routes = {
    "/api/subscriptions/checkout": "POST",
    "/api/subscriptions/change": "POST",
    "/api/subscriptions/change/scheduled": "DELETE",
    "/api/subscriptions/webhook/stripe": "POST",
    "/api/project-pass/checkout": "POST",
    "/api/project-pass/access": "GET",
    "/api/project-pass/premium-output": "POST",
    "/api/project-pass/webhook/stripe": "POST"
  };
  for (const [path, method] of Object.entries(routes)) {
    const r = await fetch(origin + path, { method, redirect: "manual", headers: { "Content-Type": "application/json", "Stripe-Signature": "invalid-fixture" }, ...(method === "POST" ? { body: "{}" } : {}) });
    assert.equal(r.status, 404, path);
    assert.equal((await r.json()).code, "BILLING_DISABLED", path);
    assert.match(r.headers.get("cache-control") ?? "", /no-store/, path);
  }
  console.log("Internal-only HTTP verified: health/login, protected pages, no self-service signup/bootstrap, all 8 payment/access/webhook routes closed.");
} finally {
  child.kill("SIGTERM");
}
