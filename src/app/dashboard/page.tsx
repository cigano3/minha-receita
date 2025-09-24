import { auth } from "@/lib/auth";
import prisma from "@/lib/db";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user || !session.user.id) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-2xl font-semibold">Acesso restrito</h1>
        <p className="mt-4 text-muted-foreground">Faça login para ver seu dashboard.</p>
      </main>
    );
  }
  const recipes = await prisma.recipe.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" }, take: 10 });
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-4 text-muted-foreground">Bem-vindo, {session.user.name || session.user.email}</p>
      <h2 className="mt-8 text-xl font-medium">Suas últimas receitas</h2>
      <ul className="mt-4 grid gap-2">
        {recipes.map((r) => (
          <li key={r.id}>
            <a className="underline" href={`/receita/${r.id}`}>{(r.data as any)?.title || "Receita"}</a>
          </li>
        ))}
      </ul>
    </main>
  );
}


