import { NextResponse } from "next/server";
import { stripe, PRICE_TO_PLAN, getWebhookSecret } from "@/lib/payments/stripe";
import prisma from "@/lib/db";
import { track, EVT } from "@/lib/analytics";

export const config = { api: { bodyParser: false } } as const;

export async function POST(req: Request) {
  const testMode = process.env.TEST_MODE === "1";
  let event: any;
  if (testMode) {
    event = await req.json().catch(() => ({}));
  } else {
    const sig = req.headers.get("stripe-signature") || "";
    const rawBody = await req.text();
    try {
      event = stripe.webhooks.constructEvent(rawBody, sig, getWebhookSecret());
    } catch (err) {
      return new NextResponse("Invalid signature", { status: 400 });
    }
  }

  // Save PaymentEvent
  try {
    const obj = event?.data?.object || {};
    const userIdFromEvent = obj?.client_reference_id || obj?.metadata?.userId || "";
    await prisma.paymentEvent.create({
      data: {
        userId: String(userIdFromEvent || ""),
        provider: "stripe",
        type: String(event?.type || "unknown"),
        refId: String(obj?.id || ""),
        payload: event as any,
      },
    });
  } catch {}

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as any;
      const refUserId = session.client_reference_id || session.metadata?.userId;
      const linePriceId = session?.line_items?.data?.[0]?.price?.id || session?.metadata?.price_id;
      const plan = (PRICE_TO_PLAN[linePriceId as string] as any) || (session.metadata?.plan as any) || "MONTHLY";
      if (session.mode === "subscription" && session.subscription) {
        const sub = await stripe.subscriptions.retrieve(session.subscription as string);
        const customerId = sub.customer as string;
        const email = session.customer_details?.email || session.customer_email || session.metadata?.email;
        const user = (email ? await prisma.user.findUnique({ where: { email } }) : null) || (refUserId ? await prisma.user.findUnique({ where: { id: refUserId } }) : null) || (await prisma.user.findFirst({ where: { subscription: { stripeCustomerId: customerId } } }));
        if (user) {
          await prisma.subscription.upsert({
            where: { userId: user.id },
            create: {
              userId: user.id,
              plan,
              status: "ACTIVE",
              stripeCustomerId: customerId,
              stripeSubId: sub.id,
              periodStart: new Date(sub.current_period_start * 1000),
              periodEnd: new Date(sub.current_period_end * 1000),
            },
            update: {
              status: "ACTIVE",
              stripeSubId: sub.id,
              periodStart: new Date(sub.current_period_start * 1000),
              periodEnd: new Date(sub.current_period_end * 1000),
            },
          });
          const priceId = sub.items.data[0]?.price?.id;
          track(EVT.CHECKOUT_COMPLETED, { plan, userId: user.id, priceId });
        }
      } else if (session.mode === "payment" && refUserId && plan === "DAY_PASS") {
        const now = new Date();
        const end = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        await prisma.subscription.upsert({
          where: { userId: refUserId },
          create: { userId: refUserId, plan: "DAY_PASS", status: "ACTIVE", periodStart: now, periodEnd: end },
          update: { plan: "DAY_PASS", status: "ACTIVE", periodStart: now, periodEnd: end },
        });
        track(EVT.CHECKOUT_COMPLETED, { plan: "DAY_PASS", userId: refUserId, priceId: linePriceId });
      }
      break;
    }
    case "invoice.payment_failed":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const stripeSubId = sub.id as string;
      await prisma.subscription.updateMany({
        where: { stripeSubId },
        data: { status: "CANCELED" },
      });
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}


