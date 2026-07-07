import type { Request } from "express";
import { AppError } from "./AppError";

export const requireUser = (req: Request) => {
  if (!req.user) {
    throw new AppError(401, "Authentication token is required.", "UNAUTHORIZED");
  }

  return req.user;
};
