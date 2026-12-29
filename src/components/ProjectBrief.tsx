import { useState } from 'react';
import { Copy, Download, Pencil, Check, Printer } from 'lucide-react';
import { DimensionKey, DimensionOverride, EditableBrief, ExtractedItem } from '../types';
import { getEffectiveDimensionStatus } from '../utils/analysisEngine';
import { copyToClipboard, downloadTextFile, formatBriefAsMarkdown } from '../utils/exportUtils';
import { ToastType } from './Toast';

interface ProjectBriefProps {
  brief: EditableBrief;
  originalMessage: string;
  isDemoMode?: boolean;
  items?: ExtractedItem[];
  dimensionOverrides?: Partial<Record<DimensionKey, DimensionOverride>>;
  onChange: (patch: Partial<EditableBrief>) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}

interface BriefSectionDef {
  key: keyof EditableBrief;
  label: string;
  dimension: DimensionKey;
  rows: number;
}

const BENTO_ROWS: [BriefSectionDef, BriefSectionDef][] = [
  [
    { key: 'deliverables', label: 'Confirmed Deliverables', dimension: 'deliverables', rows: 3 },
    { key: 'features', label: 'Confirmed Features', dimension: 'features', rows: 3 },
  ],
  [
    { key: 'requirements', label: 'Requirements', dimension: 'requirements', rows: 3 },
    { key: 'timeline', label: 'Timeline', dimension: 'dates', rows: 3 },
  ],
  [
    { key: 'roles', label: 'Responsibilities', dimension: 'roles', rows: 3 },
    { key: 'definitionOfDone', label: 'Completion Criteria', dimension: 'definitionOfDone', rows: 3 },
  ],
];

export function ProjectBrief({
  brief,
  originalMessage,
  isDemoMode = true,
  items = [],
  dimensionOverrides,
  onChange,
  onNotify,
}: ProjectBriefProps) {
  const [isEditing, setIsEditing] = useState(false);

  const handleCopy = async () => {
    const md = formatBriefAsMarkdown(brief, originalMessage, isDemoMode);
    const ok = await copyToClipboard(md);
    onNotify(ok ? 'Project brief copied.' : 'Unable to copy to clipboard.', ok ? 'success' : 'error');
  };

  const handleDownload = () => {
    const md = formatBriefAsMarkdown(brief, originalMessage, isDemoMode);
    const safeName = brief.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'project-brief';
    downloadTextFile(`${safeName}.md`, md);
    onNotify('Exported project brief.');
  };

  const titleVal = brief.title?.trim() || 'To be confirmed';
  const descVal = brief.description?.trim() || 'To be confirmed';
  const isDescTbc = descVal.toLowerCase() === 'to be confirmed';

  const renderSectionCard = (section: BriefSectionDef) => {
    const val = brief[section.key]?.trim() || 'To be confirmed';
    const isTbc = val.toLowerCase() === 'to be confirmed';

    const effStatus = getEffectiveDimensionStatus(section.dimension, items, dimensionOverrides);
    const dimQuotes = items
      .filter((i) => i.dimension === section.dimension && i.quote.trim().length > 0)
      .map((i) => i.quote.trim());
    const uniqueQuotes = Array.from(new Set(dimQuotes));

    const isSplitField = section.key === 'deliverables' || section.key === 'features';
    const pendingMarker = /(?:^|\r?\n)\s*unconfirmed\s*\/?\s*pending\s*:\s*(?:\r?\n|$)/i;
    const hasInlinePending =
      isSplitField &&
      (pendingMarker.test(val) ||
        /\b(?:pending confirmation|to be confirmed|unconfirmed|optional|maybe|later|if it(?:'|’)s not too complicated|if not too complicated|if possible|nice to have|could)\b/i.test(val));

    let confirmedPart = val;
    let pendingPart = '';
    if (isSplitField && pendingMarker.test(val)) {
      const parts = val.split(pendingMarker);
      confirmedPart = parts[0].trim();
      pendingPart = parts.slice(1).join('\n').trim();
    } else if (isSplitField && !isTbc && hasInlinePending) {
      const lines = val
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      const confirmedLines: string[] = [];
      const pendingLines: string[] = [];
      for (const line of lines) {
        if (
          /\b(?:pending confirmation|to be confirmed|unconfirmed|optional|maybe|later)\b/i.test(
            line
          )
        ) {
          pendingLines.push(line);
        } else {
          confirmedLines.push(line);
        }
      }
      confirmedPart = confirmedLines.join('\n').trim();
      pendingPart = pendingLines.join('\n').trim();
    }

    const badgeClass =
      effStatus.status === 'Confirmed'
        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/70'
        : effStatus.status === 'Unclear'
        ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70'
        : 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/70';
    const badgeLabel = effStatus.isUserConfirmed ? 'Confirmed by you' : effStatus.status;

    return (
      <section
        key={section.key}
        className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {section.label}
            </h3>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${badgeClass}`}>
              {badgeLabel}
            </span>
          </div>

          {isEditing ? (
            <textarea
              rows={section.rows}
              value={brief[section.key]}
              onChange={(e) => onChange({ [section.key]: e.target.value })}
              className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800"
              aria-label={section.label}
            />
          ) : isSplitField && pendingPart ? (
            <div className="mt-3 space-y-3">
              <p
                className={`whitespace-pre-wrap break-words text-sm leading-relaxed ${
                  !confirmedPart || confirmedPart.toLowerCase() === 'to be confirmed'
                    ? 'italic text-slate-400 dark:text-slate-500'
                    : 'text-slate-800 dark:text-slate-200'
                }`}
              >
                {confirmedPart || 'To be confirmed'}
              </p>
              <div
                className={`rounded-xl border px-3 py-2.5 ${
                  effStatus.isUserConfirmed
                    ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-800/70 dark:bg-emerald-950/50'
                    : 'border-amber-200 bg-amber-50/70 dark:border-amber-800/70 dark:bg-amber-950/50'
                }`}
              >
                <div
                  className={`text-[11px] font-semibold uppercase tracking-wide ${
                    effStatus.isUserConfirmed
                      ? 'text-emerald-800 dark:text-emerald-300'
                      : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {effStatus.isUserConfirmed
                    ? 'Manually Confirmed (originally pending)'
                    : 'Unconfirmed / Pending'}
                </div>
                <p
                  className={`mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed ${
                    effStatus.isUserConfirmed
                      ? 'text-emerald-950 dark:text-emerald-100'
                      : 'text-amber-950 dark:text-amber-100'
                  }`}
                >
                  {pendingPart}
                </p>
              </div>
            </div>
          ) : (
            <p
              className={`mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed ${
                isTbc ? 'italic text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'
              }`}
            >
              {val}
            </p>
          )}
        </div>

        {effStatus.isUserConfirmed && (
          <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              AI Quote-Lock trace (original: {effStatus.aiStatus}):
            </span>{' '}
            {uniqueQuotes.length > 0 ? (
              <span className="break-words font-mono italic text-slate-700 dark:text-slate-300">
                {uniqueQuotes.map((q) => `“${q}”`).join(', ')}
              </span>
            ) : (
              <span className="italic text-slate-500 dark:text-slate-400">
                No verbatim AI quote found — confirmed manually by you.
              </span>
            )}
          </div>
        )}
      </section>
    );
  };

  return (
    <article className="space-y-4 print-only-brief">
      {/* Row 1: Hero tile (Project Name + Project Overview + Actions) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800 no-print">
          <div className="min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Project Brief
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                isEditing
                  ? 'bg-navy-900 text-white dark:bg-brand-600'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {isEditing ? (
                <Check className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Pencil className="h-4 w-4" strokeWidth={1.75} />
              )}
              {isEditing ? 'Done Editing' : 'Edit Brief'}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Copy className="h-4 w-4" strokeWidth={1.75} />
              Copy Brief
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-medium text-white transition-all duration-150 hover:bg-navy-800 active:scale-[0.97] dark:bg-brand-600 dark:hover:bg-brand-500"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} />
              Export Brief
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Print project brief"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <Printer className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {isEditing ? (
            <>
              <div>
                <label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Project Name
                </label>
                <input
                  type="text"
                  value={brief.title}
                  onChange={(e) => onChange({ title: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-base font-semibold text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800"
                  aria-label="Project Name"
                />
              </div>
              <div>
                <label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Project Overview
                </label>
                <textarea
                  rows={3}
                  value={brief.description}
                  onChange={(e) => onChange({ description: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:bg-slate-800"
                  aria-label="Project Overview"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <h2 className="break-words text-xl font-semibold tracking-tight text-navy-900 dark:text-slate-100">
                  {titleVal}
                </h2>
              </div>
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Project Overview
                </h3>
                <p
                  className={`mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed ${
                    isDescTbc
                      ? 'italic text-slate-400 dark:text-slate-500'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {descVal}
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Rows 2–4: 2-column Bento pairs */}
      {BENTO_ROWS.map(([left, right]) => (
        <div key={`${left.key}-${right.key}`} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {renderSectionCard(left)}
          {renderSectionCard(right)}
        </div>
      ))}
    </article>
  );
}
