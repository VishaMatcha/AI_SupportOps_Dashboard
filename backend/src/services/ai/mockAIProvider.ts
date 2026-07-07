import type { AIProvider, GenerateAnswerInput } from "./types";

export class MockAIProvider implements AIProvider {
  async generateAnswer(input: GenerateAnswerInput) {
    const topSources = input.sources.slice(0, 3);
    const sourceSummary = topSources
      .map((source, index) => {
        return `${index + 1}. ${source.documentName}: ${source.snippet}`;
      })
      .join("\n");

    return [
      `Based on the uploaded support context, the strongest match for "${input.question}" is:`,
      sourceSummary,
      "This mock answer is grounded only in the retrieved snippets. Configure an OpenAI-compatible provider to replace this response with a hosted model."
    ].join("\n\n");
  }
}
