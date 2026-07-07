import { TicketPriority, TicketStatus } from "@prisma/client";
import { z } from "zod";

export const ticketCreateSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(5).max(5000),
  status: z.nativeEnum(TicketStatus).optional(),
  priority: z.nativeEnum(TicketPriority).optional(),
  category: z.string().trim().min(2).max(80),
  customerEmail: z.string().trim().email().optional().or(z.literal(""))
});

export const ticketUpdateSchema = ticketCreateSchema.partial().refine((value) => {
  return Object.values(value).some((item) => item !== undefined);
}, "At least one field must be provided.");

export type TicketCreateInput = z.infer<typeof ticketCreateSchema>;
export type TicketUpdateInput = z.infer<typeof ticketUpdateSchema>;
