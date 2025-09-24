export type ModelKey = "gpt-4o-mini" | "gpt-4.1-mini";

// Valores ilustrativos (cents por 1K tokens). Ajuste conforme preços reais.
export const modelPricingCentsPer1K: Record<ModelKey, { input: number; output: number }> = {
  "gpt-4o-mini": { input: 5, output: 15 },
  "gpt-4.1-mini": { input: 15, output: 45 },
};

export function estimateCostCents(model: ModelKey, promptTokens: number, completionTokens: number) {
  const p = modelPricingCentsPer1K[model];
  const cost = (promptTokens / 1000) * p.input + (completionTokens / 1000) * p.output;
  return Math.round(cost);
}


