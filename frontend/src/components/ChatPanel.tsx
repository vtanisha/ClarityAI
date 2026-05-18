import { useEffect, useRef, useState } from "react";
import type { useChat } from "../hooks/useChat";
import { ChatMessage, TypingIndicator } from "./ChatMessage";

type ChatHook = ReturnType<typeof useChat>;

interface Props {
  chat: ChatHook;
  disabled: boolean;
}

export function ChatPanel({ chat, disabled }: Props) {
  const { messages, isAnswering, submit } = chat;
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAnswering]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || disabled) return;
    setInput("");
    void submit(q);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-3 border-b border-slate-100">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">Ask the document</h3>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-0">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-slate-400 text-center leading-relaxed">
              Ask anything about the document.<br />
              <span className="text-xs">e.g. "What are the main obligations?" or "Who are the parties involved?"</span>
            </p>
          </div>
        )}
        {messages.map((m) => (
          <ChatMessage key={m.id} msg={m} />
        ))}
        {isAnswering && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-3 border-t border-slate-100 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question…"
          disabled={disabled || isAnswering}
          className="flex-1 text-sm px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent disabled:opacity-50 transition"
        />
        <button
          type="submit"
          disabled={disabled || isAnswering || !input.trim()}
          className="px-4 py-2 rounded-xl bg-brand-500 text-white text-sm font-medium hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Send
        </button>
      </form>
    </div>
  );
}
