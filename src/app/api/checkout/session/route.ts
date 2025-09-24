import { NextResponse } from "next/server";
import { StripeGateway, PlanKey } from "@/lib/payments/gateway";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "auth" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { plan?: PlanKey };
  const plan = body.plan || "MONTHLY";
  const { url } = await StripeGateway.createCheckoutSession(userId, plan);
  return NextResponse.json({ ok: true, url });
}


