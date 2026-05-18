import type { RiskItem } from "../types/api";

const STYLES: Record<RiskItem["severity"], { badge: string; dot: string }> = {
  low:    { badge: "bg-emerald-50 border-emerald-200", dot: "bg-emerald-500" },
  medium: { badge: "bg-amber-50 border-amber-200",    dot: "bg-amber-500"   },
  high:   { badge: "bg-red-50 border-red-200",        dot: "bg-red-500"     },
};

const LABEL: Record<RiskItem["severity"], string> = {
  low: "LOW", medium: "MEDIUM", high: "HIGH",
};

export function RiskBadge({ risk }: { risk: RiskItem }) {
  const s = STYLES[risk.severity];
  return (
    <div className={`flex items-start gap-3 px-3.5 py-2.5 rounded-lg border ${s.badge}`}>
      <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${s.dot}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-700 leading-snug">{risk.description}</p>
      </div>
      <span className={`text-[10px] font-bold tracking-wider shrink-0 ${risk.severity === "high" ? "text-red-600" : risk.severity === "medium" ? "text-amber-600" : "text-emerald-600"}`}>
        {LABEL[risk.severity]}
      </span>
    </div>
  );
}
