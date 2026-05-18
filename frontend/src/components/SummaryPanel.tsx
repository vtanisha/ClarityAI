import type { DocumentSummary } from "../types/api";
import { EntityChip } from "./EntityChip";
import { RiskBadge } from "./RiskBadge";
import { Spinner } from "./Spinner";

interface Props {
  summary: DocumentSummary | null;
  loading: boolean;
  error: string | null;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">{title}</h3>
      {children}
    </div>
  );
}

export function SummaryPanel({ summary, loading, error }: Props) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Spinner size={28} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
    );
  }

  if (!summary) return null;

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Document Summary</p>
        <h2 className="text-xl font-bold text-slate-900 leading-tight">{summary.title}</h2>
        <p className="text-xs text-slate-400 mt-1">
          {new Date(summary.generated_at).toLocaleString()} · {summary.model_used}
        </p>
      </div>

      {summary.key_points.length > 0 && (
        <Section title="Key Points">
          <ul className="space-y-2">
            {summary.key_points.map((pt, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />
                {pt}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {summary.important_dates.length > 0 && (
        <Section title="Important Dates">
          <div className="flex flex-wrap gap-2">
            {summary.important_dates.map((d, i) => (
              <span key={i} className="px-2.5 py-1 rounded-md bg-cyan-50 border border-cyan-200 text-xs text-cyan-800 font-medium">
                {d}
              </span>
            ))}
          </div>
        </Section>
      )}

      {summary.entities.length > 0 && (
        <Section title="Entities">
          <div className="flex flex-wrap gap-1.5">
            {summary.entities.map((e, i) => (
              <EntityChip key={i} entity={e} />
            ))}
          </div>
        </Section>
      )}

      {summary.risks.length > 0 && (
        <Section title={`Risk Flags (${summary.risks.length})`}>
          <div className="space-y-2">
            {summary.risks.map((r, i) => (
              <RiskBadge key={i} risk={r} />
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
