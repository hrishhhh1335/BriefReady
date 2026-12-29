import { DimensionOverride, DIMENSIONS, DimensionKey, ExtractedItem } from '../types';
import { computeScopeReadiness } from '../utils/analysisEngine';

interface ScopeReadinessProps {
  items: ExtractedItem[];
  dimensionOverrides?: Partial<Record<DimensionKey, DimensionOverride>>;
  hideDimensionStrip?: boolean;
}

const DONUT_SIZE = 120;
const STROKE_WIDTH = 15;
const RADIUS = (DONUT_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ScopeReadiness({
  items,
  dimensionOverrides,
  hideDimensionStrip = false,
}: ScopeReadinessProps) {
  const {
    totalDimensions,
    percentage,
    confirmedCount,
    unclearCount,
    missingCount,
    unresolvedCount,
    dimensionStatuses,
  } = computeScopeReadiness(items, dimensionOverrides);

  const confirmedPct = Math.round((confirmedCount / totalDimensions) * 100);
  const unclearPct = Math.round((unclearCount / totalDimensions) * 100);
  const missingPct = Math.round((missingCount / totalDimensions) * 100);

  const confirmedArc = (confirmedCount / totalDimensions) * CIRCUMFERENCE;
  const unclearArc = (unclearCount / totalDimensions) * CIRCUMFERENCE;
  const missingArc = (missingCount / totalDimensions) * CIRCUMFERENCE;

  const segments = [
    {
      key: 'confirmed',
      label: 'Confirmed',
      count: confirmedCount,
      pct: confirmedPct,
      arc: confirmedArc,
      offset: 0,
      strokeClass: 'stroke-emerald-500 dark:stroke-emerald-400',
      dotClass: 'bg-emerald-500 dark:bg-emerald-400',
      textClass: 'text-emerald-700 dark:text-emerald-300',
    },
    {
      key: 'unclear',
      label: 'Unclear',
      count: unclearCount,
      pct: unclearPct,
      arc: unclearArc,
      offset: -confirmedArc,
      strokeClass: 'stroke-amber-500 dark:stroke-amber-400',
      dotClass: 'bg-amber-500 dark:bg-amber-400',
      textClass: 'text-amber-700 dark:text-amber-300',
    },
    {
      key: 'missing',
      label: 'Missing',
      count: missingCount,
      pct: missingPct,
      arc: missingArc,
      offset: -(confirmedArc + unclearArc),
      strokeClass: 'stroke-red-500 dark:stroke-rose-400',
      dotClass: 'bg-red-500 dark:bg-rose-400',
      textClass: 'text-red-700 dark:text-rose-300',
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40">
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <span className="text-sm font-semibold text-navy-900 dark:text-slate-100">
              Scope Readiness
            </span>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Live confirmation score across all 6 project dimensions.
            </p>
          </div>
          <span className="font-mono text-xl font-semibold tabular-nums text-navy-900 dark:text-slate-100">
            {percentage}%
          </span>
        </div>

        {/* Confirmation Score Donut Chart + Compact Legend */}
        <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <div className="relative h-[120px] w-[120px] shrink-0">
            <svg
              width={DONUT_SIZE}
              height={DONUT_SIZE}
              viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`}
              className="-rotate-90"
              role="img"
              aria-label={`Confirmation score donut chart: ${percentage}% confirmed`}
            >
              <circle
                cx={DONUT_SIZE / 2}
                cy={DONUT_SIZE / 2}
                r={RADIUS}
                fill="none"
                strokeWidth={STROKE_WIDTH}
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              {segments.map((seg) => (
                <circle
                  key={seg.key}
                  cx={DONUT_SIZE / 2}
                  cy={DONUT_SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  strokeWidth={STROKE_WIDTH}
                  strokeDasharray={`${seg.arc} ${CIRCUMFERENCE}`}
                  strokeDashoffset={seg.offset}
                  style={{
                    transition:
                      'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1), stroke-dasharray 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={seg.strokeClass}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-2xl font-bold leading-none tabular-nums text-navy-900 dark:text-slate-100">
                {percentage}%
              </span>
              <span className="mt-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Confirmed
              </span>
            </div>
          </div>

          <div className="w-full min-w-0 flex-1 space-y-3">
            <div className="space-y-2">
              {segments.map((seg) => (
                <div
                  key={seg.key}
                  className="flex items-center justify-between gap-4 text-xs"
                >
                  <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${seg.dotClass}`} />
                    <span className="font-medium">{seg.label}</span>
                  </span>
                  <span className={`font-mono font-medium tabular-nums ${seg.textClass}`}>
                    {seg.count} ({seg.pct}%)
                  </span>
                </div>
              ))}
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500 ease-out dark:bg-emerald-400"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-medium text-emerald-700 dark:text-emerald-300">
            {confirmedCount} Confirmed
          </span>
          <span className="text-slate-300 dark:text-slate-600">|</span>
          <span className="font-medium text-amber-700 dark:text-amber-300">
            {unclearCount} Unclear
          </span>
          <span className="text-slate-300 dark:text-slate-600">|</span>
          <span className="font-medium text-red-700 dark:text-rose-300">
            {missingCount} Missing
          </span>
        </div>

        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          {unresolvedCount > 0
            ? 'Unconfirmed dimensions remain—review them in Requirements or check them off once confirmed.'
            : 'All six dimensions are confirmed. Review and export your final brief.'}
        </p>

        {!hideDimensionStrip && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
            {DIMENSIONS.map((dim) => {
              const eff = dimensionStatuses[dim.key];
              const dotColor =
                eff.status === 'Confirmed'
                  ? 'bg-emerald-500 dark:bg-emerald-400'
                  : eff.status === 'Unclear'
                  ? 'bg-amber-500 dark:bg-amber-400'
                  : 'bg-red-500 dark:bg-rose-400';
              return (
                <span
                  key={dim.key}
                  className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400"
                  title={
                    eff.isUserConfirmed
                      ? `${dim.label}: Confirmed by you (AI: ${eff.aiStatus})`
                      : `${dim.label}: ${eff.status}`
                  }
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${dotColor}`}
                  />
                  <span
                    className={
                      eff.status === 'Confirmed'
                        ? 'font-medium text-slate-800 dark:text-slate-200'
                        : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {dim.label}
                  </span>
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
