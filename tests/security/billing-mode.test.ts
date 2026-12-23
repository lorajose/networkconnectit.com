import assert from "node:assert/strict";
import { test } from "node:test";
import { isBillingEnabled } from "../../lib/billing-mode";
import { resolveProjectPassStripeConfig } from "../../lib/contractor-os/project-pass-stripe-config";
import { resolveSubscriptionStripeConfig } from "../../lib/contractor-os/subscription-stripe-config";

test("only the explicit live/default modes enable billing", () => {
  assert.equal(isBillingEnabled(""), true);
  assert.equal(isBillingEnabled("live"), true);
  assert.equal(isBillingEnabled("internal-only"), false);
  assert.equal(isBillingEnabled("unexpected"), false);
});
test("internal-only disables providers even if stale live Stripe credentials exist", () => {
  assert.equal(resolveProjectPassStripeConfig({
    NCI_BILLING_MODE: "internal-only", STRIPE_SECRET_KEY: "sk_live_fixture",
    STRIPE_PROJECT_PASS_WEBHOOK_SECRET: "whsec_fixture"
  }).configured, false);
  assert.equal(resolveSubscriptionStripeConfig({
    NCI_BILLING_MODE: "internal-only", STRIPE_SECRET_KEY: "sk_live_fixture",
    STRIPE_SUBSCRIPTION_WEBHOOK_SECRET: "whsec_fixture",
    STRIPE_PRO_PRICE_ID: "price_fixture1", STRIPE_BUSINESS_PRICE_ID: "price_fixture2"
  }).configured, false);
});
