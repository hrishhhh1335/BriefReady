import { useState } from 'react';
import { Copy, Mail, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { ClientQuestion, DIMENSIONS, DimensionKey, QuestionPriority } from '../types';
import {
  formatQuestionsEmail,
  formatQuestionsPlain,
  formatQuestionsWhatsApp,
} from '../utils/exportUtils';

interface ClientQuestionsProps {
  questions: ClientQuestion[];
  projectTitle: string;
  onChange: (updater: (items: ClientQuestion[]) => ClientQuestion[]) => void;
  onNotify: (msg: string) => void;
}

const PRIORITY_BADGE: Record<QuestionPriority, string> = {
  High: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  Medium: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  Low: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
};

export function ClientQuestions({
  questions,
  projectTitle,
  onChange,
  onNotify,
}: ClientQuestionsProps) {
  const [newQ, setNewQ] = useState('');
  const [newReason, setNewReason] = useState('');
  const [newPriority, setNewPriority] = useState<QuestionPriority>('Medium');
  const [newDimension, setNewDimension] = useState<DimensionKey>('requirements');

  const copyText = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    onNotify(`${label} copied to clipboard.`);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQ.trim()) return;
    onChange((prev) => [
      ...prev,
      {
        id: `q-${Math.random().toString(36).slice(2, 8)}`,
        priority: newPriority,
        dimension: newDimension,
        question: newQ.trim(),
        reason: newReason.trim() || 'Added during manual review.',
      },
    ]);
    setNewQ('');
    setNewReason('');
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-navy-900">Prioritised Client Questions</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Clarify missing and vague points before finalizing your quote.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => copyText(formatQuestionsPlain(questions), 'All questions')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" /> Copy All
          </button>
          <button
            type="button"
            onClick={() => copyText(formatQuestionsWhatsApp(questions), 'WhatsApp format')}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </button>
          <button
            type="button"
            onClick={() => copyText(formatQuestionsEmail(questions, projectTitle), 'Email format')}
            className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-800 hover:bg-brand-100"
          >
            <Mail className="h-3.5 w-3.5" /> Email
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {questions.map((q) => {
          const dimLabel = DIMENSIONS.find((d) => d.key === q.dimension)?.label ?? q.dimension;
          return (
            <div key={q.id} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${PRIORITY_BADGE[q.priority]}`}>
                    {q.priority} Priority
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200">
                    {dimLabel}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => copyText(q.question, 'Question')}
                    aria-label="Copy question"
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange((prev) => prev.filter((item) => item.id !== q.id))}
                    aria-label="Delete question"
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={q.question}
                onChange={(e) =>
                  onChange((prev) =>
                    prev.map((item) => (item.id === q.id ? { ...item, question: e.target.value } : item))
                  )
                }
                className="mt-2 w-full bg-transparent text-sm font-medium text-navy-900 focus:outline-none"
                aria-label="Edit client question"
              />
              <p className="mt-1 text-xs text-slate-500">Reason: {q.reason}</p>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleAdd} className="mt-4 space-y-2 border-t border-slate-100 pt-4">
        <div className="text-xs font-semibold text-slate-600">Add a custom question</div>
        <input
          type="text"
          value={newQ}
          onChange={(e) => setNewQ(e.target.value)}
          placeholder="What should the client clarify?"
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newReason}
            onChange={(e) => setNewReason(e.target.value)}
            placeholder="Reason for asking (optional)"
            className="min-w-[160px] flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as QuestionPriority)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            aria-label="Priority"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={newDimension}
            onChange={(e) => setNewDimension(e.target.value as DimensionKey)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            aria-label="Dimension"
          >
            {DIMENSIONS.map((d) => (
              <option key={d.key} value={d.key}>
                {d.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>
      </form>
    </div>
  );
}
