import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-06-20",
});

export function getPriceId(plan: "DAY_PASS" | "MONTHLY" | "YEARLY") {
  switch (plan) {
    case "DAY_PASS": return process.env.STRIPE_PRICE_DAY_PASS || ""; // TODO: configure in Stripe
    case "MONTHLY": return process.env.STRIPE_PRICE_MONTHLY || "";    // TODO: configure in Stripe
    case "YEARLY": return process.env.STRIPE_PRICE_YEARLY || "";      // TODO: configure in Stripe
  }
}

export function getWebhookSecret() {
  return process.env.STRIPE_WEBHOOK_SECRET || ""; // TODO: set via Stripe CLI/dashboard
}

export const PRICE_TO_PLAN: Record<string, "DAY_PASS" | "MONTHLY" | "YEARLY"> = {
  [process.env.STRIPE_PRICE_DAY_PASS || "price_day_pass_unknown"]: "DAY_PASS",
  [process.env.STRIPE_PRICE_MONTHLY || "price_monthly_unknown"]: "MONTHLY",
  [process.env.STRIPE_PRICE_YEARLY || "price_yearly_unknown"]: "YEARLY",
};


