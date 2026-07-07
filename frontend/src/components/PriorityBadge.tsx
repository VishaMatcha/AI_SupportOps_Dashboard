import clsx from "clsx";
import type { TicketPriority } from "@/types";

const priorityStyles: Record<TicketPriority, string> = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-sky-100 text-sky-800",
  HIGH: "bg-amber-100 text-amber-800",
  URGENT: "bg-coral/15 text-red-800"
};

export const PriorityBadge = ({ priority }: { priority: TicketPriority }) => (
  <span
    className={clsx(
      "inline-flex min-w-20 items-center justify-center rounded-md px-2 py-1 text-xs font-semibold",
      priorityStyles[priority],
    )}
  >
    {priority}
  </span>
);
