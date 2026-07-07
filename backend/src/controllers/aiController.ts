import { services } from "../container";
import { asyncHandler } from "../utils/asyncHandler";
import { requireUser } from "../utils/requireUser";

export const askQuestion = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  const result = await services.rag.ask(user.id, req.body.question);
  res.status(201).json({ data: result });
});

export const queryHistory = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  const history = await services.rag.history(user.id);
  res.json({ data: history });
});
