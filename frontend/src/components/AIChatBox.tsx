"use client";

import { SendHorizonal } from "lucide-react";
import { FormEvent, useState } from "react";
import type { AIAskResult } from "@/types";
import { SourceCitationCard } from "./SourceCitationCard";

interface AIChatBoxProps {
  loading?: boolean;
  result?: AIAskResult | null;
  onAsk: (question: string) => Promise<void>;
}

export const AIChatBox = ({ loading = false, result, onAsk }: AIChatBoxProps) => {
  const [question, setQuestion] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!question.trim()) {
      return;
    }

    await onAsk(question);
    setQuestion("");
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white p-5 shadow-panel">
        <label className="block text-sm font-medium text-ink">
          <span>Question</span>
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            rows={4}
            className="mt-2 w-full resize-y rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex min-h-10 items-center gap-2 rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <SendHorizonal className="h-4 w-4" aria-hidden />
            Ask
          </button>
        </div>
      </form>

      {result ? (
        <section className="space-y-4">
          <div className="rounded-md border border-slate-200 bg-white p-5 shadow-panel">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-ink">Answer</h2>
              <span className="rounded-md bg-mist px-2 py-1 text-xs font-semibold text-steel">
                Confidence {Math.round(result.confidence * 100)}%
              </span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-6 text-steel">{result.answer}</p>
          </div>
          <div className="grid gap-3">
            {result.sources.map((source, index) => (
              <SourceCitationCard key={source.chunkId} source={source} index={index} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
};
