import type { Prisma } from "@prisma/client";
import { env } from "../config/env";
import { AIQueryRepository } from "../repositories/aiQueryRepository";
import type { AIProvider, EmbeddingProvider, SourceContext } from "./ai/types";
import { buildGroundedPrompt } from "./ai/promptBuilder";
import type { VectorSearchService, VectorSearchResult } from "./vector/vectorSearchService";

const NO_CONTEXT_ANSWER =
  "The system could not find enough information in the uploaded sources to answer this question.";

export class RagService {
  constructor(
    private readonly embeddingProvider: EmbeddingProvider,
    private readonly aiProvider: AIProvider,
    private readonly vectorSearchService: VectorSearchService,
    private readonly aiQueryRepository: AIQueryRepository,
  ) {}

  async ask(userId: string, question: string) {
    const questionEmbedding = await this.embeddingProvider.embedText(question);
    const results = await this.vectorSearchService.search(userId, questionEmbedding, {
      topK: env.RAG_TOP_K,
      minSimilarity: env.RAG_MIN_SIMILARITY
    });

    if (results.length === 0) {
      const saved = await this.aiQueryRepository.create({
        userId,
        question,
        answer: NO_CONTEXT_ANSWER,
        confidence: 0,
        sources: []
      });

      return {
        id: saved.id,
        question,
        answer: saved.answer,
        confidence: saved.confidence,
        sources: [],
        createdAt: saved.createdAt
      };
    }

    const sources = results.map(toSourceContext);
    const prompt = buildGroundedPrompt(question, sources);
    const answer = await this.aiProvider.generateAnswer({
      question,
      prompt,
      sources
    });
    const confidence = calculateConfidence(results);
    const saved = await this.aiQueryRepository.create({
      userId,
      question,
      answer,
      confidence,
      sources: sources as unknown as Prisma.InputJsonValue
    });

    return {
      id: saved.id,
      question,
      answer,
      confidence,
      sources,
      createdAt: saved.createdAt
    };
  }

  history(userId: string) {
    return this.aiQueryRepository.listByUserId(userId);
  }
}

const toSourceContext = (result: VectorSearchResult): SourceContext => ({
  chunkId: result.chunkId,
  documentId: result.documentId,
  documentName: result.documentName,
  snippet: result.snippet.slice(0, 700),
  similarity: Number(result.similarity.toFixed(4))
});

const calculateConfidence = (results: VectorSearchResult[]) => {
  const top = results[0]?.similarity ?? 0;
  const average = results.reduce((sum, item) => sum + item.similarity, 0) / results.length;
  return Number(Math.min(1, top * 0.7 + average * 0.3).toFixed(3));
};
