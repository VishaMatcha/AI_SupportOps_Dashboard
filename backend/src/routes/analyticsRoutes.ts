import { Router } from "express";
import { summary } from "../controllers/analyticsController";
import { authenticate } from "../middleware/authenticate";

export const analyticsRoutes = Router();

analyticsRoutes.use(authenticate);
analyticsRoutes.get("/summary", summary);
