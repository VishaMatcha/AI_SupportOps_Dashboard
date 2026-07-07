import { env } from "../../config/env";
import { MockAIProvider } from "./mockAIProvider";
import { MockEmbeddingProvider } from "./mockEmbeddingProvider";
import {
  OpenAICompatibleEmbeddingProvider,
  OpenAICompatibleProvider
} from "./openAICompatibleProvider";
import type { AIProvider, EmbeddingProvider } from "./types";

export const createAIProvider = (): AIProvider => {
  if (env.AI_PROVIDER === "openai-compatible") {
    return new OpenAICompatibleProvider();
  }

  return new MockAIProvider();
};

export const createEmbeddingProvider = (): EmbeddingProvider => {
  if (env.AI_PROVIDER === "openai-compatible") {
    return new OpenAICompatibleEmbeddingProvider();
  }

  return new MockEmbeddingProvider();
};
