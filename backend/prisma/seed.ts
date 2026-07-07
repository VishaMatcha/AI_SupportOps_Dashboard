import { PrismaClient, TicketPriority, TicketStatus } from "@prisma/client";
import { MockEmbeddingProvider } from "../src/services/ai/mockEmbeddingProvider";
import { chunkText } from "../src/utils/chunkText";
import { hashPassword } from "../src/utils/password";

const prisma = new PrismaClient();
const embeddingProvider = new MockEmbeddingProvider();

const seed = async () => {
  await prisma.aIQuery.deleteMany();
  await prisma.documentChunk.deleteMany();
  await prisma.document.deleteMany();
  await prisma.ticketClassification.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@supportops.dev",
      passwordHash: await hashPassword("password123")
    }
  });

  const tickets = await Promise.all([
    createTicket(user.id, {
      title: "Billing export fails for enterprise customer",
      description:
        "Customer cannot export the March invoice bundle. The UI shows a timeout after 45 seconds and the account manager needs this before renewal review.",
      status: TicketStatus.IN_PROGRESS,
      priority: TicketPriority.HIGH,
      category: "Billing",
      customerEmail: "finance@example.com"
    }),
    createTicket(user.id, {
      title: "SSO login blocked after certificate rotation",
      description:
        "Several admins report that SSO redirects loop after the identity provider rotated certificates overnight.",
      status: TicketStatus.OPEN,
      priority: TicketPriority.URGENT,
      category: "Authentication",
      customerEmail: "admin@example.com"
    }),
    createTicket(user.id, {
      title: "Webhook retries delayed",
      description:
        "Webhook delivery retries are eventually successful, but retry intervals are longer than expected for order events.",
      status: TicketStatus.RESOLVED,
      priority: TicketPriority.MEDIUM,
      category: "Integrations",
      customerEmail: "ops@example.com"
    })
  ]);

  const documents = [
    {
      originalName: "billing-runbook.txt",
      content:
        "Billing export incidents should be triaged by checking invoice job latency, customer plan limits, and export worker queue depth. If exports time out after 45 seconds, restart the export worker only after confirming no migration is running. Enterprise renewal blockers should be escalated to SupportOps priority high."
    },
    {
      originalName: "sso-incident-notes.log",
      content:
        "SSO redirect loops after certificate rotation usually indicate stale signing metadata. Refresh the identity provider metadata, clear the tenant SAML cache, and verify the assertion consumer service URL. Admin login impact should be treated as urgent until a workaround is confirmed."
    },
    {
      originalName: "webhook-retry-policy.md",
      content:
        "Webhook retry policy uses exponential backoff. Delayed retries can happen when downstream endpoints return repeated 429 or 503 responses. Confirm the event queue depth, endpoint response codes, and retry scheduler health before closing integration tickets."
    }
  ];

  for (const document of documents) {
    await createDocument(user.id, document.originalName, document.content);
  }

  await prisma.aIQuery.create({
    data: {
      userId: user.id,
      question: "How should we handle SSO redirect loops?",
      answer:
        "Refresh identity provider metadata, clear the tenant SAML cache, and verify the assertion consumer service URL before downgrading urgency.",
      confidence: 0.88,
      sources: [
        {
          documentName: "sso-incident-notes.log",
          snippet:
            "SSO redirect loops after certificate rotation usually indicate stale signing metadata.",
          similarity: 0.88
        }
      ]
    }
  });

  console.log(`Seeded ${tickets.length} tickets, ${documents.length} documents, and demo user.`);
};

const createTicket = async (
  userId: string,
  input: {
    title: string;
    description: string;
    status: TicketStatus;
    priority: TicketPriority;
    category: string;
    customerEmail: string;
  },
) => {
  const ticket = await prisma.ticket.create({
    data: {
      ...input,
      createdById: userId
    }
  });

  await prisma.ticketClassification.create({
    data: {
      ticketId: ticket.id,
      category: input.category,
      sentiment: input.priority === TicketPriority.URGENT ? "negative" : "neutral",
      urgencyScore: input.priority === TicketPriority.URGENT ? 5 : input.priority === TicketPriority.HIGH ? 4 : 2,
      rationale: "Seeded classification for the portfolio demo."
    }
  });

  return ticket;
};

const createDocument = async (userId: string, originalName: string, content: string) => {
  const chunks = chunkText(content, {
    maxWords: 80,
    overlapWords: 15
  });
  const embeddings = await embeddingProvider.embedBatch(chunks.map((chunk) => chunk.content));

  return prisma.document.create({
    data: {
      filename: `seed-${originalName}`,
      originalName,
      mimeType: "text/plain",
      size: Buffer.byteLength(content, "utf8"),
      content,
      uploadedById: userId,
      chunks: {
        create: chunks.map((chunk, index) => ({
          content: chunk.content,
          chunkIndex: chunk.chunkIndex,
          tokenCount: chunk.tokenCount,
          embedding: embeddings[index],
          metadata: {
            seeded: true,
            originalName
          }
        }))
      }
    }
  });
};

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
