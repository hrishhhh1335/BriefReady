import { DIMENSIONS, ExtractedItem } from '../types';
import { computeScopeReadiness } from '../utils/analysisEngine';

interface ScopeReadinessProps {
  items: ExtractedItem[];
}

export function ScopeReadiness({ items }: ScopeReadinessProps) {
  const { percentage, confirmedCount, unresolvedCount, confirmedDimensions } =
    computeScopeReadiness(items);

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-5 py-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-semibold text-navy-900">Scope Readiness</span>
        <span className="text-lg font-semibold tabular-nums text-navy-900">{percentage}%</span>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-navy-900 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
        <span className="font-medium text-emerald-700">{confirmedCount} Confirmed</span>
        <span className="text-slate-300">|</span>
        <span className="font-medium text-slate-600">
          {unresolvedCount} Need{unresolvedCount === 1 ? 's' : ''} clarification
        </span>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        {unresolvedCount > 0
          ? 'Your project has some missing information. Review the points below before finalising your brief.'
          : 'All six dimensions are confirmed. Review and export your final brief.'}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3">
        {DIMENSIONS.map((dim) => {
          const isConfirmed = confirmedDimensions.includes(dim.key);
          return (
            <span
              key={dim.key}
              className="inline-flex items-center gap-1.5 text-[11px] text-slate-600"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isConfirmed ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              />
              <span className={isConfirmed ? 'font-medium text-slate-800' : 'text-slate-500'}>
                {dim.label}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
