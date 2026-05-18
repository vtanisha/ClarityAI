import type { ExtractedEntity } from "../types/api";

const COLORS: Record<string, string> = {
  PERSON:   "bg-blue-50 text-blue-700 border-blue-200",
  ORG:      "bg-purple-50 text-purple-700 border-purple-200",
  DATE:     "bg-cyan-50 text-cyan-700 border-cyan-200",
  LOCATION: "bg-emerald-50 text-emerald-700 border-emerald-200",
  AMOUNT:   "bg-orange-50 text-orange-700 border-orange-200",
  OTHER:    "bg-slate-50 text-slate-600 border-slate-200",
};

export function EntityChip({ entity }: { entity: ExtractedEntity }) {
  const color = COLORS[entity.type] ?? COLORS.OTHER;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${color}`}>
      {entity.text}
      <span className="opacity-60 text-[10px] font-normal">{entity.type}</span>
    </span>
  );
}
