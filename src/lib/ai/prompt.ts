export function buildRecipePrompt(input: {
  dishType?: string;
  style?: string;
  ingredients?: string[];
}) {
  const list = (input.ingredients || []).join(", ");
  return `Gere uma receita detalhada${input.dishType ? ` de ${input.dishType}` : ""} no estilo ${input.style || "livre"}. Ingredientes preferidos: ${list}. Formate em JSON.`;
}

export const SYSTEM_PROMPT = "Você gera APENAS JSON válido.";

export function userPrompt(input: {
  plan: "FREE" | "DAY_PASS" | "MONTHLY" | "YEARLY";
  tipoPrato?: string;
  estilo?: string;
  ingredientes?: string[];
  tempoMinutos?: number;
  porcoes?: number;
}) {
  const ingredientes = (input.ingredientes || []).join(", ");
  const estilo = input.estilo || (input.plan === "FREE" ? "caseiro" : "livre");
  return [
    `Gere uma receita em JSON com campos: {title, servings, difficulty, timeMinutes, ingredients[{name, qty}], steps[{order, text}], tips[]}.`,
    `Tipo: ${input.tipoPrato || "livre"}. Estilo: ${estilo}. Ingredientes preferidos: ${ingredientes}.`,
    input.tempoMinutos ? `Tempo alvo: ${input.tempoMinutos} minutos.` : "",
    input.porcoes ? `Porções: ${input.porcoes}.` : "",
    `Responda APENAS JSON válido.`,
  ]
    .filter(Boolean)
    .join(" ");
}


