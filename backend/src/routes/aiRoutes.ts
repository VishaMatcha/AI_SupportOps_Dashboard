import { Router } from "express";
import { askQuestion, queryHistory } from "../controllers/aiController";
import { authenticate } from "../middleware/authenticate";
import { validate } from "../middleware/validate";
import { askQuestionSchema } from "../validators/aiSchemas";

export const aiRoutes = Router();

aiRoutes.use(authenticate);
aiRoutes.post("/ask", validate({ body: askQuestionSchema }), askQuestion);
aiRoutes.get("/history", queryHistory);
