"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingState } from "@/components/LoadingState";
import { TicketForm } from "@/components/TicketForm";
import { TicketTable } from "@/components/TicketTable";
import { api, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { useAuthGuard } from "@/lib/useAuthGuard";
import type { Ticket, TicketPayload } from "@/types";

export default function TicketsPage() {
  useAuthGuard();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = async () => {
    if (!getToken()) {
      return;
    }

    setLoading(true);
    try {
      setTickets(await api.listTickets());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load tickets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTickets();
  }, []);

  const createTicket = async (payload: TicketPayload) => {
    setSaving(true);
    try {
      await api.createTicket(payload);
      await loadTickets();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to create ticket.");
    } finally {
      setSaving(false);
    }
  };

  const deleteTicket = async (id: string) => {
    try {
      await api.deleteTicket(id);
      setTickets((current) => current.filter((ticket) => ticket.id !== id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to delete ticket.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Tickets</h1>
          <p className="mt-1 text-sm text-steel">Operational support queue</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-steel shadow-panel">
          <Plus className="h-4 w-4 text-teal" aria-hidden />
          {tickets.length} total
        </div>
      </div>

      {error ? <ErrorMessage message={error} /> : null}
      <TicketForm loading={saving} submitLabel="Create ticket" onSubmit={createTicket} />
      {loading ? <LoadingState label="Loading tickets" /> : <TicketTable tickets={tickets} onDelete={deleteTicket} />}
    </div>
  );
}
