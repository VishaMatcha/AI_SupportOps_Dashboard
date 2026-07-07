import { AppError } from "./AppError";

const SUPPORTED_MIME_TYPES = new Set([
  "text/plain",
  "text/markdown",
  "text/csv",
  "application/json",
  "application/octet-stream"
]);

export const parseDocumentText = (file: Express.Multer.File) => {
  if (!SUPPORTED_MIME_TYPES.has(file.mimetype)) {
    throw new AppError(
      400,
      "Only plain text, markdown, csv, json, and log-style files are supported.",
      "UNSUPPORTED_FILE_TYPE",
    );
  }

  const text = file.buffer.toString("utf8").split("\u0000").join("").trim();

  if (!text) {
    throw new AppError(400, "Uploaded file did not contain readable text.", "EMPTY_DOCUMENT");
  }

  return text;
};
