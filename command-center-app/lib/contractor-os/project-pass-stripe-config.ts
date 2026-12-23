import { isBillingEnabled } from "../billing-mode";
export type ProjectPassStripeConfig = {
  secretKey: string;
  webhookSecret: string;
};

export type ProjectPassStripeConfigResolution =
  | { configured: true; config: ProjectPassStripeConfig }
  | { configured: false; reason: "STRIPE_NOT_CONFIGURED" };

type ProjectPassStripeEnv = {
  NCI_BILLING_MODE?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_PROJECT_PASS_WEBHOOK_SECRET?: string;
};

/**
 * Server-only Stripe configuration for Project Pass.
 *
 * Secrets are intentionally read only from process.env and must never be
 * exposed to the browser or committed to source control. The provider remains
 * fail-closed until both the API key and webhook signing secret are present.
 */
export function resolveProjectPassStripeConfig(
  env?: ProjectPassStripeEnv
): ProjectPassStripeConfigResolution {
  const source: ProjectPassStripeEnv = env ?? {
    NCI_BILLING_MODE: process.env.NCI_BILLING_MODE,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    STRIPE_PROJECT_PASS_WEBHOOK_SECRET:
      process.env.STRIPE_PROJECT_PASS_WEBHOOK_SECRET,
  };
  if (!isBillingEnabled(source.NCI_BILLING_MODE)) {
    return { configured: false, reason: "STRIPE_NOT_CONFIGURED" };
  }
  const secretKey = source.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = source.STRIPE_PROJECT_PASS_WEBHOOK_SECRET?.trim();

  if (!secretKey || !webhookSecret) {
    return {
      configured: false,
      reason: "STRIPE_NOT_CONFIGURED",
    };
  }

  return {
    configured: true,
    config: {
      secretKey,
      webhookSecret,
    },
  };
}
