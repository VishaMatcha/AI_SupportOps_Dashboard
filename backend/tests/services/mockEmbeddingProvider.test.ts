import { MockEmbeddingProvider } from "../../src/services/ai/mockEmbeddingProvider";
import { cosineSimilarity } from "../../src/utils/cosineSimilarity";

describe("MockEmbeddingProvider", () => {
  it("creates deterministic semantic-ish vectors for local development", async () => {
    const provider = new MockEmbeddingProvider();

    const first = await provider.embedText("billing outage billing");
    const second = await provider.embedText("billing outage billing");
    const different = await provider.embedText("password reset workflow");

    expect(first).toEqual(second);
    expect(first).toHaveLength(64);
    expect(cosineSimilarity(first, second)).toBeCloseTo(1);
    expect(cosineSimilarity(first, different)).toBeLessThan(1);
  });
});
