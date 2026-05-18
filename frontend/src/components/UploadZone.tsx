import { useCallback, useState } from "react";
import { Spinner } from "./Spinner";

interface Props {
  onFile: (file: File) => void;
  progress?: number;
  isUploading?: boolean;
}

export function UploadZone({ onFile, progress = 0, isUploading = false }: Props) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type === "application/pdf") onFile(file);
    },
    [onFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
    },
    [onFile]
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 px-4">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <span className="text-2xl font-bold text-slate-900 tracking-tight">ClarityAI</span>
        </div>
        <p className="text-slate-500 text-sm">Upload any PDF to get a structured analysis, ask questions, and export reports.</p>
      </div>

      <label
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`
          relative flex flex-col items-center justify-center w-full max-w-lg h-64 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200
          ${isDragging ? "border-brand-500 bg-brand-50 scale-[1.01]" : "border-slate-300 bg-white hover:border-brand-400 hover:bg-slate-50"}
          ${isUploading ? "pointer-events-none opacity-70" : ""}
        `}
      >
        <input type="file" accept=".pdf,application/pdf" className="sr-only" onChange={handleChange} disabled={isUploading} />

        {isUploading ? (
          <div className="flex flex-col items-center gap-4 w-full px-10">
            <Spinner size={32} />
            <div className="w-full">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Uploading…</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 rounded-full transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mb-4">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 16 12 12 8 16" />
                <line x1="12" y1="12" x2="12" y2="21" />
                <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-700">
              Drop your PDF here, or <span className="text-brand-500">browse</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">PDF only · max 20 MB</p>
          </>
        )}
      </label>
    </div>
  );
}
