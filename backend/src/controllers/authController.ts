import { services } from "../container";
import { asyncHandler } from "../utils/asyncHandler";

export const register = asyncHandler(async (req, res) => {
  const session = await services.auth.register(req.body);
  res.status(201).json(session);
});

export const login = asyncHandler(async (req, res) => {
  const session = await services.auth.login(req.body);
  res.json(session);
});
