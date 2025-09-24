import prisma from "@/lib/db";
import { getLimits } from "@/lib/pricing/plans";

export async function getUserPlan(userId: string) {
  const sub = await prisma.subscription.findUnique({ where: { userId } });
  return sub?.plan || "FREE";
}

export async function getTodayUsage(userId: string) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const usage = await prisma.usageCounter.findFirst({ where: { userId, date: start } });
  return usage || null;
}

export async function incrementUsage(userId: string, { recipes = 0 } = {}) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  await prisma.usageCounter.upsert({
    where: { userId_date: { userId, date: start } },
    create: { userId, date: start, count: recipes, planAtUse: await getUserPlan(userId) },
    update: { count: { increment: recipes } },
  });
}

export async function canGenerateRecipe(userId: string) {
  const totalRecipes = await prisma.recipe.count({ where: { userId } });
  if (totalRecipes === 0) {
    return { allowed: true, reason: "first_free", remaining: 1 } as const;
    }
  const plan = await getUserPlan(userId);
  if (plan === "FREE") {
    return { allowed: false, reason: "paywall", remaining: 0 } as const;
  }
  const limits = getLimits(plan);
  const usage = await getTodayUsage(userId);
  const used = usage?.count || 0;
  const remaining = Math.max(0, limits.dailyMax - used);
  return { allowed: remaining > 0, reason: remaining > 0 ? "ok" : "limit", remaining } as const;
}


