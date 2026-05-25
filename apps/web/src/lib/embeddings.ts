import { openai } from "@/lib/openai";
import { cosineSimilarity } from "@/lib/vector";

export async function embedTexts(texts: string[]) {
  if (!openai) throw new Error("OpenAI not configured");
  const res = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: texts,
  });
  return res.data.map((d) => d.embedding);
}

export async function embedText(text: string) {
  const [v] = await embedTexts([text]);
  return v;
}
export { cosineSimilarity };
