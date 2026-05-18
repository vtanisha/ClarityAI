import { useEffect, useState } from "react";
import { type DocumentSummary, fetchSummary } from "../types/api";

export function useSummary(docId: string | null) {
  const [summary, setSummary] = useState<DocumentSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!docId) return;
    setLoading(true);
    setError(null);
    fetchSummary(docId)
      .then(setSummary)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [docId]);

  return { summary, loading, error };
}
