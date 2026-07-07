import { TicketPriority } from "@prisma/client";
import { TicketRepository } from "../repositories/ticketRepository";
import { AppError } from "../utils/AppError";
import type { TicketCreateInput, TicketUpdateInput } from "../validators/ticketSchemas";

export class TicketService {
  constructor(private readonly ticketRepository: TicketRepository) {}

  list(userId: string) {
    return this.ticketRepository.listByUserId(userId);
  }

  async getById(userId: string, id: string) {
    const ticket = await this.ticketRepository.findByIdForUser(id, userId);

    if (!ticket) {
      throw new AppError(404, "Ticket not found.", "TICKET_NOT_FOUND");
    }

    return ticket;
  }

  async create(userId: string, input: TicketCreateInput) {
    const ticket = await this.ticketRepository.create({
      ...normalizeTicketInput(input),
      createdById: userId
    });
    const classification = await this.ticketRepository.upsertClassification(
      ticket.id,
      classifyTicket({
        category: ticket.category,
        priority: ticket.priority,
        title: ticket.title,
        description: ticket.description
      }),
    );

    return {
      ...ticket,
      classification
    };
  }

  async update(userId: string, id: string, input: TicketUpdateInput) {
    await this.getById(userId, id);
    const ticket = await this.ticketRepository.update(id, normalizeTicketInput(input));
    const classification = await this.ticketRepository.upsertClassification(
      ticket.id,
      classifyTicket({
        category: ticket.category,
        priority: ticket.priority,
        title: ticket.title,
        description: ticket.description
      }),
    );

    return {
      ...ticket,
      classification
    };
  }

  async delete(userId: string, id: string) {
    await this.getById(userId, id);
    await this.ticketRepository.delete(id);
  }
}

const normalizeTicketInput = <T extends TicketCreateInput | TicketUpdateInput>(input: T) => ({
  ...input,
  customerEmail: input.customerEmail === "" ? null : input.customerEmail
});

const classifyTicket = (ticket: {
  title: string;
  description: string;
  priority: TicketPriority;
  category: string;
}) => {
  const text = `${ticket.title} ${ticket.description}`.toLowerCase();
  const negativeKeywords = ["down", "outage", "broken", "blocked", "angry", "urgent"];
  const sentiment = negativeKeywords.some((keyword) => text.includes(keyword))
    ? "negative"
    : "neutral";
  const priorityScore: Record<TicketPriority, number> = {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 4,
    URGENT: 5
  };
  const keywordBoost = negativeKeywords.filter((keyword) => text.includes(keyword)).length;

  return {
    category: ticket.category,
    sentiment,
    urgencyScore: Math.min(5, priorityScore[ticket.priority] + keywordBoost),
    rationale: "Rule-based starter classification for dashboard filtering and seed data."
  };
};
