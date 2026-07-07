"use client";

import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingState } from "@/components/LoadingState";
import { TicketForm } from "@/components/TicketForm";
import { api, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { useAuthGuard } from "@/lib/useAuthGuard";
import type { Ticket, TicketPayload } from "@/types";

export default function TicketDetailPage() {
  useAuthGuard();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      return;
    }

    api
      .getTicket(params.id)
      .then(setTicket)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Unable to load ticket."))
      .finally(() => setLoading(false));
  }, [params.id]);

  const updateTicket = async (payload: TicketPayload) => {
    setSaving(true);
    try {
      setTicket(await api.updateTicket(params.id, payload));
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to update ticket.");
    } finally {
      setSaving(false);
    }
  };

  const deleteTicket = async () => {
    try {
      await api.deleteTicket(params.id);
      router.push("/tickets");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to delete ticket.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/tickets" className="inline-flex items-center gap-2 text-sm font-medium text-teal">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Tickets
        </Link>
        <button
          type="button"
          onClick={deleteTicket}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          Delete
        </button>
      </div>
      {error ? <ErrorMessage message={error} /> : null}
      {loading ? <LoadingState label="Loading ticket" /> : null}
      {ticket ? (
        <>
          <div>
            <h1 className="text-2xl font-semibold text-ink">{ticket.title}</h1>
            <p className="mt-1 text-sm text-steel">
              {ticket.category} · {ticket.status} · urgency {ticket.classification?.urgencyScore ?? "-"}
            </p>
          </div>
          <TicketForm
            key={ticket.id}
            initialTicket={ticket}
            loading={saving}
            submitLabel="Update ticket"
            onSubmit={updateTicket}
          />
        </>
      ) : null}
    </div>
  );
}
