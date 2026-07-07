import { services } from "../container";
import { asyncHandler } from "../utils/asyncHandler";
import { requireUser } from "../utils/requireUser";

export const listTickets = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  const tickets = await services.tickets.list(user.id);
  res.json({ data: tickets });
});

export const createTicket = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  const ticket = await services.tickets.create(user.id, req.body);
  res.status(201).json({ data: ticket });
});

export const getTicket = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  const ticket = await services.tickets.getById(user.id, String(req.params.id));
  res.json({ data: ticket });
});

export const updateTicket = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  const ticket = await services.tickets.update(user.id, String(req.params.id), req.body);
  res.json({ data: ticket });
});

export const deleteTicket = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  await services.tickets.delete(user.id, String(req.params.id));
  res.status(204).send();
});
