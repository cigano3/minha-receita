import prisma from "@/lib/db";

type PageProps = { params: { id: string } };

export async function generateMetadata({ params }: PageProps) {
  const r = await prisma.recipe.findUnique({ where: { id: params.id }, select: { isPremium: true, data: true } });
  if (!r) return { title: "Receita" };
  const title = (r.data as any)?.title || "Receita";
  const robots = r.isPremium ? { index: false, follow: false } : { index: true };
  return { title, robots };
}

export default async function ReceitaPage({ params }: PageProps) {
  const recipe = await prisma.recipe.findUnique({ where: { id: params.id } });
  if (!recipe) return null;
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">{(recipe.data as any)?.title || "Receita"}</h1>
      <ExportPdfButton recipeId={recipe.id} title={(recipe.data as any)?.title || "Receita"} data={recipe.data as any} forensic={recipe.forensicTag} />
      <pre className="mt-4 rounded bg-muted p-4 text-sm overflow-x-auto">{JSON.stringify(recipe.data, null, 2)}</pre>
    </main>
  );
}

function ExportPdfButton({ recipeId, title, data, forensic }: { recipeId: string; title: string; data: any; forensic: string }) {
  async function exportPdf() {
    const res = await fetch("/api/recipes/export-pdf", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ recipeId, title, data, watermark: "Cozinhe Comigo", forensic }),
    });
    const js = await res.json();
    if (js?.url) window.open(js.url, "_blank");
  }
  return (
    <button className="mt-4 rounded border px-3 py-2" onClick={exportPdf}>Exportar PDF</button>
  );
}


