export interface SourceContext {
  chunkId: string;
  documentId: string;
  documentName: string;
  snippet: string;
  similarity: number;
}

export interface GenerateAnswerInput {
  question: string;
  prompt: string;
  sources: SourceContext[];
}

export interface AIProvider {
  generateAnswer(input: GenerateAnswerInput): Promise<string>;
}

export interface EmbeddingProvider {
  embedText(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}
