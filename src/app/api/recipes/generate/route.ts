import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getLimits } from "@/lib/pricing/plans";
import { verifyCaptcha } from "@/lib/security/captcha";
import { checkRate } from "@/lib/security/ratelimit";
import { SYSTEM_PROMPT, userPrompt } from "@/lib/ai/prompt";
import { generateRecipeJSON, MODEL_FREE, MODEL_PAID } from "@/lib/ai/llm";
import { estimateCostCents } from "@/lib/ai/pricing";
import { suggestAffiliateItems } from "@/lib/affiliates/links";
import { track, EVT } from "@/lib/analytics";
import { makeForensicTag } from "@/lib/security/forensics";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "0.0.0.0";
  if (!(await checkRate(ip, "gen"))) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const body = await req.json().catch(() => ({} as any));
  if (!(await verifyCaptcha(body.captcha))) return NextResponse.json({ error: "captcha" }, { status: 400 });

  const session = await auth();
  const user = session?.user;
  if (!user?.email) return NextResponse.json({ error: "auth" }, { status: 401 });

  const dbUser = await prisma.user.findUnique({
    where: { email: user.email },
    include: { subscription: true },
  });
  if (!dbUser) return NextResponse.json({ error: "auth" }, { status: 401 });
  const plan = dbUser.subscription?.plan ?? "FREE";
  const limits = getLimits(plan as any);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let counter = await prisma.usageCounter.findUnique({ where: { userId_date: { userId: dbUser.id, date: today } } });
  if (!counter) {
    counter = await prisma.usageCounter.create({ data: { userId: dbUser.id, date: today, count: 0, planAtUse: plan as any } });
  }
  if (counter.count >= limits.dailyMax) {
    track(EVT.LIMIT_BLOCKED, { plan, dailyMax: limits.dailyMax, userId: dbUser.id });
    return NextResponse.json({ error: "limit_reached", dailyMax: limits.dailyMax }, { status: 402 });
  }

  const prompt = userPrompt({
    plan: plan as any,
    tipoPrato: body.tipoPrato ?? body.dishType,
    estilo: limits.allowAdvanced ? (body.estilo ?? body.style) : "caseiro",
    ingredientes: body.ingredientes ?? body.ingredients ?? [],
    tempoMinutos: body.tempoMinutos,
    porcoes: body.porcoes,
  });

  const isPremium = plan !== "FREE";
  const { json, usage } = await generateRecipeJSON({ prompt, paid: isPremium });

  // Derive tokens, model and cost
  const promptTokens = (usage as any)?.prompt_tokens ?? Math.ceil(prompt.length / 4);
  const completionTokens = (usage as any)?.completion_tokens ?? 200;
  const model = isPremium ? (MODEL_PAID as const) : (MODEL_FREE as const);
  const costCents = estimateCostCents(model, promptTokens, completionTokens);

  // Affiliate items
  const affiliateItems = suggestAffiliateItems({ data: json });

  const rec = await prisma.recipe.create({
    data: {
      userId: dbUser.id,
      quizInputJson: body,
      llmModel: model,
      promptTokens,
      completionTokens,
      costCents,
      data: { ...(json as any), affiliateBox: { items: affiliateItems } } as any,
      isPremium,
      forensicTag: "pending",
    },
  });

  const forensic = makeForensicTag(dbUser.id, rec.id);
  await prisma.recipe.update({ where: { id: rec.id }, data: { forensicTag: forensic } });

  await prisma.usageCounter.update({
    where: { userId_date: { userId: dbUser.id, date: today } },
    data: { count: { increment: 1 } },
  });

  track(EVT.RECIPE_GENERATED, {
    plan,
    recipeId: rec.id,
    tokens_p: (usage as any)?.prompt_tokens || promptTokens,
    tokens_c: (usage as any)?.completion_tokens || completionTokens,
    cost_cents: costCents,
  });

  return NextResponse.json({ id: rec.id });
}


