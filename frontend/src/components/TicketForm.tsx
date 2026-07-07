"use client";

import { Save } from "lucide-react";
import { FormEvent, useState } from "react";
import type { Ticket, TicketPayload, TicketPriority, TicketStatus } from "@/types";

interface TicketFormProps {
  initialTicket?: Ticket;
  loading?: boolean;
  submitLabel?: string;
  onSubmit: (payload: TicketPayload) => Promise<void>;
}

const statuses: TicketStatus[] = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
const priorities: TicketPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export const TicketForm = ({
  initialTicket,
  loading = false,
  submitLabel = "Save ticket",
  onSubmit
}: TicketFormProps) => {
  const [payload, setPayload] = useState<TicketPayload>({
    title: initialTicket?.title ?? "",
    description: initialTicket?.description ?? "",
    status: initialTicket?.status ?? "OPEN",
    priority: initialTicket?.priority ?? "MEDIUM",
    category: initialTicket?.category ?? "General",
    customerEmail: initialTicket?.customerEmail ?? ""
  });

  const update = (field: keyof TicketPayload, value: string) => {
    setPayload((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white p-5 shadow-panel">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm font-medium text-ink">
          <span>Title</span>
          <input
            required
            value={payload.title}
            onChange={(event) => update("title", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm font-medium text-ink">
          <span>Customer Email</span>
          <input
            type="email"
            value={payload.customerEmail}
            onChange={(event) => update("customerEmail", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm font-medium text-ink">
          <span>Status</span>
          <select
            value={payload.status}
            onChange={(event) => update("status", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium text-ink">
          <span>Priority</span>
          <select
            value={payload.priority}
            onChange={(event) => update("priority", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            {priorities.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium text-ink">
          <span>Category</span>
          <input
            required
            value={payload.category}
            onChange={(event) => update("category", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
      </div>
      <label className="mt-4 block space-y-1 text-sm font-medium text-ink">
        <span>Description</span>
        <textarea
          required
          value={payload.description}
          onChange={(event) => update("description", event.target.value)}
          rows={5}
          className="w-full resize-y rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
      </label>
      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden />
          {submitLabel}
        </button>
      </div>
    </form>
  );
};
