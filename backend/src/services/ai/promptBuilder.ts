import type { SourceContext } from "./types";

export const buildGroundedPrompt = (question: string, sources: SourceContext[]) => {
  const context = sources
    .map((source, index) => {
      return [
        `[Source ${index + 1}]`,
        `Document: ${source.documentName}`,
        `Similarity: ${source.similarity.toFixed(3)}`,
        `Snippet: ${source.snippet}`
      ].join("\n");
    })
    .join("\n\n");

  return [
    "Use only the provided sources to answer the question.",
    "Cite the source numbers that support the answer.",
    "If the sources are not sufficient, say the system could not find enough information.",
    "",
    `Question: ${question}`,
    "",
    "Sources:",
    context
  ].join("\n");
};
