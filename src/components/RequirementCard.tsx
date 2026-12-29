import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { ExtractedItem, RequirementStatus } from '../types';

interface RequirementCardProps {
  item: ExtractedItem;
  isActive: boolean;
  onSelect: () => void;
  onUpdate: (updated: ExtractedItem) => void;
  onDelete: (id: string) => void;
}

const STATUS_DOT: Record<RequirementStatus, string> = {
  Confirmed: 'text-emerald-700 dark:text-emerald-300',
  Unclear: 'text-amber-700 dark:text-amber-300',
  Missing: 'text-red-700 dark:text-rose-300',
  Unverified: 'text-slate-600 dark:text-slate-400',
};

export function RequirementCard({
  item,
  isActive,
  onSelect,
  onUpdate,
  onDelete,
}: RequirementCardProps) {
  const [editing, setEditing] = useState(false);
  const [draftDesc, setDraftDesc] = useState(item.description);
  const [draftStatus, setDraftStatus] = useState<RequirementStatus>(item.status);
  const [draftReason, setDraftReason] = useState(item.uncertaintyReason || '');

  const handleSave = () => {
    onUpdate({
      ...item,
      description: draftDesc.trim() || item.description,
      status: draftStatus,
      uncertaintyReason: draftReason.trim() || undefined,
    });
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="space-y-2.5 rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/70">
        <textarea
          value={draftDesc}
          onChange={(e) => setDraftDesc(e.target.value)}
          rows={2}
          className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          aria-label="Requirement description"
        />
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            value={draftStatus}
            onChange={(e) => setDraftStatus(e.target.value as RequirementStatus)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            aria-label="Requirement status"
          >
            <option value="Confirmed">Confirmed</option>
            <option value="Unclear">Unclear</option>
            <option value="Missing">Missing</option>
            <option value="Unverified">Unverified</option>
          </select>
          <input
            type="text"
            value={draftReason}
            onChange={(e) => setDraftReason(e.target.value)}
            placeholder="Optional clarification note"
            className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:placeholder:text-slate-500"
          />
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-md bg-navy-900 px-3 py-1 text-xs font-medium text-white hover:bg-navy-800 dark:bg-brand-600 dark:hover:bg-brand-500"
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group flex items-start justify-between gap-3 rounded-md px-3 py-2.5 transition ${
        isActive
          ? 'bg-brand-50/70 dark:bg-brand-500/15'
          : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
      }`}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm text-slate-800 dark:text-slate-200">{item.description}</p>
        {item.quote && (
          <p className="text-xs italic text-slate-500 dark:text-slate-400">"{item.quote}"</p>
        )}
        {item.uncertaintyReason && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{item.uncertaintyReason}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className={`text-xs font-medium ${STATUS_DOT[item.status]}`}>
          {item.status}
        </span>
        <div className="flex items-center gap-0.5 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDraftDesc(item.description);
              setDraftStatus(item.status);
              setDraftReason(item.uncertaintyReason || '');
              setEditing(true);
            }}
            aria-label="Edit requirement"
            className="rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-100"
          >
            <Pencil className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item.id);
            }}
            aria-label="Delete requirement"
            className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
