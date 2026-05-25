export function normalizeText(input: string) {
  return input
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[ \u00A0]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function chunkText(input: string, chunkSize = 1200, overlap = 200) {
  const text = normalizeText(input);
  if (!text) return [];
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    const end = Math.min(text.length, i + chunkSize);
    const chunk = text.slice(i, end).trim();
    if (chunk) chunks.push(chunk);
    if (end >= text.length) break;
    i = Math.max(0, end - overlap);
  }
  return chunks;
}

