import type { Prisma } from "@prisma/client";
import type { DocumentRepository } from "../../repositories/documentRepository";
import { cosineSimilarity } from "../../utils/cosineSimilarity";

export interface VectorSearchOptions {
  topK: number;
  minSimilarity: number;
}

export interface VectorSearchResult {
  chunkId: string;
  documentId: string;
  documentName: string;
  snippet: string;
  similarity: number;
}

export interface VectorSearchService {
  search(
    userId: string,
    embedding: number[],
    options: VectorSearchOptions,
  ): Promise<VectorSearchResult[]>;
}

export class PostgresJsonVectorSearchService implements VectorSearchService {
  constructor(private readonly documentRepository: DocumentRepository) {}

  async search(userId: string, embedding: number[], options: VectorSearchOptions) {
    const chunks = await this.documentRepository.findChunksByUserId(userId);

    return chunks
      .map((chunk) => {
        const chunkEmbedding = parseEmbedding(chunk.embedding);
        return {
          chunkId: chunk.id,
          documentId: chunk.document.id,
          documentName: chunk.document.originalName,
          snippet: chunk.content,
          similarity: cosineSimilarity(embedding, chunkEmbedding)
        };
      })
      .filter((result) => result.similarity >= options.minSimilarity)
      .sort((left, right) => right.similarity - left.similarity)
      .slice(0, options.topK);
  }
}

const parseEmbedding = (value: Prisma.JsonValue): number[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is number => typeof item === "number");
};
