import { Quote } from 'lucide-react';
import { ExtractedItem, VagueTermMatch } from '../types';

interface OriginalMessageProps {
  message: string;
  items: ExtractedItem[];
  vagueTerms: VagueTermMatch[];
  activeHighlightId: string | null;
  onSelectHighlight?: (id: string) => void;
}

interface Segment {
  text: string;
  kind: 'plain' | 'confirmed' | 'unclear' | 'vague';
  id?: string;
  isActive?: boolean;
}

export function OriginalMessage({
  message,
  items,
  vagueTerms,
  activeHighlightId,
  onSelectHighlight,
}: OriginalMessageProps) {
  // Build non-overlapping highlight spans from items with exact indices, prioritizing activeHighlightId
  const spans: Array<{
    start: number;
    end: number;
    kind: Segment['kind'];
    id: string;
    isActive: boolean;
  }> = [];

  for (const item of items) {
    if (
      item.startIndex !== null &&
      item.endIndex !== null &&
      item.startIndex >= 0 &&
      item.endIndex <= message.length &&
      item.endIndex > item.startIndex
    ) {
      spans.push({
        start: item.startIndex,
        end: item.endIndex,
        kind: item.status === 'Confirmed' ? 'confirmed' : 'unclear',
        id: item.id,
        isActive: item.id === activeHighlightId,
      });
    }
  }

  for (const v of vagueTerms) {
    if (v.startIndex < 0 || v.endIndex > message.length || v.endIndex <= v.startIndex) {
      continue;
    }
    spans.push({
      start: v.startIndex,
      end: v.endIndex,
      kind: 'vague',
      id: v.id,
      isActive: v.id === activeHighlightId,
    });
  }

  // Sort active span first when resolving overlaps, then start index
  const accepted: typeof spans = [];
  const prioritized = [...spans].sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
    return a.start - b.start;
  });

  for (const span of prioritized) {
    const overlaps = accepted.some((s) => span.start < s.end && span.end > s.start);
    if (!overlaps) {
      accepted.push(span);
    }
  }

  accepted.sort((a, b) => a.start - b.start);

  const segments: Segment[] = [];
  let cursor = 0;
  for (const s of accepted) {
    if (s.start > cursor) {
      segments.push({ text: message.slice(cursor, s.start), kind: 'plain' });
    }
    segments.push({
      text: message.slice(s.start, s.end),
      kind: s.kind,
      id: s.id,
      isActive: s.isActive,
    });
    cursor = s.end;
  }
  if (cursor < message.length) {
    segments.push({ text: message.slice(cursor), kind: 'plain' });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Quote className="h-5 w-5 text-brand-600 dark:text-brand-400" strokeWidth={1.75} />
          <h2 className="font-display text-sm font-semibold tracking-tight text-navy-900 dark:text-slate-100">
            Original Client Message
          </h2>
        </div>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {message.length} chars
        </span>
      </div>

      <div className="mt-4 whitespace-pre-wrap text-[15px] leading-8 text-slate-800 dark:text-slate-200">
        {segments.map((seg, i) => {
          if (seg.kind === 'plain') {
            return <span key={i}>{seg.text}</span>;
          }
          const base =
            seg.kind === 'confirmed'
              ? 'bg-emerald-100/90 text-emerald-950 ring-1 ring-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:ring-emerald-700/80'
              : seg.kind === 'unclear'
              ? 'bg-amber-100/90 text-amber-950 ring-1 ring-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:ring-amber-700/80'
              : 'bg-orange-100/90 text-orange-950 ring-1 ring-orange-300 dark:bg-orange-950/60 dark:text-orange-200 dark:ring-orange-700/80';
          const activeClass = seg.isActive
            ? 'ring-2 ring-brand-600 bg-brand-100 text-navy-900 font-medium dark:bg-brand-500/25 dark:text-brand-100 dark:ring-brand-400'
            : '';

          return (
            <mark
              key={i}
              onClick={() => seg.id && onSelectHighlight?.(seg.id)}
              className={`rounded px-1 py-0.5 transition-all duration-150 ${
                onSelectHighlight ? 'cursor-pointer' : ''
              } ${base} ${activeClass}`}
            >
              {seg.text}
            </mark>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/70">
          <span className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
          Confirmed quote
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70">
          <span className="h-2 w-2 rounded-full bg-amber-500 dark:bg-amber-400" />
          Unclear / conditional
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-orange-800 ring-1 ring-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-800/70">
          <span className="h-2 w-2 rounded-full bg-orange-500 dark:bg-orange-400" />
          Vague term
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-brand-800 ring-1 ring-brand-200 dark:bg-brand-500/20 dark:text-brand-200 dark:ring-brand-500/50">
          <span className="h-2 w-2 rounded-full bg-brand-600 dark:bg-brand-400" />
          Selected
        </span>
      </div>

      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Click any extracted requirement on the right to highlight its exact supporting quotation
        here.
      </p>
    </div>
  );
}
