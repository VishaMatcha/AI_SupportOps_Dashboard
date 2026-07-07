"use client";

import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingState } from "@/components/LoadingState";
import { UploadDocumentCard } from "@/components/UploadDocumentCard";
import { api, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { useAuthGuard } from "@/lib/useAuthGuard";
import type { DocumentRecord } from "@/types";

export default function UploadPage() {
  useAuthGuard();
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDocuments = async () => {
    if (!getToken()) {
      return;
    }

    setLoading(true);
    try {
      setDocuments(await api.listDocuments());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load documents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDocuments();
  }, []);

  const uploadFile = async (file: File) => {
    setUploading(true);
    try {
      await api.uploadDocument(file);
      await loadDocuments();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to upload document.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Upload</h1>
        <p className="mt-1 text-sm text-steel">Documents available to retrieval</p>
      </div>
      {error ? <ErrorMessage message={error} /> : null}
      <UploadDocumentCard loading={uploading} onUpload={uploadFile} />
      {loading ? (
        <LoadingState label="Loading documents" />
      ) : (
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-panel">
          <div className="divide-y divide-slate-100">
            {documents.map((document) => (
              <article key={document.id} className="flex items-center justify-between gap-4 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="h-5 w-5 flex-none text-teal" aria-hidden />
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-ink">{document.originalName}</h2>
                    <p className="text-xs text-steel">
                      {document._count?.chunks ?? document.chunks?.length ?? 0} chunks ·{" "}
                      {(document.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <span className="text-xs text-steel">{new Date(document.createdAt).toLocaleDateString()}</span>
              </article>
            ))}
            {documents.length === 0 ? <p className="p-6 text-center text-sm text-steel">No documents</p> : null}
          </div>
        </div>
      )}
    </div>
  );
}
