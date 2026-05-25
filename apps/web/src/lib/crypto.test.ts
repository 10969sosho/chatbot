import { describe, expect, it } from "vitest";

import { generateApiKey, sha256 } from "./crypto";
import { cosineSimilarity } from "./vector";
import { chunkText, normalizeText } from "./text";

describe("crypto", () => {
  it("generates api key with prefix", () => {
    const key = generateApiKey();
    expect(key.startsWith("cb_")).toBe(true);
    expect(key.length).toBeGreaterThan(10);
  });

  it("hashes with sha256 hex", () => {
    const h = sha256("test");
    expect(h).toHaveLength(64);
    expect(h).toBe(sha256("test"));
  });
});

describe("text", () => {
  it("normalizes whitespace", () => {
    expect(normalizeText("a\t b\r\n\r\n\r\nc")).toBe("a b\n\nc");
  });

  it("chunks text with overlap", () => {
    const chunks = chunkText("x".repeat(3000), 1000, 100);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0].length).toBeLessThanOrEqual(1000);
  });
});

describe("embeddings math", () => {
  it("cosine similarity of identical vectors is ~1", () => {
    expect(cosineSimilarity([1, 2, 3], [1, 2, 3])).toBeCloseTo(1, 6);
  });
});
