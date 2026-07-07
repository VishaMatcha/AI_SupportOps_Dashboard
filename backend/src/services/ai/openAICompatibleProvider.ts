import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import type { AIProvider, EmbeddingProvider, GenerateAnswerInput } from "./types";

interface ChatResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

interface EmbeddingResponse {
  data?: Array<{
    embedding?: number[];
  }>;
}

const requireApiKey = () => {
  if (!env.OPENAI_COMPATIBLE_API_KEY) {
    throw new AppError(
      500,
      "OPENAI_COMPATIBLE_API_KEY is required when AI_PROVIDER=openai-compatible.",
      "AI_PROVIDER_NOT_CONFIGURED",
    );
  }

  return env.OPENAI_COMPATIBLE_API_KEY;
};

export class OpenAICompatibleProvider implements AIProvider {
  async generateAnswer(input: GenerateAnswerInput) {
    const apiKey = requireApiKey();
    const response = await fetch(`${env.OPENAI_COMPATIBLE_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: env.OPENAI_COMPATIBLE_CHAT_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You answer internal support operations questions only from the provided context. If context is insufficient, say so clearly."
          },
          {
            role: "user",
            content: input.prompt
          }
        ],
        temperature: 0.2
      })
    });

    if (!response.ok) {
      throw new AppError(502, "AI provider failed to generate an answer.", "AI_PROVIDER_ERROR");
    }

    const payload = (await response.json()) as ChatResponse;
    const content = payload.choices?.[0]?.message?.content?.trim();

    if (!content) {
      throw new AppError(502, "AI provider returned an empty answer.", "AI_EMPTY_RESPONSE");
    }

    return content;
  }
}

export class OpenAICompatibleEmbeddingProvider implements EmbeddingProvider {
  async embedText(text: string) {
    const [embedding] = await this.embedBatch([text]);
    return embedding;
  }

  async embedBatch(texts: string[]) {
    const apiKey = requireApiKey();
    const response = await fetch(`${env.OPENAI_COMPATIBLE_BASE_URL}/embeddings`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        model: env.OPENAI_COMPATIBLE_EMBEDDING_MODEL,
        input: texts
      })
    });

    if (!response.ok) {
      throw new AppError(502, "AI provider failed to generate embeddings.", "EMBEDDING_ERROR");
    }

    const payload = (await response.json()) as EmbeddingResponse;
    const embeddings = payload.data?.map((item) => item.embedding).filter(Boolean) as number[][];

    if (!embeddings || embeddings.length !== texts.length) {
      throw new AppError(502, "AI provider returned an invalid embedding payload.", "EMBEDDING_ERROR");
    }

    return embeddings;
  }
}
