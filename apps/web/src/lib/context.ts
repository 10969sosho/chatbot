import { prisma } from "@/lib/db";
import { cosineSimilarity, embedText } from "@/lib/embeddings";

export async function buildContext(userId: string, message: string) {
  const query = message.trim();
  if (!query) return { context: "", sources: [] as string[] };

  const chunks = await prisma.embedding.findMany({
    where: { userId, document: { active: true } },
    select: {
      content: true,
      embedding: true,
      document: { select: { filename: true } },
    },
    take: 2000,
  });

  if (chunks.length === 0) {
    const docs = await prisma.document.findMany({
      where: { userId, active: true },
      orderBy: { updatedAt: "desc" },
      take: 3,
      select: { filename: true, sourceText: true },
    });
    if (docs.length === 0) return { context: "", sources: [] as string[] };

    const blocks = docs.map((d: { filename: string; sourceText: string }) => `# ${d.filename}\n${d.sourceText.slice(0, 3000)}`);
    return { context: blocks.join("\n\n"), sources: docs.map((d: { filename: string }) => d.filename) };
  }

  const q = await embedText(query);

  const scored = chunks
    .map((c: { content: string; embedding: number[]; document: { filename: string } }) => ({
      filename: c.document.filename,
      content: c.content,
      score: cosineSimilarity(q, c.embedding),
    }))
    .sort((a: { score: number }, b: { score: number }) => b.score - a.score)
    .slice(0, 8);

  const sources = Array.from(new Set(scored.map((s: { filename: string }) => s.filename)));
  const blocks = scored.map((s: { filename: string; content: string }) => `# ${s.filename}\n${s.content}`);
  const context = blocks.join("\n\n").slice(0, 10_000);

  return { context, sources };
}
