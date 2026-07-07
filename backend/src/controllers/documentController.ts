import { services } from "../container";
import { asyncHandler } from "../utils/asyncHandler";
import { requireUser } from "../utils/requireUser";

export const listDocuments = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  const documents = await services.documents.list(user.id);
  res.json({ data: documents });
});

export const uploadDocument = asyncHandler(async (req, res) => {
  const user = requireUser(req);
  const document = await services.documents.upload(user.id, req.file);
  res.status(201).json({ data: document });
});
