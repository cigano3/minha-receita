"use client";
import { track, EVT } from "@/lib/analytics";

type Item = { label: string; url: string; price?: string };

export default function AffiliateBox({ items }: { items: Item[] }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="mt-6 rounded border p-4">
      <h2 className="text-lg font-medium">Itens recomendados</h2>
      <ul className="mt-3 grid gap-2">
        {items.map((it, idx) => (
          <li key={idx}>
            <a
              href={it.url}
              target="_blank"
              rel="noreferrer"
              className="underline"
              onClick={() => track(EVT.AFFILIATE_CLICK, { label: it.label, src: "recipe" })}
            >
              {it.label}{it.price ? ` — ${it.price}` : ""}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}


