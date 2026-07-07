import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError";
import { verifyAuthToken } from "../utils/jwt";

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.header("authorization");

  if (!header?.startsWith("Bearer ")) {
    return next(new AppError(401, "Authentication token is required.", "UNAUTHORIZED"));
  }

  try {
    const payload = verifyAuthToken(header.slice("Bearer ".length));
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name
    };
    return next();
  } catch (_error) {
    return next(new AppError(401, "Authentication token is invalid or expired.", "UNAUTHORIZED"));
  }
};
