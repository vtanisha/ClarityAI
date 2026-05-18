export type UploadStatus = "processing" | "ready" | "error";

export interface DocumentUploadResponse {
  doc_id: string;
  filename: string;
  page_count: number;
  status: UploadStatus;
  error_message?: string;
}

export interface ExtractedEntity {
  text: string;
  type: "PERSON" | "ORG" | "DATE" | "LOCATION" | "AMOUNT" | "OTHER";
}

export interface RiskItem {
  description: string;
  severity: "low" | "medium" | "high";
}

export interface DocumentSummary {
  doc_id: string;
  title: string;
  key_points: string[];
  entities: ExtractedEntity[];
  important_dates: string[];
  risks: RiskItem[];
  generated_at: string;
  model_used: string;
}

export interface SourceChunk {
  page: number;
  snippet: string;
}

export interface AskResponse {
  answer: string;
  sources: SourceChunk[];
  doc_id: string;
}

const API_BASE = "";

export const endpoints = {
  upload: `${API_BASE}/api/documents/upload`,
  document: (id: string) => `${API_BASE}/api/documents/${id}`,
  summary: (id: string) => `${API_BASE}/api/documents/${id}/summary`,
  ask: (id: string) => `${API_BASE}/api/documents/${id}/ask`,
  exportJson: (id: string) => `${API_BASE}/api/documents/${id}/export/json`,
  exportPdf: (id: string) => `${API_BASE}/api/documents/${id}/export/pdf`,
} as const;

export async function uploadDocument(
  file: File,
  onProgress: (pct: number) => void
): Promise<DocumentUploadResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append("file", file);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText) as DocumentUploadResponse);
      } else {
        const detail = (() => { try { return JSON.parse(xhr.responseText).detail; } catch { return xhr.statusText; } })();
        reject(new Error(detail || "Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.open("POST", endpoints.upload);
    xhr.send(form);
  });
}

export async function pollDocument(id: string): Promise<DocumentUploadResponse> {
  const res = await fetch(endpoints.document(id));
  if (!res.ok) throw new Error("Failed to poll document status");
  return res.json() as Promise<DocumentUploadResponse>;
}

export async function fetchSummary(id: string): Promise<DocumentSummary> {
  const res = await fetch(endpoints.summary(id));
  if (!res.ok) throw new Error("Failed to fetch summary");
  return res.json() as Promise<DocumentSummary>;
}

export async function askQuestion(id: string, question: string): Promise<AskResponse> {
  const res = await fetch(endpoints.ask(id), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) {
    const detail = await res.json().then((d: { detail?: string }) => d.detail).catch(() => "Request failed");
    throw new Error(detail || "QA request failed");
  }
  return res.json() as Promise<AskResponse>;
}
