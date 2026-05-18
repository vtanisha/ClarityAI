import { useChat } from "./hooks/useChat";
import { useSummary } from "./hooks/useSummary";
import { useUpload } from "./hooks/useUpload";
import { ChatPanel } from "./components/ChatPanel";
import { ExportBar } from "./components/ExportBar";
import { ProcessingBanner } from "./components/ProcessingBanner";
import { SummaryPanel } from "./components/SummaryPanel";
import { UploadZone } from "./components/UploadZone";

function App() {
  const { phase, upload, reset } = useUpload();

  const docId =
    phase.tag === "ready" || phase.tag === "processing" ? phase.docId : null;

  const summaryState = useSummary(phase.tag === "ready" ? docId : null);
  const chat = useChat(phase.tag === "ready" ? docId : null);

  if (phase.tag === "idle" || phase.tag === "error") {
    return (
      <div className="min-h-screen bg-slate-50">
        <UploadZone onFile={upload} />
        {phase.tag === "error" && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-red-600 text-white text-sm px-5 py-3 rounded-xl shadow-lg">
            {phase.message} —{" "}
            <button onClick={reset} className="underline font-medium">
              try again
            </button>
          </div>
        )}
      </div>
    );
  }

  if (phase.tag === "uploading") {
    return (
      <div className="min-h-screen bg-slate-50">
        <UploadZone onFile={upload} isUploading progress={phase.progress} />
      </div>
    );
  }

  if (phase.tag === "processing") {
    return <ProcessingBanner />;
  }

  // phase.tag === "ready"
  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Top bar */}
      <header className="flex items-center justify-between px-5 py-3 bg-white border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-brand-500 flex items-center justify-center">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <span className="font-bold text-slate-900 text-sm tracking-tight">ClarityAI</span>
        </div>
        <span className="text-xs text-slate-400 truncate max-w-xs">
          {summaryState.summary?.title ?? "Document ready"}
        </span>
      </header>

      {/* Main workspace */}
      <div className="flex flex-1 min-h-0">
        {/* Summary panel — left */}
        <aside className="w-full md:w-1/2 lg:w-2/5 border-r border-slate-100 overflow-y-auto bg-white">
          <div className="px-5 py-5">
            <SummaryPanel {...summaryState} />
          </div>
        </aside>

        {/* Chat panel — right */}
        <main className="flex-1 flex flex-col min-h-0 bg-slate-50">
          <ChatPanel chat={chat} disabled={!docId} />
        </main>
      </div>

      {/* Export footer */}
      {docId && <ExportBar docId={docId} onReset={reset} />}
    </div>
  );
}

export default App;
