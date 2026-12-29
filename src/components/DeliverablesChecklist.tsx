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
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-navy-900">Deliverables Checklist</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Track, edit, or add expected project outputs.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          {completedCount} / {items.length} done
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2"
          >
            <button
              type="button"
              onClick={() =>
                onChange((prev) =>
                  prev.map((d) => (d.id === item.id ? { ...d, completed: !d.completed } : d))
                )
              }
              aria-label={item.completed ? 'Mark incomplete' : 'Mark complete'}
              className="shrink-0 text-slate-500 hover:text-brand-600"
            >
              {item.completed ? (
                <CheckSquare className="h-4.5 w-4.5 text-emerald-600" />
              ) : (
                <Square className="h-4.5 w-4.5" />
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
                item.completed ? 'text-slate-400 line-through' : 'text-slate-800'
              }`}
              aria-label="Edit deliverable item"
            />
            <button
              type="button"
              onClick={() => onChange((prev) => prev.filter((d) => d.id !== item.id))}
              aria-label="Delete deliverable"
              className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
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
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>
    </div>
  );
}
