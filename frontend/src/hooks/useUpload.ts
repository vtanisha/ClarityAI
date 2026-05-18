import { useCallback, useEffect, useRef, useState } from "react";
import { pollDocument, uploadDocument } from "../types/api";

type Phase =
  | { tag: "idle" }
  | { tag: "uploading"; progress: number }
  | { tag: "processing"; docId: string }
  | { tag: "ready"; docId: string }
  | { tag: "error"; message: string };

export function useUpload() {
  const [phase, setPhase] = useState<Phase>({ tag: "idle" });
  const pollRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptRef = useRef(0);

  const stopPolling = () => {
    if (pollRef.current) clearTimeout(pollRef.current);
  };

  useEffect(() => () => stopPolling(), []);

  const startPolling = useCallback((docId: string) => {
    attemptRef.current = 0;

    const poll = async () => {
      attemptRef.current += 1;
      if (attemptRef.current > 200) {
        setPhase({ tag: "error", message: "Processing timed out — please try again" });
        return;
      }
      try {
        const doc = await pollDocument(docId);
        if (doc.status === "ready") {
          setPhase({ tag: "ready", docId });
        } else if (doc.status === "error") {
          setPhase({ tag: "error", message: doc.error_message ?? "Processing failed" });
        } else {
          pollRef.current = setTimeout(poll, 1500);
        }
      } catch {
        pollRef.current = setTimeout(poll, 2000);
      }
    };

    poll();
  }, []);

  const upload = useCallback(
    async (file: File) => {
      stopPolling();
      setPhase({ tag: "uploading", progress: 0 });
      try {
        const res = await uploadDocument(file, (pct) =>
          setPhase({ tag: "uploading", progress: pct })
        );
        setPhase({ tag: "processing", docId: res.doc_id });
        startPolling(res.doc_id);
      } catch (e) {
        setPhase({ tag: "error", message: (e as Error).message });
      }
    },
    [startPolling]
  );

  const reset = useCallback(() => {
    stopPolling();
    setPhase({ tag: "idle" });
  }, []);

  return { phase, upload, reset };
}
