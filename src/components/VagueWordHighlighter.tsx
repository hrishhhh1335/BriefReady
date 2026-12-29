import { AlertCircle } from 'lucide-react';
import { VagueTermMatch } from '../types';

interface VagueWordHighlighterProps {
  terms: VagueTermMatch[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export function VagueWordHighlighter({ terms, activeId, onSelect }: VagueWordHighlighterProps) {
  return (
    <div className="flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
            Vague Words Checker
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Subjective terms that should be clarified before quoting.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-800 ring-1 ring-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-800/70">
          {terms.length} detected
        </span>
      </div>

      {terms.length === 0 ? (
        <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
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
                  ? 'border-brand-400 bg-brand-50/40 ring-1 ring-brand-200 dark:border-brand-500/70 dark:bg-brand-500/15 dark:ring-brand-500/40'
                  : 'border-slate-200 bg-slate-50/50 hover:border-orange-300 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-orange-700/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-900 dark:text-orange-300">
                  <AlertCircle className="h-4 w-4 text-orange-500 dark:text-orange-400" strokeWidth={1.75} />
                  "{t.term}"
                </span>
                <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                  chars {t.startIndex}–{t.endIndex}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{t.reason}</p>
              <p className="mt-1 text-xs font-medium text-brand-700 dark:text-brand-300">
                Ask: {t.suggestedQuestion}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
