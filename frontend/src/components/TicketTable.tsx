import Link from "next/link";
import { ExternalLink, Trash2 } from "lucide-react";
import type { Ticket } from "@/types";
import { PriorityBadge } from "./PriorityBadge";

interface TicketTableProps {
  tickets: Ticket[];
  onDelete?: (id: string) => void;
}

export const TicketTable = ({ tickets, onDelete }: TicketTableProps) => (
  <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-panel">
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-normal text-steel">
          <tr>
            <th className="px-4 py-3">Ticket</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Priority</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Urgency</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="hover:bg-slate-50">
              <td className="max-w-sm px-4 py-3">
                <p className="font-medium text-ink">{ticket.title}</p>
                <p className="mt-1 line-clamp-1 text-xs text-steel">{ticket.description}</p>
              </td>
              <td className="px-4 py-3 text-steel">{ticket.status}</td>
              <td className="px-4 py-3">
                <PriorityBadge priority={ticket.priority} />
              </td>
              <td className="px-4 py-3 text-steel">{ticket.category}</td>
              <td className="px-4 py-3 text-steel">{ticket.classification?.urgencyScore ?? "-"}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Link
                    href={`/tickets/${ticket.id}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-steel hover:border-teal hover:text-teal"
                    aria-label={`Open ${ticket.title}`}
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden />
                  </Link>
                  {onDelete ? (
                    <button
                      type="button"
                      onClick={() => onDelete(ticket.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-steel hover:border-red-300 hover:text-red-700"
                      aria-label={`Delete ${ticket.title}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    {tickets.length === 0 ? <p className="p-6 text-center text-sm text-steel">No tickets</p> : null}
  </div>
);
