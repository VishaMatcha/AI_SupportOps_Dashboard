"use client";

import { FileUp, Upload } from "lucide-react";
import { FormEvent, useState } from "react";

interface UploadDocumentCardProps {
  loading?: boolean;
  onUpload: (file: File) => Promise<void>;
}

export const UploadDocumentCard = ({ loading = false, onUpload }: UploadDocumentCardProps) => {
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (file) {
      await onUpload(file);
      setFile(null);
      event.currentTarget.reset();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white p-5 shadow-panel">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-mist text-teal">
          <FileUp className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-base font-semibold text-ink">Upload Document</h2>
          <p className="text-sm text-steel">Text, markdown, csv, json, or logs</p>
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          type="file"
          accept=".txt,.md,.csv,.json,.log,text/plain,text/markdown,text/csv,application/json"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={!file || loading}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Upload className="h-4 w-4" aria-hidden />
          Upload
        </button>
      </div>
    </form>
  );
};
