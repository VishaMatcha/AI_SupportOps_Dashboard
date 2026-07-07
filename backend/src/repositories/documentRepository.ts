import type { DocumentChunk, Prisma, PrismaClient } from "@prisma/client";

interface CreateDocumentInput {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  content: string;
  uploadedById: string;
  chunks: Array<{
    content: string;
    chunkIndex: number;
    tokenCount: number;
    embedding: number[];
    metadata?: Prisma.InputJsonValue;
  }>;
}

export type DocumentChunkWithDocument = DocumentChunk & {
  document: {
    id: string;
    originalName: string;
    filename: string;
  };
};

export class DocumentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  listByUserId(userId: string) {
    return this.prisma.document.findMany({
      where: { uploadedById: userId },
      include: {
        _count: {
          select: {
            chunks: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  createWithChunks(input: CreateDocumentInput) {
    return this.prisma.document.create({
      data: {
        filename: input.filename,
        originalName: input.originalName,
        mimeType: input.mimeType,
        size: input.size,
        content: input.content,
        uploadedById: input.uploadedById,
        chunks: {
          create: input.chunks.map((chunk) => ({
            content: chunk.content,
            chunkIndex: chunk.chunkIndex,
            tokenCount: chunk.tokenCount,
            embedding: chunk.embedding as Prisma.InputJsonValue,
            metadata: chunk.metadata
          }))
        }
      },
      include: {
        chunks: true
      }
    });
  }

  findChunksByUserId(userId: string): Promise<DocumentChunkWithDocument[]> {
    return this.prisma.documentChunk.findMany({
      where: {
        document: {
          uploadedById: userId
        }
      },
      include: {
        document: {
          select: {
            id: true,
            originalName: true,
            filename: true
          }
        }
      }
    });
  }
}
