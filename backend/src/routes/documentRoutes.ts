import { Router } from "express";
import { listDocuments, uploadDocument } from "../controllers/documentController";
import { authenticate } from "../middleware/authenticate";
import { upload } from "../middleware/upload";

export const documentRoutes = Router();

documentRoutes.use(authenticate);
documentRoutes.get("/", listDocuments);
documentRoutes.post("/upload", upload.single("file"), uploadDocument);
