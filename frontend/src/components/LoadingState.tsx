import { Loader2 } from "lucide-react";

export const LoadingState = ({ label = "Loading" }: { label?: string }) => (
  <div className="flex min-h-40 items-center justify-center rounded-md border border-slate-200 bg-white p-6 text-sm text-steel shadow-panel">
    <Loader2 className="mr-2 h-4 w-4 animate-spin text-teal" aria-hidden />
    {label}
  </div>
);
