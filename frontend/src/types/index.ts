export type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface TicketClassification {
  id: string;
  category: string;
  sentiment: string;
  urgencyScore: number;
  rationale?: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string;
  customerEmail?: string | null;
  classification?: TicketClassification | null;
  createdAt: string;
  updatedAt: string;
}

export interface TicketPayload {
  title: string;
  description: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category: string;
  customerEmail?: string;
}

export interface DocumentRecord {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
  _count?: {
    chunks: number;
  };
  chunks?: Array<{
    id: string;
    chunkIndex: number;
  }>;
}

export interface SourceCitation {
  chunkId: string;
  documentId: string;
  documentName: string;
  snippet: string;
  similarity: number;
}

export interface AIAskResult {
  id: string;
  question: string;
  answer: string;
  confidence: number;
  sources: SourceCitation[];
  createdAt: string;
}

export interface AIHistoryItem {
  id: string;
  question: string;
  answer: string;
  confidence: number;
  sources: SourceCitation[];
  createdAt: string;
}

export interface AnalyticsSummary {
  totalTickets: number;
  totalDocuments: number;
  totalQueries: number;
  byStatus: Array<{ label: TicketStatus; count: number }>;
  byPriority: Array<{ label: TicketPriority; count: number }>;
  byCategory: Array<{ label: string; count: number }>;
}
