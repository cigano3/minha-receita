import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export const MODEL_FREE = "gpt-4o-mini";
export const MODEL_PAID = "gpt-4.1-mini";

export async function generateRecipeJSON({ prompt, paid }: { prompt: string; paid: boolean; }) {
  const model = paid ? MODEL_PAID : MODEL_FREE;
  const resp = await client.chat.completions.create({
    model,
    messages: [{ role: "system", content: "Você gera APENAS JSON válido." }, { role: "user", content: prompt }],
    temperature: paid ? 0.7 : 0.4,
  });

  const text = resp.choices[0]?.message?.content ?? "{}";
  try {
    const json = JSON.parse(text);
    return { json, usage: resp.usage } as const;
  } catch {
    const fallback = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: "Responda APENAS JSON. Sem comentários." },
        { role: "user", content: prompt + "\nRetorne estritamente JSON sintaticamente válido." }
      ],
      temperature: 0.2,
    });
    const text2 = fallback.choices[0]?.message?.content ?? "{}";
    return { json: JSON.parse(text2), usage: fallback.usage } as const;
  }
}


