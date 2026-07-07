import type { Prisma, PrismaClient } from "@prisma/client";

interface CreateAIQueryInput {
  userId: string;
  question: string;
  answer: string;
  confidence: number;
  sources: Prisma.InputJsonValue;
}

export class AIQueryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(input: CreateAIQueryInput) {
    return this.prisma.aIQuery.create({
      data: input
    });
  }

  listByUserId(userId: string) {
    return this.prisma.aIQuery.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50
    });
  }
}
