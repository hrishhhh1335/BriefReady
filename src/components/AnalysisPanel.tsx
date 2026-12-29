import { useState } from 'react';
import { AlertTriangle, ArrowRight, ChevronDown, ChevronRight, Plus, ShieldCheck } from 'lucide-react';
import {
  AnalysisResult,
  ClientQuestion,
  DeliverableCheckItem,
  DIMENSIONS,
  DimensionKey,
  EditableBrief,
  ExtractedItem,
  QuestionPriority,
  RequirementStatus,
} from '../types';
import { computeScopeReadiness } from '../utils/analysisEngine';
import { ScopeReadiness } from './ScopeReadiness';
import { RequirementCard } from './RequirementCard';
import { VagueWordHighlighter } from './VagueWordHighlighter';
import { ProjectBrief } from './ProjectBrief';
import { DeliverablesChecklist } from './DeliverablesChecklist';
import { ClientQuestions } from './ClientQuestions';
import { AnimatedContent } from './AnimatedContent';
import { ToastType } from './Toast';

interface AnalysisPanelProps {
  analysis: AnalysisResult;
  activeHighlightId: string | null;
  onSelectHighlight: (id: string) => void;
  onUpdateItem: (item: ExtractedItem) => void;
  onAddItem: (item: ExtractedItem) => void;
  onDeleteItem: (id: string) => void;
  onUpdateBrief: (patch: Partial<EditableBrief>) => void;
  onChangeChecklist: (updater: (items: DeliverableCheckItem[]) => DeliverableCheckItem[]) => void;
  onChangeQuestions: (updater: (items: ClientQuestion[]) => ClientQuestion[]) => void;
  onToggleDimensionConfirmed: (dim: DimensionKey) => void;
  onNotify: (msg: string, type?: ToastType) => void;
}

type TabKey = 'overview' | 'requirements' | 'brief' | 'questions' | 'verification';

const PRIORITY_STYLE: Record<QuestionPriority, string> = {
  High: 'bg-red-50 text-red-700 dark:bg-rose-950/60 dark:text-rose-300',
  Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  Low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

const DIM_STATUS_COLOR: Record<string, string> = {
  Confirmed: 'text-emerald-700 dark:text-emerald-300',
  Unclear: 'text-amber-700 dark:text-amber-300',
  Missing: 'text-red-700 dark:text-rose-300',
  Unverified: 'text-slate-600 dark:text-slate-400',
};

function getDimensionSummary(dimItems: ExtractedItem[]): { summary: string } {
  if (dimItems.length === 0) {
    return { summary: 'No information recorded yet.' };
  }
  return { summary: dimItems[0].description };
}

export function AnalysisPanel({
  analysis,
  activeHighlightId,
  onSelectHighlight,
  onUpdateItem,
  onAddItem,
  onDeleteItem,
  onUpdateBrief,
  onChangeChecklist,
  onChangeQuestions,
  onToggleDimensionConfirmed,
  onNotify,
}: AnalysisPanelProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [expandedDim, setExpandedDim] = useState<DimensionKey | null>(null);
  const [addingDim, setAddingDim] = useState<DimensionKey | null>(null);
  const [newDesc, setNewDesc] = useState('');
  const [newStatus, setNewStatus] = useState<RequirementStatus>('Unclear');

  const readiness = computeScopeReadiness(analysis.items, analysis.dimensionOverrides);
  const hasMissing = readiness.unresolvedCount > 0;

  const quoteStats = analysis.analysisMeta?.quoteLockStats ?? {
    totalClaims: analysis.items.filter((i) => i.status !== 'Missing').length,
    verifiedClaims: analysis.items.filter(
      (i) => (i.status === 'Confirmed' || i.status === 'Unclear') && i.startIndex !== null
    ).length,
    downgradedClaims: analysis.items.filter((i) => i.status === 'Unverified').length,
    missingDimensions: DIMENSIONS.filter(
      (d) => !analysis.items.some((i) => i.dimension === d.key && i.status !== 'Missing')
    ).length,
  };

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'overview', label: 'Overview' },
    { key: 'requirements', label: 'Requirements' },
    { key: 'brief', label: 'Project Brief' },
    { key: 'questions', label: 'Questions' },
    { key: 'verification', label: 'Quote Verification' },
  ];

  // Guided workflow stage
  const currentStage =
    activeTab === 'overview' || activeTab === 'requirements'
      ? 2
      : activeTab === 'brief'
      ? 3
      : activeTab === 'questions'
      ? 4
      : 2;

  const steps = [
    { id: 1, label: 'Analyze Request' },
    { id: 2, label: 'Review Requirements' },
    { id: 3, label: 'Prepare Brief' },
    { id: 4, label: 'Ask Client' },
  ];

  const handleAddRequirement = (dim: DimensionKey) => {
    if (!newDesc.trim()) return;
    onAddItem({
      id: `req-${Math.random().toString(36).slice(2, 8)}`,
      dimension: dim,
      description: newDesc.trim(),
      status: newStatus,
      quote: '',
      startIndex: null,
      endIndex: null,
      uncertaintyReason: newStatus === 'Confirmed' ? undefined : 'Added manually during review.',
    });
    setNewDesc('');
    setAddingDim(null);
    onNotify('Requirement added.');
  };

  const handleNextAction = () => {
    if (hasMissing) {
      setActiveTab('questions');
    } else {
      setActiveTab('brief');
    }
  };

  const jumpToDimension = (dim: DimensionKey) => {
    setActiveTab('requirements');
    setExpandedDim(dim);
  };

  return (
    <div className="min-w-0 space-y-5">
      {/* Guided workflow progress */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          {steps.map((step, idx) => {
            const isCurrent = step.id === currentStage;
            const isDone = step.id < currentStage;
            return (
              <li key={step.id} className="flex items-center gap-2">
                <span
                  className={
                    isCurrent
                      ? 'font-semibold text-navy-900 dark:text-slate-100'
                      : isDone
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }
                >
                  {step.id}. {step.label}
                </span>
                {idx < steps.length - 1 && (
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                )}
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={handleNextAction}
          className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white transition-all duration-150 hover:bg-navy-800 active:scale-[0.97] dark:bg-brand-600 dark:hover:bg-brand-500"
        >
          {hasMissing ? 'Clarify Missing Information' : 'Review Final Brief'}
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Simple 5-tab navigation */}
      <nav
        aria-label="Workspace sections"
        className="flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800 no-print"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`shrink-0 border-b-2 px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? 'border-navy-900 text-navy-900 dark:border-brand-400 dark:text-slate-100'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      <AnimatedContent
        key={activeTab}
        trigger="mount"
        distance={24}
        blur={4}
        scale={0.985}
        duration={0.45}
        ease="power3.out"
      >
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
          {analysis.analysisMeta?.injectionNotice && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-200 no-print">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" strokeWidth={1.75} />
              <span className="min-w-0 break-words">{analysis.analysisMeta.injectionNotice}</span>
            </div>
          )}

          {/* Row 1: Scope Readiness Donut (8) + 2x2 Mini KPI Grid (4) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <ScopeReadiness
                items={analysis.items}
                dimensionOverrides={analysis.dimensionOverrides}
                hideDimensionStrip
              />
            </div>

            <div className="grid min-w-0 grid-cols-2 gap-4 lg:col-span-4">
              <div className="flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-emerald-800/60 dark:bg-slate-900 dark:hover:border-blue-500/40">
                <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  Confirmed
                </span>
                <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {readiness.confirmedCount}
                </div>
                <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  of 6 dims
                </span>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-amber-200/80 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-amber-800/60 dark:bg-slate-900 dark:hover:border-blue-500/40">
                <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                  Unclear
                </span>
                <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-300">
                  {readiness.unclearCount}
                </div>
                <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  needs clarity
                </span>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-red-200/80 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-rose-800/60 dark:bg-slate-900 dark:hover:border-blue-500/40">
                <span className="text-[11px] font-medium text-red-700 dark:text-rose-300">
                  Missing
                </span>
                <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-red-700 dark:text-rose-300">
                  {readiness.missingCount}
                </div>
                <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  not mentioned
                </span>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-orange-200/80 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-orange-800/60 dark:bg-slate-900 dark:hover:border-blue-500/40">
                <span className="text-[11px] font-medium text-orange-700 dark:text-orange-300">
                  Vague Words
                </span>
                <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-orange-700 dark:text-orange-300">
                  {analysis.vagueTerms.length}
                </div>
                <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  detected
                </span>
              </div>
            </div>
          </div>

          {/* Row 2: What needs clarification? (7) + Vague Words Checker (5) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40 lg:col-span-7">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
                  What needs clarification?
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('questions')}
                  className="shrink-0 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
                >
                  View All Questions
                </button>
              </div>

              {analysis.questions.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                  No open clarification questions right now.
                </p>
              ) : (
                <ol className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                  {analysis.questions.slice(0, 4).map((q, i) => (
                    <li key={q.id} className="flex items-start justify-between gap-3 py-2.5">
                      <span className="min-w-0 flex-1 break-words text-sm leading-snug text-slate-800 dark:text-slate-200">
                        <span className="mr-2 font-mono text-xs text-slate-400 dark:text-slate-500">
                          {i + 1}.
                        </span>
                        {q.question}
                      </span>
                      <span
                        className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-medium ${PRIORITY_STYLE[q.priority]}`}
                      >
                        {q.priority}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="min-w-0 lg:col-span-5">
              <VagueWordHighlighter
                terms={analysis.vagueTerms}
                activeId={activeHighlightId}
                onSelect={onSelectHighlight}
              />
            </div>
          </div>

          {/* Row 3: Quick 6-dimension status pill grid */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
                Dimension Status
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Select any dimension to review details or confirm it.
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {DIMENSIONS.map((dim) => {
                const eff = readiness.dimensionStatuses[dim.key];
                const dotColor =
                  eff.status === 'Confirmed'
                    ? 'bg-emerald-500 dark:bg-emerald-400'
                    : eff.status === 'Unclear'
                    ? 'bg-amber-500 dark:bg-amber-400'
                    : 'bg-red-500 dark:bg-rose-400';
                const statusText = eff.isUserConfirmed ? 'Confirmed by you' : eff.status;
                const statusTone =
                  eff.status === 'Confirmed'
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : eff.status === 'Unclear'
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-red-700 dark:text-rose-300';

                return (
                  <button
                    key={dim.key}
                    type="button"
                    onClick={() => jumpToDimension(dim.key)}
                    className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-left transition hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-300 ${dotColor}`}
                      />
                      <span className="truncate text-xs font-semibold text-navy-900 dark:text-slate-100">
                        {dim.label}
                      </span>
                    </span>
                    <span className={`shrink-0 text-[11px] font-medium ${statusTone}`}>
                      {statusText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* REQUIREMENTS TAB (2-Column Bento Grid) */}
      {activeTab === 'requirements' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
            {DIMENSIONS.map((dim) => {
              const dimItems = analysis.items.filter((i) => i.dimension === dim.key);
              const { summary } = getDimensionSummary(dimItems);
              const eff = readiness.dimensionStatuses[dim.key];
              const isChecked = eff.status === 'Confirmed';
              const isOpen = expandedDim === dim.key;

              return (
                <div
                  key={dim.key}
                  className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex shrink-0 items-center pt-0.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        onChange={() => onToggleDimensionConfirmed(dim.key)}
                        aria-label={`Mark ${dim.label} as confirmed`}
                        className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-emerald-600 focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-600 dark:bg-slate-800 dark:accent-emerald-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedDim(isOpen ? null : dim.key)}
                      aria-expanded={isOpen}
                      className="flex min-w-0 flex-1 items-start justify-between gap-2 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-navy-900 dark:text-slate-100">
                            {dim.label}
                          </span>
                          <span
                            className={`shrink-0 text-xs font-medium ${
                              eff.isUserConfirmed
                                ? 'rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/70'
                                : DIM_STATUS_COLOR[eff.status]
                            }`}
                          >
                            {eff.isUserConfirmed ? 'Confirmed by you' : eff.status}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 break-words text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          {summary}
                        </p>
                      </div>
                      <span className="shrink-0 pt-0.5 text-slate-400 dark:text-slate-500">
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
                        ) : (
                          <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
                        )}
                      </span>
                    </button>
                  </div>

                  {isOpen && (
                    <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <div className="space-y-2">
                        {dimItems.length === 0 ? (
                          <p className="py-1 text-xs italic text-slate-400 dark:text-slate-500">
                            No items recorded for this dimension.
                          </p>
                        ) : (
                          dimItems.map((item) => (
                            <RequirementCard
                              key={item.id}
                              item={item}
                              isActive={activeHighlightId === item.id}
                              onSelect={() => onSelectHighlight(item.id)}
                              onUpdate={onUpdateItem}
                              onDelete={onDeleteItem}
                            />
                          ))
                        )}
                      </div>

                      {addingDim === dim.key ? (
                        <div className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/70">
                          <input
                            type="text"
                            value={newDesc}
                            onChange={(e) => setNewDesc(e.target.value)}
                            placeholder={`Add ${dim.label.toLowerCase()} note...`}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <select
                              value={newStatus}
                              onChange={(e) => setNewStatus(e.target.value as RequirementStatus)}
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                              <option value="Unclear">Unclear</option>
                              <option value="Missing">Missing</option>
                              <option value="Unverified">Unverified</option>
                              <option value="Confirmed">Confirmed</option>
                            </select>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setAddingDim(null)}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddRequirement(dim.key)}
                                className="rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-medium text-white transition-all duration-150 hover:bg-navy-800 active:scale-[0.97] dark:bg-brand-600 dark:hover:bg-brand-500"
                              >
                                Add
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAddingDim(dim.key)}
                          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-navy-900 dark:text-slate-400 dark:hover:text-slate-100"
                        >
                          <Plus className="h-4 w-4" strokeWidth={1.75} /> Add item
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <DeliverablesChecklist
            items={analysis.deliverablesChecklist}
            onChange={onChangeChecklist}
          />
        </div>
      )}

      {/* PROJECT BRIEF TAB */}
      {activeTab === 'brief' && (
        <div>
          <ProjectBrief
            brief={analysis.brief}
            originalMessage={analysis.originalMessage}
            isDemoMode={analysis.isDemoMode}
            items={analysis.items}
            dimensionOverrides={analysis.dimensionOverrides}
            onChange={onUpdateBrief}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* QUESTIONS TAB */}
      {activeTab === 'questions' && (
        <div>
          <ClientQuestions
            questions={analysis.questions}
            projectTitle={analysis.brief.title}
            onChange={onChangeQuestions}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* QUOTE VERIFICATION TAB */}
      {activeTab === 'verification' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40">
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900 dark:text-slate-100">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
              <span>Current Analysis Quote-Lock Report</span>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {analysis.isDemoMode
                ? 'Demo Mode'
                : `Live · ${analysis.analysisMeta?.model ?? 'nvidia/nemotron-3.5-lightning-30b-a3b'}`}
            </span>
          </div>

          {/* Row 1: 4 Equal Mini Metric Tiles */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Checked Claims
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-navy-900 dark:text-slate-100">
                {quoteStats.totalClaims}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:hover:border-blue-500/40">
              <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                Verified Quotes
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-emerald-800 dark:text-emerald-200">
                {quoteStats.verifiedClaims}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-amber-800/70 dark:bg-amber-950/50 dark:hover:border-blue-500/40">
              <div className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                Downgraded
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-amber-800 dark:text-amber-200">
                {quoteStats.downgradedClaims}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/40">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Missing Details
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-700 dark:text-slate-200">
                {quoteStats.missingDimensions}
              </div>
            </div>
          </div>

          {/* Row 2+: 2-Column Bento Grid of Actual Claim Cards */}
          {analysis.items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No claims were extracted for this message.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {analysis.items.map((item) => {
                const dimLabel =
                  DIMENSIONS.find((d) => d.key === item.dimension)?.label ?? item.dimension;
                const hasSpan = item.startIndex !== null && item.endIndex !== null;
                const isActive = activeHighlightId === item.id;
                const badgeClass =
                  item.status === 'Confirmed'
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/70'
                    : item.status === 'Unclear'
                    ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/70'
                    : item.status === 'Unverified'
                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/70'
                    : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700';
                const badgeLabel =
                  item.status === 'Confirmed'
                    ? 'Verified Quote'
                    : item.status === 'Unclear'
                    ? 'Unclear / Optional'
                    : item.status === 'Unverified'
                    ? 'Downgraded · Unverified'
                    : 'Missing';

                const cardClassName = `flex h-full min-w-0 flex-col justify-between rounded-2xl border bg-white p-5 text-left transition-all duration-200 dark:bg-slate-900 ${
                  hasSpan
                    ? 'cursor-pointer hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg dark:hover:border-blue-500/40'
                    : 'cursor-default'
                } ${
                  isActive
                    ? 'border-brand-400 bg-brand-50/40 ring-1 ring-brand-200 dark:border-brand-500/70 dark:bg-brand-500/15 dark:ring-brand-500/40'
                    : 'border-slate-200 dark:border-slate-800'
                }`;

                const cardBody = (
                  <>
                    <div className="w-full min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {dimLabel}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badgeClass}`}>
                          {badgeLabel}
                        </span>
                      </div>

                      <p className="mt-3 break-words text-sm font-medium leading-snug text-navy-900 dark:text-slate-100">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-3 w-full min-w-0">
                      {item.quote ? (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            <span>{hasSpan ? 'Supporting Client Quote' : 'Unmatched Quote'}</span>
                            {hasSpan && (
                              <span className="font-mono text-slate-500 dark:text-slate-400">
                                chars {item.startIndex}–{item.endIndex}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 break-words font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                            &ldquo;{item.quote}&rdquo;
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs italic text-slate-500 dark:text-slate-400">
                          No supporting client quote in the original message.
                        </p>
                      )}

                      {item.uncertaintyReason && (
                        <p className="mt-2 break-words text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {item.uncertaintyReason}
                        </p>
                      )}
                    </div>
                  </>
                );

                return hasSpan ? (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectHighlight(item.id)}
                    className={cardClassName}
                  >
                    {cardBody}
                  </button>
                ) : (
                  <div key={item.id} className={cardClassName}>
                    {cardBody}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      </AnimatedContent>
    </div>
  );
}
