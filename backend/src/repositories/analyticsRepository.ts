import type { PrismaClient } from "@prisma/client";

export class AnalyticsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getSummary(userId: string) {
    const [totalTickets, byStatus, byPriority, byCategory, totalDocuments, totalQueries] =
      await Promise.all([
        this.prisma.ticket.count({ where: { createdById: userId } }),
        this.prisma.ticket.groupBy({
          by: ["status"],
          where: { createdById: userId },
          _count: { _all: true }
        }),
        this.prisma.ticket.groupBy({
          by: ["priority"],
          where: { createdById: userId },
          _count: { _all: true }
        }),
        this.prisma.ticket.groupBy({
          by: ["category"],
          where: { createdById: userId },
          _count: { _all: true }
        }),
        this.prisma.document.count({ where: { uploadedById: userId } }),
        this.prisma.aIQuery.count({ where: { userId } })
      ]);

    return {
      totalTickets,
      totalDocuments,
      totalQueries,
      byStatus: byStatus.map((item) => ({ label: item.status, count: item._count._all })),
      byPriority: byPriority.map((item) => ({ label: item.priority, count: item._count._all })),
      byCategory: byCategory
        .map((item) => ({ label: item.category, count: item._count._all }))
        .sort((left, right) => right.count - left.count)
    };
  }
}
