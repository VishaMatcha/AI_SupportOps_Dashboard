import { Router } from "express";
import {
  createTicket,
  deleteTicket,
  getTicket,
  listTickets,
  updateTicket
} from "../controllers/ticketController";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validate";
import { idParamSchema } from "../validators/commonSchemas";
import { ticketCreateSchema, ticketUpdateSchema } from "../validators/ticketSchemas";

export const ticketRoutes = Router();

ticketRoutes.use(authenticate);
ticketRoutes.get("/", listTickets);
ticketRoutes.post("/", validate({ body: ticketCreateSchema }), createTicket);
ticketRoutes.get("/:id", validate({ params: idParamSchema }), getTicket);
ticketRoutes.put("/:id", validate({ params: idParamSchema, body: ticketUpdateSchema }), updateTicket);
ticketRoutes.delete("/:id", validate({ params: idParamSchema }), deleteTicket);
