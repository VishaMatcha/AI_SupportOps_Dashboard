import { FileText } from "lucide-react";
import type { SourceCitation } from "@/types";

export const SourceCitationCard = ({ source, index }: { source: SourceCitation; index: number }) => (
  <article className="rounded-md border border-slate-200 bg-white p-4 shadow-panel">
    <div className="mb-2 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <FileText className="h-4 w-4 flex-none text-teal" aria-hidden />
        <h3 className="truncate text-sm font-semibold text-ink">
          Source {index + 1}: {source.documentName}
        </h3>
      </div>
      <span className="rounded-md bg-mist px-2 py-1 text-xs font-semibold text-steel">
        {Math.round(source.similarity * 100)}%
      </span>
    </div>
    <p className="text-sm leading-6 text-steel">{source.snippet}</p>
  </article>
);
