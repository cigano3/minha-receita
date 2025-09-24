export default function MarketingPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-bold">Não sabe o que cozinhar hoje?</h1>
      <p className="mt-4 text-muted-foreground">Responda 3 perguntas e receba uma receita feita para você.</p>
      <div className="mt-6 flex gap-3">
        <a href="/quiz" className="rounded bg-black px-4 py-2 text-white">Começar agora (Grátis)</a>
        <a href="/api/auth/signin" className="rounded border px-4 py-2">Entrar</a>
      </div>
    </main>
  );
}


