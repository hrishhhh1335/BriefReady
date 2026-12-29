import { useState } from 'react';
import { Plus, Trash2, CheckSquare, Square } from 'lucide-react';
import { DeliverableCheckItem } from '../types';

interface DeliverablesChecklistProps {
  items: DeliverableCheckItem[];
  onChange: (updater: (items: DeliverableCheckItem[]) => DeliverableCheckItem[]) => void;
}

export function DeliverablesChecklist({ items, onChange }: DeliverablesChecklistProps) {
  const [newText, setNewText] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newText.trim();
    if (!trimmed) return;
    onChange((prev) => [
      ...prev,
      { id: `del-${Math.random().toString(36).slice(2, 8)}`, text: trimmed, completed: false },
    ]);
    setNewText('');
  };

  const completedCount = items.filter((i) => i.completed).length;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
            Deliverables Checklist
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Track, edit, or add expected project outputs.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {completedCount} / {items.length} done
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/50"
          >
            <button
              type="button"
              onClick={() =>
                onChange((prev) =>
                  prev.map((d) => (d.id === item.id ? { ...d, completed: !d.completed } : d))
                )
              }
              aria-label={item.completed ? 'Mark incomplete' : 'Mark complete'}
              className="shrink-0 text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
            >
              {item.completed ? (
                <CheckSquare
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  strokeWidth={1.75}
                />
              ) : (
                <Square className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
            <input
              type="text"
              value={item.text}
              onChange={(e) =>
                onChange((prev) =>
                  prev.map((d) => (d.id === item.id ? { ...d, text: e.target.value } : d))
                )
              }
              className={`min-w-0 flex-1 bg-transparent text-sm focus:outline-none ${
                item.completed
                  ? 'text-slate-400 line-through dark:text-slate-500'
                  : 'text-slate-800 dark:text-slate-200'
              }`}
              aria-label="Edit deliverable item"
            />
            <button
              type="button"
              onClick={() => onChange((prev) => prev.filter((d) => d.id !== item.id))}
              aria-label="Delete deliverable"
              className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="mt-3 flex gap-2">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          placeholder="Add a new deliverable..."
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-medium text-white transition-all duration-150 hover:bg-navy-800 active:scale-[0.97] dark:bg-brand-600 dark:hover:bg-brand-500"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} /> Add
        </button>
      </form>
    </div>
  );
}
