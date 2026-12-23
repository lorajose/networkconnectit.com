import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const base = {
  ...process.env,
  NODE_ENV: "production",
  NCI_RUNTIME_ENV: "production",
  NCI_BILLING_MODE: "live",
  NCI_PREVIEW_ORIGIN: "",
  NEXTAUTH_SECRET: "ci-production-auth-key-8f4c2a7d91b6e305",
  NEXTAUTH_URL: "https://command.networkconnectit.com/api/auth",
  NEXT_PUBLIC_APP_BASE_PATH: "",
  DATABASE_URL: "mysql://ci:ci@db.example.internal:3306/command_center?sslaccept=strict",
  BID_STORAGE_DRIVER: "filesystem",
  BID_PRIVATE_STORAGE_ROOT: "/tmp/nci-private",
  ENABLE_FIRST_ADMIN_BOOTSTRAP: "false",
  FIRST_ADMIN_BOOTSTRAP_TOKEN: "",
  DATABASE_ADMIN_URL: "",
  NCI_ALLOW_DEMO_SEED: "false",
  NCI_DATABASE_TLS_MODE: "verify-identity",
  STRIPE_SECRET_KEY: "sk_live_ci_nci074",
  STRIPE_SUBSCRIPTION_WEBHOOK_SECRET: "whsec_ci_nci074",
  STRIPE_PRO_PRICE_ID: "price_cipro",
  STRIPE_BUSINESS_PRICE_ID: "price_cibusiness"
};

function gate(overrides = {}) {
  return spawnSync(process.execPath, ["scripts/production-release-gate.mjs"], {
    cwd: process.cwd(), env: { ...base, ...overrides }, encoding: "utf8"
  });
}

const valid = gate();
assert.equal(valid.status, 0, valid.stderr);
assert.match(valid.stdout, /environment checks passed/);

const legacyPath = gate({ NEXTAUTH_URL: "https://command.networkconnectit.com/tools/command-center/api/auth", NEXT_PUBLIC_APP_BASE_PATH: "/tools/command-center" });
assert.notEqual(legacyPath.status, 0);
assert.match(legacyPath.stderr, /must be empty/);

const wrongHost = gate({ NEXTAUTH_URL: "https://example.com/api/auth" });
assert.notEqual(wrongHost.status, 0);
assert.match(wrongHost.stderr, /production host must be command\.networkconnectit\.com/);

const demoSeed = gate({ NCI_ALLOW_DEMO_SEED: "true" });
assert.notEqual(demoSeed.status, 0);
assert.match(demoSeed.stderr, /DEMO_SEED must be disabled/);

const nci074Recovery = gate({ NCI_RECOVER_NCI074: "1" });
assert.notEqual(nci074Recovery.status, 0);
assert.match(nci074Recovery.stderr, /NCI_RECOVER_NCI074 recovery flag must be disabled/);

const stripeTestKey = gate({ STRIPE_SECRET_KEY: "sk_test_ci_nci074" });
assert.notEqual(stripeTestKey.status, 0);
assert.match(stripeTestKey.stderr, /live-mode Stripe key/);

const missingSubscriptionWebhook = gate({ STRIPE_SUBSCRIPTION_WEBHOOK_SECRET: "" });
assert.notEqual(missingSubscriptionWebhook.status, 0);
assert.match(missingSubscriptionWebhook.stderr, /SUBSCRIPTION_WEBHOOK_SECRET must be configured/);

const duplicateSubscriptionPrices = gate({ STRIPE_BUSINESS_PRICE_ID: "price_cipro" });
assert.notEqual(duplicateSubscriptionPrices.status, 0);
assert.match(duplicateSubscriptionPrices.stderr, /must be different/);

const missingTls = gate({ NCI_DATABASE_TLS_MODE: "" });
assert.notEqual(missingTls.status, 0);
assert.match(missingTls.stderr, /DATABASE_TLS_MODE must explicitly require TLS/);

const declaredVerifiedTlsWithoutUrlTls = gate({ DATABASE_URL: "mysql://ci:ci@db.example.internal:3306/command_center", NCI_DATABASE_TLS_MODE: "verify-identity" });
assert.notEqual(declaredVerifiedTlsWithoutUrlTls.status, 0);
assert.match(declaredVerifiedTlsWithoutUrlTls.stderr, /sslaccept=strict/);

const loopbackDb = gate({ DATABASE_URL: "mysql://ci:ci@127.0.0.1:3306/command_center" });
assert.notEqual(loopbackDb.status, 0);
assert.match(loopbackDb.stderr, /must not point to loopback/);

const discreteLoopbackDb = gate({ DATABASE_URL: "", DB_HOST: "127.0.0.1", DB_NAME: "command_center", DB_USER: "ci" });
assert.notEqual(discreteLoopbackDb.status, 0);
assert.match(discreteLoopbackDb.stderr, /DB_HOST must not point to loopback/);

const designFilesystem = gate({ DESIGN_STORAGE_DRIVER: "filesystem", DESIGN_PRIVATE_STORAGE_ROOT: "/srv/nci-private", BID_STORAGE_DRIVER: "", BID_PRIVATE_STORAGE_ROOT: "" });
assert.equal(designFilesystem.status, 0, designFilesystem.stderr);

const relativePrivateRoot = gate({ DESIGN_STORAGE_DRIVER: "filesystem", DESIGN_PRIVATE_STORAGE_ROOT: "relative/private", BID_PRIVATE_STORAGE_ROOT: "" });
assert.notEqual(relativePrivateRoot.status, 0);
assert.match(relativePrivateRoot.stderr, /absolute path/);

const publicPrivateRoot = gate({ DESIGN_STORAGE_DRIVER: "filesystem", DESIGN_PRIVATE_STORAGE_ROOT: `${process.cwd()}/public/private-evidence`, BID_PRIVATE_STORAGE_ROOT: "" });
assert.notEqual(publicPrivateRoot.status, 0);
assert.match(publicPrivateRoot.stderr, /outside the public directory/);

const incompleteObjectStorage = gate({ DESIGN_STORAGE_DRIVER: "supabase", DESIGN_SUPABASE_URL: "https://storage.invalid", DESIGN_SUPABASE_SERVICE_ROLE_KEY: "", DESIGN_SUPABASE_BUCKET: "private-evidence", BID_SUPABASE_SERVICE_ROLE_KEY: "" });
assert.notEqual(incompleteObjectStorage.status, 0);
assert.match(incompleteObjectStorage.stderr, /requires URL, service-role key and bucket/);

console.log("PASS release gate: auth, live Stripe, database TLS and private storage configuration.");

const previewConfig = {
  NCI_RUNTIME_ENV: "preview",
  NCI_PREVIEW_ORIGIN: "https://preview.example.com",
  NEXTAUTH_URL: "https://preview.example.com/api/auth",
  STRIPE_SECRET_KEY: "sk_test_ci_preview",
  STRIPE_PROJECT_PASS_WEBHOOK_SECRET: "whsec_ci_preview"
};
const preview = gate(previewConfig);
assert.equal(preview.status, 0, preview.stderr);
assert.match(preview.stdout, /Preview environment checks passed/);
assert.match(preview.stderr, /NOT isolated/);
for (const overrides of [
  { STRIPE_SECRET_KEY: "sk_live_ci_preview" },
  { NEXTAUTH_URL: base.NEXTAUTH_URL, NCI_PREVIEW_ORIGIN: "https://command.networkconnectit.com" },
  { NCI_PREVIEW_ORIGIN: "" },
  { NCI_PREVIEW_ORIGIN: "https://different.example.com" },
  { NEXTAUTH_URL: "http://preview.example.com/api/auth", NCI_PREVIEW_ORIGIN: "http://preview.example.com" },
  { STRIPE_PROJECT_PASS_WEBHOOK_SECRET: "" },
  { NCI_DATABASE_TLS_MODE: "" },
  { NCI_RECOVER_ALERT_SCHEMA: "1" },
  { BID_PRIVATE_STORAGE_ROOT: "public" },
  { NCI_RUNTIME_ENV: "preveiw" }
]) {
  const result = gate({ ...previewConfig, ...overrides });
  assert.notEqual(result.status, 0, `Unsafe Preview configuration accepted: ${JSON.stringify(overrides)}`);
}
console.log("PASS Preview gate: explicit environment, exact HTTPS origin, test-only Stripe and retained security checks.");

const internalOnlyConfig = {
  NCI_BILLING_MODE: "internal-only",
  STRIPE_SECRET_KEY: "", STRIPE_SUBSCRIPTION_WEBHOOK_SECRET: "",
  STRIPE_PROJECT_PASS_WEBHOOK_SECRET: "", STRIPE_PRO_PRICE_ID: "",
  STRIPE_BUSINESS_PRICE_ID: ""
};
const internalOnly = gate(internalOnlyConfig);
assert.equal(internalOnly.status, 0, internalOnly.stderr);
assert.match(internalOnly.stderr, /Internal-only operational mode/);
assert.equal(gate({ ...previewConfig, ...internalOnlyConfig }).status, 0);
for (const overrides of [
  { NCI_DATABASE_TLS_MODE: "" },
  { DATABASE_URL: "mysql://ci:ci@db.example.internal:3306/command_center" },
  { NEXTAUTH_SECRET: "" },
  { NEXTAUTH_URL: "https://other.example.com/api/auth" },
  { BID_PRIVATE_STORAGE_ROOT: "public" },
  { NCI_ALLOW_DEMO_SEED: "true" },
  { ENABLE_FIRST_ADMIN_BOOTSTRAP: "true" },
  { NCI_RECOVER_NCI049: "1" },
  { NCI_BILLING_MODE: "internal" }
]) {
  const r = gate({ ...internalOnlyConfig, ...overrides });
  assert.notEqual(r.status, 0, "Unsafe internal mode configuration accepted");
}
assert.notEqual(gate({ ...internalOnlyConfig, NCI_BILLING_MODE: "" }).status, 0,
  "Unset mode must default to live and demand real Stripe");
console.log("PASS internal-only gate: no billing secrets needed; all other production safeguards retained.");
