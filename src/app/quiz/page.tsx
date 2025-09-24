"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { track, EVT } from "@/lib/analytics";

export default function QuizPage() {
  const [dishType, setDishType] = useState("");
  const [style, setStyle] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    track(EVT.QUIZ_STARTED, {});
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const ingredientsList = ingredients
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    track(EVT.QUIZ_SUBMITTED, { tipo: dishType, ing: ingredientsList.length });

    const res = await fetch("/api/recipes/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        dishType,
        style,
        ingredients: ingredientsList,
        captcha,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok && data.id) {
      setMessage("Receita gerada! Bom apetite 🍽️");
      router.push(`/receita/${data.id}`);
    } else if (data?.error === "limit_reached") {
      setMessage(`Você já usou suas ${data.dailyMax} receitas hoje. Desbloqueie um plano para continuar.`);
    } else if (data?.error === "captcha") {
      setMessage("Verificação falhou. Tente novamente.");
    } else {
      setMessage("Serviço temporariamente indisponível. Tente novamente em instantes.");
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Quiz de Receita</h1>
      <form onSubmit={onSubmit} className="mt-6 grid gap-3">
        <input className="rounded border px-3 py-2" placeholder="Tipo de prato" value={dishType} onChange={(e) => setDishType(e.target.value)} />
        <input className="rounded border px-3 py-2" placeholder="Estilo (ex: italiano)" value={style} onChange={(e) => setStyle(e.target.value)} />
        <input className="rounded border px-3 py-2" placeholder="Ingredientes (separados por ,)" value={ingredients} onChange={(e) => setIngredients(e.target.value)} />
        <HCaptcha sitekey={process.env.NEXT_PUBLIC_HCAPTCHA_SITEKEY as string} onVerify={(token) => setCaptcha(token)} />
        <button disabled={loading || !captcha} className="rounded bg-black px-4 py-2 text-white">{loading ? "Gerando..." : "Gerar"}</button>
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
      </form>
    </main>
  );
}


