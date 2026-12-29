import { useState } from 'react';
import { Copy, Download, Pencil, Check, Printer } from 'lucide-react';
import { EditableBrief } from '../types';
import { downloadTextFile, formatBriefAsMarkdown } from '../utils/exportUtils';

interface ProjectBriefProps {
  brief: EditableBrief;
  originalMessage: string;
  onChange: (patch: Partial<EditableBrief>) => void;
  onNotify: (msg: string) => void;
}

const SECTIONS: Array<{ key: keyof EditableBrief; label: string; rows?: number }> = [
  { key: 'title', label: 'Project Name' },
  { key: 'description', label: 'Project Overview', rows: 3 },
  { key: 'deliverables', label: 'Confirmed Deliverables', rows: 2 },
  { key: 'features', label: 'Confirmed Features', rows: 3 },
  { key: 'requirements', label: 'Requirements', rows: 2 },
  { key: 'timeline', label: 'Timeline', rows: 2 },
  { key: 'roles', label: 'Responsibilities', rows: 2 },
  { key: 'definitionOfDone', label: 'Completion Criteria', rows: 2 },
];

export function ProjectBrief({ brief, originalMessage, onChange, onNotify }: ProjectBriefProps) {
  const [isEditing, setIsEditing] = useState(false);

  const handleCopy = async () => {
    const md = formatBriefAsMarkdown(brief, originalMessage);
    await navigator.clipboard.writeText(md);
    onNotify('Project brief copied.');
  };

  const handleDownload = () => {
    const md = formatBriefAsMarkdown(brief, originalMessage);
    const safeName = brief.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'project-brief';
    downloadTextFile(`${safeName}.md`, md);
    onNotify('Exported project brief.');
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white print-only-brief">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4 no-print">
        <span className="text-sm font-semibold text-navy-900">Project Brief</span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditing((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              isEditing
                ? 'bg-navy-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isEditing ? <Check className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
            {isEditing ? 'Done Editing' : 'Edit Brief'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Brief
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export Brief
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print project brief"
            className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <article className="divide-y divide-slate-100 px-6 py-2">
        {SECTIONS.map((section) => {
          const val = brief[section.key]?.trim() || 'To be confirmed';
          const isTbc = val.toLowerCase() === 'to be confirmed';

          return (
            <div key={section.key} className="py-4">
              <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {section.label}
              </h3>

              {isEditing ? (
                section.rows ? (
                  <textarea
                    rows={section.rows}
                    value={brief[section.key]}
                    onChange={(e) => onChange({ [section.key]: e.target.value })}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                    aria-label={section.label}
                  />
                ) : (
                  <input
                    type="text"
                    value={brief[section.key]}
                    onChange={(e) => onChange({ [section.key]: e.target.value })}
                    className="mt-1.5 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                    aria-label={section.label}
                  />
                )
              ) : section.key === 'title' ? (
                <p className="mt-1 text-xl font-semibold text-navy-900">{val}</p>
              ) : (
                <p
                  className={`mt-1 whitespace-pre-wrap text-sm leading-relaxed ${
                    isTbc ? 'italic text-slate-400' : 'text-slate-800'
                  }`}
                >
                  {val}
                </p>
              )}
            </div>
          );
        })}
      </article>
    </div>
  );
}
