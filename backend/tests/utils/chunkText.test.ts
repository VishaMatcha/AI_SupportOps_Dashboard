import { chunkText } from "../../src/utils/chunkText";

describe("chunkText", () => {
  it("splits long text with overlap", () => {
    const text = Array.from({ length: 12 }, (_, index) => `word${index}`).join(" ");

    const chunks = chunkText(text, {
      maxWords: 5,
      overlapWords: 2
    });

    expect(chunks).toHaveLength(4);
    expect(chunks[0]).toMatchObject({
      chunkIndex: 0,
      tokenCount: 5,
      content: "word0 word1 word2 word3 word4"
    });
    expect(chunks[1].content).toBe("word3 word4 word5 word6 word7");
  });

  it("returns no chunks for empty text", () => {
    expect(chunkText("   ")).toEqual([]);
  });
});
