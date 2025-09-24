import prisma from "@/lib/db";

async function main() {
  const demo = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    create: { email: "demo@example.com", name: "Demo" },
    update: {},
  });

  // Create a monthly subscription valid now
  const now = new Date();
  const end = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  await prisma.subscription.upsert({
    where: { userId: demo.id },
    create: { userId: demo.id, plan: "MONTHLY", status: "ACTIVE", periodStart: now, periodEnd: end },
    update: { plan: "MONTHLY", status: "ACTIVE", periodStart: now, periodEnd: end },
  });

  // Create two mock recipes
  for (const title of ["Bolo de Cenoura", "Massa ao Sugo"]) {
    await prisma.recipe.create({
      data: {
        userId: demo.id,
        quizInputJson: { seed: true, title },
        llmModel: "FREE",
        promptTokens: 10,
        completionTokens: 100,
        costCents: 0,
        forensicTag: "seed",
        data: {
          title,
          servings: 4,
          difficulty: "fácil",
          timeMinutes: 40,
          ingredients: [{ name: "Ingrediente", qty: "1x" }],
          steps: [{ order: 1, text: "Misture tudo" }],
          tips: ["Sirva quente"],
          affiliateBox: undefined,
        },
      },
    });
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});


