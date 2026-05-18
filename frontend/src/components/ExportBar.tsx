import { useState } from "react";
import { endpoints } from "../types/api";
import { Spinner } from "./Spinner";

interface Props {
  docId: string;
  onReset: () => void;
}

export function ExportBar({ docId, onReset }: Props) {
  const [pdfLoading, setPdfLoading] = useState(false);

  const handlePdf = () => {
    setPdfLoading(true);
    window.location.href = endpoints.exportPdf(docId);
    setTimeout(() => setPdfLoading(false), 2000);
  };

  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-white">
      <button
        onClick={onReset}
        className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        New document
      </button>

      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400 mr-1">Export:</span>
        <a
          href={endpoints.exportJson(docId)}
          download
          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors"
        >
          JSON
        </a>
        <button
          onClick={handlePdf}
          disabled={pdfLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-500 text-white text-xs font-medium hover:bg-brand-600 disabled:opacity-60 transition-colors"
        >
          {pdfLoading ? <Spinner size={12} /> : (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          )}
          PDF Report
        </button>
      </div>
    </div>
  );
}
