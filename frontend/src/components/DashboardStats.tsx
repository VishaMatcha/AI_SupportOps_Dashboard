import { BarChart3, Bot, FileText, TicketCheck } from "lucide-react";
import type { AnalyticsSummary } from "@/types";

export const DashboardStats = ({ summary }: { summary: AnalyticsSummary }) => {
  const totals = [
    {
      label: "Tickets",
      value: summary.totalTickets,
      icon: TicketCheck,
      color: "text-teal"
    },
    {
      label: "Documents",
      value: summary.totalDocuments,
      icon: FileText,
      color: "text-coral"
    },
    {
      label: "AI Queries",
      value: summary.totalQueries,
      icon: Bot,
      color: "text-amber"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {totals.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="rounded-md border border-slate-200 bg-white p-5 shadow-panel">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-steel">{item.label}</p>
                <Icon className={`h-5 w-5 ${item.color}`} aria-hidden />
              </div>
              <p className="mt-3 text-3xl font-semibold text-ink">{item.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Distribution title="By Status" items={summary.byStatus} />
        <Distribution title="By Priority" items={summary.byPriority} />
        <Distribution title="By Category" items={summary.byCategory} />
      </div>
    </div>
  );
};

const Distribution = ({ title, items }: { title: string; items: Array<{ label: string; count: number }> }) => {
  const max = Math.max(...items.map((item) => item.count), 1);

  return (
    <section className="rounded-md border border-slate-200 bg-white p-5 shadow-panel">
      <div className="mb-4 flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-teal" aria-hidden />
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
      </div>
      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-steel">No data</p>
        ) : (
          items.map((item) => (
            <div key={item.label}>
              <div className="mb-1 flex items-center justify-between text-xs text-steel">
                <span>{item.label}</span>
                <span>{item.count}</span>
              </div>
              <div className="h-2 rounded-sm bg-mist">
                <div
                  className="h-2 rounded-sm bg-teal"
                  style={{ width: `${Math.max(8, (item.count / max) * 100)}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
