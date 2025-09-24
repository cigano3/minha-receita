export type PlanKey = "DAY_PASS" | "MONTHLY" | "YEARLY";

export interface PaymentsGateway {
  createCheckoutSession(userId: string, plan: PlanKey): Promise<{ url: string }>;
  handleWebhook(payload: any, sig: string): Promise<void>;
}

export const StripeGateway: PaymentsGateway = {
  async createCheckoutSession(userId: string, plan: PlanKey) {
    const priceMap: Record<PlanKey, string | undefined> = {
      DAY_PASS: process.env.STRIPE_PRICE_DAY_PASS,
      MONTHLY: process.env.STRIPE_PRICE_MONTHLY,
      YEARLY: process.env.STRIPE_PRICE_YEARLY,
    };
    const price = priceMap[plan];
    if (!price) return { url: "/assinatura" };
    const origin = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const { stripe } = await import("./stripe");
    const session = await stripe.checkout.sessions.create({
      mode: plan === "DAY_PASS" ? "payment" : "subscription",
      line_items: [{ price, quantity: 1 }],
      success_url: `${origin}/dashboard?checkout=success`,
      cancel_url: `${origin}/assinatura?checkout=cancel`,
      client_reference_id: userId,
      metadata: { userId, plan, price_id: price },
      expand: ["line_items"],
    });
    return { url: session.url || "/assinatura" };
  },
  async handleWebhook(payload: any, sig: string) {
    const { stripe, getWebhookSecret } = await import("./stripe");
    const secret = getWebhookSecret();
    const event = stripe.webhooks.constructEvent(payload, sig, secret);
    // Minimal stub: real logic handled in route for now
    void event;
  },
};


