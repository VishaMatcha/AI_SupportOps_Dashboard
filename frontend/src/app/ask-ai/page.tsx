"use client";

import { History } from "lucide-react";
import { useEffect, useState } from "react";
import { AIChatBox } from "@/components/AIChatBox";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingState } from "@/components/LoadingState";
import { api, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { useAuthGuard } from "@/lib/useAuthGuard";
import type { AIAskResult, AIHistoryItem } from "@/types";

export default function AskAIPage() {
  useAuthGuard();
  const [result, setResult] = useState<AIAskResult | null>(null);
  const [history, setHistory] = useState<AIHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    if (!getToken()) {
      return;
    }

    setHistoryLoading(true);
    try {
      setHistory(await api.getAIHistory());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load AI history.");
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  const ask = async (question: string) => {
    setLoading(true);
    try {
      const response = await api.askAI(question);
      setResult(response);
      await loadHistory();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to ask AI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="space-y-5">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Ask AI</h1>
          <p className="mt-1 text-sm text-steel">Grounded answers from uploaded support context</p>
        </div>
        {error ? <ErrorMessage message={error} /> : null}
        <AIChatBox loading={loading} result={result} onAsk={ask} />
      </section>

      <aside className="space-y-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-teal" aria-hidden />
          <h2 className="text-sm font-semibold text-ink">History</h2>
        </div>
        {historyLoading ? (
          <LoadingState label="Loading history" />
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <article key={item.id} className="rounded-md border border-slate-200 bg-white p-4 shadow-panel">
                <p className="text-sm font-semibold text-ink">{item.question}</p>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-steel">{item.answer}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-steel">
                  <span>{Math.round(item.confidence * 100)}% confidence</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </article>
            ))}
            {history.length === 0 ? <p className="rounded-md bg-white p-5 text-center text-sm text-steel">No history</p> : null}
          </div>
        )}
      </aside>
    </div>
  );
}
