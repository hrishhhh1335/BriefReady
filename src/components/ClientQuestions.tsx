import { useEffect, useRef, useState } from 'react';
import { Copy, Mail, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { ClientQuestion, DIMENSIONS, DimensionKey, QuestionPriority } from '../types';
import {
  copyToClipboard,
  formatQuestionsEmail,
  formatQuestionsPlain,
  formatQuestionsWhatsApp,
} from '../utils/exportUtils';
import { ToastType } from './Toast';

interface ClientQuestionsProps {
  questions: ClientQuestion[];
  projectTitle: string;
  onChange: (updater: (items: ClientQuestion[]) => ClientQuestion[]) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}

const PRIORITY_BADGE: Record<QuestionPriority, string> = {
  High: 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/70',
  Medium:
    'bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70',
  Low: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
};

function AutoResizeQuestionInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mt-2 block w-full min-w-0 resize-none overflow-hidden whitespace-pre-wrap break-words bg-transparent text-sm font-medium leading-snug text-navy-900 focus:outline-none dark:text-slate-100"
      aria-label="Edit client question"
    />
  );
}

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
    const ok = await copyToClipboard(text);
    onNotify(ok ? `${label} copied to clipboard.` : 'Unable to copy to clipboard.', ok ? 'success' : 'error');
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
    <div className="space-y-4">
      {/* Compact Bento Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
              Prioritized Client Questions
            </h3>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {questions.length} open
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Clarify missing and vague points before finalizing your quote.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-1.5">
          <button
            type="button"
            disabled={questions.length === 0}
            onClick={() => copyText(formatQuestionsPlain(questions), 'All questions')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Copy className="h-4 w-4" strokeWidth={1.75} /> Copy All
          </button>
          <button
            type="button"
            disabled={questions.length === 0}
            onClick={() => copyText(formatQuestionsWhatsApp(questions), 'WhatsApp format')}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={1.75} /> WhatsApp
          </button>
          <button
            type="button"
            disabled={questions.length === 0}
            onClick={() => copyText(formatQuestionsEmail(questions, projectTitle), 'Email format')}
            className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-800 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-brand-700/70 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
          >
            <Mail className="h-4 w-4" strokeWidth={1.75} /> Email
          </button>
        </div>
      </div>

      {/* Full-Width Individual Question Cards */}
      <div className="space-y-3">
        {questions.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            No open clarification questions yet. Add one below if anything needs confirmation.
          </div>
        ) : (
          questions.map((q) => {
            const dimLabel = DIMENSIONS.find((d) => d.key === q.dimension)?.label ?? q.dimension;
            return (
              <div
                key={q.id}
                className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${PRIORITY_BADGE[q.priority]}`}
                    >
                      {q.priority} Priority
                    </span>
                    <span className="rounded-full bg-slate-50 px-2.5 py-0.5 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
                      {dimLabel}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => copyText(q.question, 'Question')}
                      aria-label="Copy question"
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      <Copy className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange((prev) => prev.filter((item) => item.id !== q.id))}
                      aria-label="Delete question"
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
                <div className="min-w-0">
                  <AutoResizeQuestionInput
                    value={q.question}
                    onChange={(next) =>
                      onChange((prev) =>
                        prev.map((item) => (item.id === q.id ? { ...item, question: next } : item))
                      )
                    }
                  />
                </div>
                <p className="mt-1.5 break-words text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Reason: {q.reason}
                </p>
              </div>
            );
          })
        )}
      </div>

      {/* Add Custom Question Bento Card */}
      <form
        onSubmit={handleAdd}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40"
      >
        <div className="text-sm font-semibold text-navy-900 dark:text-slate-100">
          Add a custom question
        </div>
        <input
          type="text"
          value={newQ}
          onChange={(e) => setNewQ(e.target.value)}
          placeholder="What should the client clarify?"
          className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
        />
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newReason}
            onChange={(e) => setNewReason(e.target.value)}
            placeholder="Reason for asking (optional)"
            className="min-w-[160px] flex-1 rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as QuestionPriority)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
            aria-label="Priority"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={newDimension}
            onChange={(e) => setNewDimension(e.target.value as DimensionKey)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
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
            className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white transition-all duration-150 hover:bg-navy-800 active:scale-[0.97] dark:bg-brand-600 dark:hover:bg-brand-500"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} /> Add
          </button>
        </div>
      </form>
    </div>
  );
}
