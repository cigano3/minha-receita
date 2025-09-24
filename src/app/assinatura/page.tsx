"use client";

import { useEffect } from "react";
import { track, EVT } from "@/lib/analytics";

export default function AssinaturaPage() {
  useEffect(() => {
    track(EVT.PAYWALL_VIEWED, {});
  }, []);

  async function go(plan: "DAY_PASS" | "MONTHLY" | "YEARLY") {
    track(EVT.CHECKOUT_STARTED, { plan });
    const res = await fetch("/api/checkout/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  }
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">Planos</h1>
      <div className="mt-6 grid gap-4">
        <div className="rounded border p-4">
          <h2 className="font-medium">FREE</h2>
          <p className="text-sm text-muted-foreground">1 receita/dia, versão simples.</p>
        </div>
        <button className="rounded border p-4 text-left" onClick={() => go("DAY_PASS")}> 
          <h2 className="font-medium">AVULSO</h2>
          <p className="text-sm text-muted-foreground">Até 10 receitas em 24h, completo + PDF.</p>
        </button>
        <button className="rounded border-2 border-black p-4 text-left bg-black/5" onClick={() => go("MONTHLY")}> 
          <h2 className="font-medium">MENSAL (destaque)</h2>
          <p className="text-sm text-muted-foreground">Até 5/dia, histórico + PDF.</p>
        </button>
        <button className="rounded border p-4 text-left" onClick={() => go("YEARLY")}> 
          <h2 className="font-medium">ANUAL</h2>
          <p className="text-sm text-muted-foreground">Até 10/dia + cupons e grupo VIP.</p>
        </button>
      </div>
    </main>
  );
}


