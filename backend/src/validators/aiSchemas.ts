import { z } from "zod";

export const askQuestionSchema = z.object({
  question: z.string().trim().min(3).max(1000)
});

export type AskQuestionInput = z.infer<typeof askQuestionSchema>;
