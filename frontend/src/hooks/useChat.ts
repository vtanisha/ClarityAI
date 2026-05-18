import { useCallback, useState } from "react";
import { type SourceChunk, askQuestion } from "../types/api";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: SourceChunk[];
}

export function useChat(docId: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isAnswering, setIsAnswering] = useState(false);

  const submit = useCallback(
    async (question: string) => {
      if (!docId || isAnswering) return;

      const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", text: question };
      setMessages((prev) => [...prev, userMsg]);
      setIsAnswering(true);

      try {
        const res = await askQuestion(docId, question);
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          text: res.answer,
          sources: res.sources,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (e) {
        const errMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          text: `Error: ${(e as Error).message}`,
        };
        setMessages((prev) => [...prev, errMsg]);
      } finally {
        setIsAnswering(false);
      }
    },
    [docId, isAnswering]
  );

  const clear = useCallback(() => setMessages([]), []);

  return { messages, isAnswering, submit, clear };
}
