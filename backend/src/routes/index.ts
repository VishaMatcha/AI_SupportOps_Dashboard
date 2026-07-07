import { Router } from "express";
import { aiRoutes } from "./aiRoutes";
import { analyticsRoutes } from "./analyticsRoutes";
import { authRoutes } from "./authRoutes";
import { documentRoutes } from "./documentRoutes";
import { ticketRoutes } from "./ticketRoutes";

export const apiRoutes = Router();

apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/tickets", ticketRoutes);
apiRoutes.use("/documents", documentRoutes);
apiRoutes.use("/ai", aiRoutes);
apiRoutes.use("/analytics", analyticsRoutes);
