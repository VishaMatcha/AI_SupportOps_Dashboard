import { prisma } from "./config/prisma";
import { AIQueryRepository } from "./repositories/aiQueryRepository";
import { AnalyticsRepository } from "./repositories/analyticsRepository";
import { DocumentRepository } from "./repositories/documentRepository";
import { TicketRepository } from "./repositories/ticketRepository";
import { UserRepository } from "./repositories/userRepository";
import { AnalyticsService } from "./services/analyticsService";
import { AuthService } from "./services/authService";
import { createAIProvider, createEmbeddingProvider } from "./services/ai/providerFactory";
import { DocumentService } from "./services/documentService";
import { RagService } from "./services/ragService";
import { TicketService } from "./services/ticketService";
import { PostgresJsonVectorSearchService } from "./services/vector/vectorSearchService";

const userRepository = new UserRepository(prisma);
const ticketRepository = new TicketRepository(prisma);
const documentRepository = new DocumentRepository(prisma);
const aiQueryRepository = new AIQueryRepository(prisma);
const analyticsRepository = new AnalyticsRepository(prisma);

const embeddingProvider = createEmbeddingProvider();
const aiProvider = createAIProvider();
const vectorSearchService = new PostgresJsonVectorSearchService(documentRepository);

export const services = {
  auth: new AuthService(userRepository),
  tickets: new TicketService(ticketRepository),
  documents: new DocumentService(documentRepository, embeddingProvider),
  rag: new RagService(embeddingProvider, aiProvider, vectorSearchService, aiQueryRepository),
  analytics: new AnalyticsService(analyticsRepository)
};
