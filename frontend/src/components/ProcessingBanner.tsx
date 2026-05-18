export function ProcessingBanner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-4">
      <div className="flex flex-col items-center gap-6 max-w-sm text-center">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-brand-100" />
          <div className="absolute inset-0 rounded-full border-4 border-brand-500 border-t-transparent animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-800">Analyzing document</h2>
          <p className="text-sm text-slate-500 mt-1 leading-relaxed">
            Extracting structure and building search index…
          </p>
        </div>

        <div className="flex flex-col gap-2 w-full">
          {["Parsing document pages", "Chunking and embedding text", "Generating structured summary"].map((step, i) => (
            <div key={i} className="flex items-center gap-3 bg-white rounded-lg px-4 py-2.5 border border-slate-100">
              <div className={`w-2 h-2 rounded-full ${i === 0 ? "bg-brand-500 animate-pulse-slow" : "bg-slate-200"}`} />
              <span className="text-xs text-slate-600">{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
