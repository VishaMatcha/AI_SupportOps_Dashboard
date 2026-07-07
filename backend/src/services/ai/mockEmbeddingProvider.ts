import type { EmbeddingProvider } from "./types";

const DIMENSIONS = 64;

export class MockEmbeddingProvider implements EmbeddingProvider {
  async embedText(text: string) {
    const vector = new Array<number>(DIMENSIONS).fill(0);
    const tokens = text.toLowerCase().match(/[a-z0-9_'-]+/g) ?? [];

    for (const token of tokens) {
      const index = hashToken(token) % DIMENSIONS;
      vector[index] += 1;
    }

    const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value ** 2, 0));
    return magnitude === 0 ? vector : vector.map((value) => value / magnitude);
  }

  async embedBatch(texts: string[]) {
    return Promise.all(texts.map((text) => this.embedText(text)));
  }
}

const hashToken = (token: string) => {
  let hash = 2166136261;

  for (let index = 0; index < token.length; index += 1) {
    hash ^= token.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return Math.abs(hash);
};
