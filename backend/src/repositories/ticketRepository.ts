import type { Prisma, PrismaClient, TicketPriority, TicketStatus } from "@prisma/client";

interface TicketCreateData {
  title: string;
  description: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category: string;
  customerEmail?: string | null;
  createdById: string;
}

interface TicketUpdateData {
  title?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: string;
  customerEmail?: string | null;
}

interface ClassificationData {
  category: string;
  sentiment: string;
  urgencyScore: number;
  rationale?: string;
}

const ticketInclude = {
  classification: true
} satisfies Prisma.TicketInclude;

export class TicketRepository {
  constructor(private readonly prisma: PrismaClient) {}

  listByUserId(userId: string) {
    return this.prisma.ticket.findMany({
      where: { createdById: userId },
      include: ticketInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  findByIdForUser(id: string, userId: string) {
    return this.prisma.ticket.findFirst({
      where: { id, createdById: userId },
      include: ticketInclude
    });
  }

  create(data: TicketCreateData) {
    return this.prisma.ticket.create({
      data,
      include: ticketInclude
    });
  }

  update(id: string, data: TicketUpdateData) {
    return this.prisma.ticket.update({
      where: { id },
      data,
      include: ticketInclude
    });
  }

  delete(id: string) {
    return this.prisma.ticket.delete({
      where: { id }
    });
  }

  upsertClassification(ticketId: string, data: ClassificationData) {
    return this.prisma.ticketClassification.upsert({
      where: { ticketId },
      create: {
        ticketId,
        ...data
      },
      update: data
    });
  }
}
