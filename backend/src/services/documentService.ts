import type { EmbeddingProvider } from "./ai/types";
import { DocumentRepository } from "../repositories/documentRepository";
import { AppError } from "../utils/AppError";
import { chunkText } from "../utils/chunkText";
import { parseDocumentText } from "../utils/parseDocumentText";

export class DocumentService {
  constructor(
    private readonly documentRepository: DocumentRepository,
    private readonly embeddingProvider: EmbeddingProvider,
  ) {}

  list(userId: string) {
    return this.documentRepository.listByUserId(userId);
  }

  async upload(userId: string, file?: Express.Multer.File) {
    if (!file) {
      throw new AppError(400, "A document file is required.", "FILE_REQUIRED");
    }

    const content = parseDocumentText(file);
    const chunks = chunkText(content);

    if (chunks.length === 0) {
      throw new AppError(400, "Document did not produce any chunks.", "EMPTY_DOCUMENT");
    }

    const embeddings = await this.embeddingProvider.embedBatch(chunks.map((chunk) => chunk.content));
    const safeFilename = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-")}`;

    return this.documentRepository.createWithChunks({
      filename: safeFilename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      content,
      uploadedById: userId,
      chunks: chunks.map((chunk, index) => ({
        ...chunk,
        embedding: embeddings[index],
        metadata: {
          originalName: file.originalname,
          mimeType: file.mimetype
        }
      }))
    });
  }
}
