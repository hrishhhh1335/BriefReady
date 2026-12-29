import { AlertCircle } from 'lucide-react';
import { VagueTermMatch } from '../types';

interface VagueWordHighlighterProps {
  terms: VagueTermMatch[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export function VagueWordHighlighter({ terms, activeId, onSelect }: VagueWordHighlighterProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-navy-900">Vague Words Checker</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Subjective terms that should be clarified before quoting.
          </p>
        </div>
        <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-800 ring-1 ring-orange-200">
          {terms.length} detected
        </span>
      </div>

      {terms.length === 0 ? (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-800">
          No common vague terms detected in this message.
        </p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {terms.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t.id)}
              className={`w-full rounded-lg border p-3 text-left transition ${
                activeId === t.id
                  ? 'border-brand-400 bg-brand-50/40 ring-1 ring-brand-200'
                  : 'border-slate-200 bg-slate-50/50 hover:border-orange-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-900">
                  <AlertCircle className="h-3.5 w-3.5 text-orange-500" />
                  "{t.term}"
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  chars {t.startIndex}–{t.endIndex}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">{t.reason}</p>
              <p className="mt-1 text-xs font-medium text-brand-700">Ask: {t.suggestedQuestion}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
