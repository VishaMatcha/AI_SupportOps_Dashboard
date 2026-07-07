"use client";

import { useEffect, useState } from "react";
import { DashboardStats } from "@/components/DashboardStats";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingState } from "@/components/LoadingState";
import { api, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { useAuthGuard } from "@/lib/useAuthGuard";
import type { AnalyticsSummary } from "@/types";

export default function DashboardPage() {
  useAuthGuard();
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      return;
    }

    api
      .getAnalyticsSummary()
      .then(setSummary)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Unable to load dashboard."));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Dashboard</h1>
        <p className="mt-1 text-sm text-steel">Ticket distribution, document coverage, and AI usage</p>
      </div>
      {error ? <ErrorMessage message={error} /> : null}
      {!summary && !error ? <LoadingState label="Loading dashboard" /> : null}
      {summary ? <DashboardStats summary={summary} /> : null}
    </div>
  );
}
