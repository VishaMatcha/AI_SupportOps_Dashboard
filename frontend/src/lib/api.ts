import { clearSession, getToken } from "./auth";
import type {
  AIAskResult,
  AIHistoryItem,
  AnalyticsSummary,
  AuthSession,
  DocumentRecord,
  Ticket,
  TicketPayload
} from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api";

interface ApiEnvelope<T> {
  data: T;
}

interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
  };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

const apiFetch = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const token = getToken();
  const headers = new Headers(options.headers);

  if (token) {
    headers.set("authorization", `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData) && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (response.status === 401) {
    clearSession();
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as ApiErrorPayload;
    throw new ApiError(payload.error?.message ?? "Request failed.", response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};

export const api = {
  register: (payload: { name: string; email: string; password: string }) =>
    apiFetch<AuthSession>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  login: (payload: { email: string; password: string }) =>
    apiFetch<AuthSession>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  listTickets: async () => {
    const response = await apiFetch<ApiEnvelope<Ticket[]>>("/tickets");
    return response.data;
  },
  createTicket: async (payload: TicketPayload) => {
    const response = await apiFetch<ApiEnvelope<Ticket>>("/tickets", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    return response.data;
  },
  getTicket: async (id: string) => {
    const response = await apiFetch<ApiEnvelope<Ticket>>(`/tickets/${id}`);
    return response.data;
  },
  updateTicket: async (id: string, payload: TicketPayload) => {
    const response = await apiFetch<ApiEnvelope<Ticket>>(`/tickets/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    return response.data;
  },
  deleteTicket: (id: string) =>
    apiFetch<void>(`/tickets/${id}`, {
      method: "DELETE"
    }),
  listDocuments: async () => {
    const response = await apiFetch<ApiEnvelope<DocumentRecord[]>>("/documents");
    return response.data;
  },
  uploadDocument: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiFetch<ApiEnvelope<DocumentRecord>>("/documents/upload", {
      method: "POST",
      body: formData
    });
    return response.data;
  },
  askAI: async (question: string) => {
    const response = await apiFetch<ApiEnvelope<AIAskResult>>("/ai/ask", {
      method: "POST",
      body: JSON.stringify({ question })
    });
    return response.data;
  },
  getAIHistory: async () => {
    const response = await apiFetch<ApiEnvelope<AIHistoryItem[]>>("/ai/history");
    return response.data;
  },
  getAnalyticsSummary: async () => {
    const response = await apiFetch<ApiEnvelope<AnalyticsSummary>>("/analytics/summary");
    return response.data;
  }
};
