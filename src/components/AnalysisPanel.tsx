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
import { QuoteLockDemo } from './QuoteLockDemo';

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
  onNotify: (msg: string) => void;
}

type TabKey = 'overview' | 'requirements' | 'brief' | 'questions' | 'verification';

const PRIORITY_STYLE: Record<QuestionPriority, string> = {
  High: 'bg-red-50 text-red-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low: 'bg-slate-100 text-slate-600',
};

const DIM_STATUS_COLOR: Record<string, string> = {
  Confirmed: 'text-emerald-700',
  Unclear: 'text-amber-700',
  Missing: 'text-red-700',
  Unverified: 'text-slate-600',
};

function getDimensionSummary(dimItems: ExtractedItem[]): { status: string; summary: string } {
  if (dimItems.length === 0) {
    return { status: 'Missing', summary: 'No information recorded yet.' };
  }
  const first = dimItems[0];
  const hasMissing = dimItems.some((i) => i.status === 'Missing');
  const hasUnclear = dimItems.some((i) => i.status === 'Unclear' || i.status === 'Unverified');
  const status = hasMissing ? 'Missing' : hasUnclear ? 'Unclear' : 'Confirmed';
  return { status, summary: first.description };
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
  onNotify,
}: AnalysisPanelProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [expandedDim, setExpandedDim] = useState<DimensionKey | null>(null);
  const [addingDim, setAddingDim] = useState<DimensionKey | null>(null);
  const [newDesc, setNewDesc] = useState('');
  const [newStatus, setNewStatus] = useState<RequirementStatus>('Unclear');

  const readiness = computeScopeReadiness(analysis.items);
  const hasMissing = readiness.unresolvedCount > 0;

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
    { id: 1, label: 'Analyse Request' },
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

  return (
    <div className="space-y-5">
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
                      ? 'font-semibold text-navy-900'
                      : isDone
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                  }
                >
                  {step.id}. {step.label}
                </span>
                {idx < steps.length - 1 && <span className="text-slate-300">·</span>}
              </li>
            );
          })}
        </ol>

        <button
          type="button"
          onClick={handleNextAction}
          className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-navy-800"
        >
          {hasMissing ? 'Clarify Missing Information' : 'Review Final Brief'}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Simple 5-tab navigation */}
      <nav
        aria-label="Workspace sections"
        className="flex gap-1 overflow-x-auto border-b border-slate-200 no-print"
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
                  ? 'border-navy-900 text-navy-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-5 animate-fade-in">
          {analysis.analysisMeta?.injectionNotice && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 no-print">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{analysis.analysisMeta.injectionNotice}</span>
            </div>
          )}

          <ScopeReadiness items={analysis.items} />

          {/* Consolidated "What needs clarification?" */}
          <div className="rounded-lg border border-slate-200 bg-white px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-navy-900">What needs clarification?</h3>
              <button
                type="button"
                onClick={() => setActiveTab('questions')}
                className="text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                View All Questions
              </button>
            </div>

            {analysis.questions.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No open clarification questions right now.
              </p>
            ) : (
              <ol className="mt-3 divide-y divide-slate-100">
                {analysis.questions.slice(0, 4).map((q, i) => (
                  <li key={q.id} className="flex items-start justify-between gap-3 py-2.5">
                    <span className="text-sm text-slate-800">
                      <span className="mr-2 text-slate-400">{i + 1}.</span>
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

          {analysis.vagueTerms.length > 0 && (
            <VagueWordHighlighter
              terms={analysis.vagueTerms}
              activeId={activeHighlightId}
              onSelect={onSelectHighlight}
            />
          )}
        </div>
      )}

      {/* REQUIREMENTS TAB (Accordion) */}
      {activeTab === 'requirements' && (
        <div className="space-y-5 animate-fade-in">
          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {DIMENSIONS.map((dim) => {
              const dimItems = analysis.items.filter((i) => i.dimension === dim.key);
              const { status, summary } = getDimensionSummary(dimItems);
              const isOpen = expandedDim === dim.key;

              return (
                <div key={dim.key}>
                  <button
                    type="button"
                    onClick={() => setExpandedDim(isOpen ? null : dim.key)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-4 px-5 py-3.5 text-left transition hover:bg-slate-50"
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      {isOpen ? (
                        <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      ) : (
                        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-navy-900">{dim.label}</div>
                        <div className="mt-0.5 truncate text-xs text-slate-500">{summary}</div>
                      </div>
                    </div>
                    <span className={`shrink-0 text-xs font-medium ${DIM_STATUS_COLOR[status]}`}>
                      {status}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3">
                      <div className="space-y-1">
                        {dimItems.length === 0 ? (
                          <p className="py-1 text-xs italic text-slate-400">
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
                        <div className="mt-3 space-y-2 rounded-md border border-slate-200 bg-white p-3">
                          <input
                            type="text"
                            value={newDesc}
                            onChange={(e) => setNewDesc(e.target.value)}
                            placeholder={`Add ${dim.label.toLowerCase()} note...`}
                            className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-sm focus:border-brand-500 focus:outline-none"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <select
                              value={newStatus}
                              onChange={(e) => setNewStatus(e.target.value as RequirementStatus)}
                              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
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
                                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddRequirement(dim.key)}
                                className="rounded-md bg-navy-900 px-2.5 py-1 text-xs font-medium text-white"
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
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-navy-900"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add item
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
        <div className="animate-fade-in">
          <ProjectBrief
            brief={analysis.brief}
            originalMessage={analysis.originalMessage}
            onChange={onUpdateBrief}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* QUESTIONS TAB */}
      {activeTab === 'questions' && (
        <div className="animate-fade-in">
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
        <div className="space-y-5 animate-fade-in">
          {analysis.analysisMeta?.quoteLockStats && (
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Current Analysis Quote-Lock Report
                </div>
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700">
                  {analysis.isDemoMode
                    ? 'Demo Mode'
                    : `Live · ${analysis.analysisMeta.model ?? 'nvidia/nemotron-3.5-lightning-30b-a3b'}`}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2.5">
                  <div className="text-[11px] text-slate-500">Checked Claims</div>
                  <div className="mt-0.5 font-mono text-lg font-semibold text-navy-900">
                    {analysis.analysisMeta.quoteLockStats.totalClaims}
                  </div>
                </div>
                <div className="rounded-md border border-emerald-100 bg-emerald-50/60 px-3 py-2.5">
                  <div className="text-[11px] text-emerald-700">Verified Quotes</div>
                  <div className="mt-0.5 font-mono text-lg font-semibold text-emerald-800">
                    {analysis.analysisMeta.quoteLockStats.verifiedClaims}
                  </div>
                </div>
                <div className="rounded-md border border-amber-100 bg-amber-50/60 px-3 py-2.5">
                  <div className="text-[11px] text-amber-700">Downgraded</div>
                  <div className="mt-0.5 font-mono text-lg font-semibold text-amber-800">
                    {analysis.analysisMeta.quoteLockStats.downgradedClaims}
                  </div>
                </div>
                <div className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2.5">
                  <div className="text-[11px] text-slate-500">Missing Dims</div>
                  <div className="mt-0.5 font-mono text-lg font-semibold text-slate-700">
                    {analysis.analysisMeta.quoteLockStats.missingDimensions}
                  </div>
                </div>
              </div>
            </div>
          )}

          <QuoteLockDemo />
        </div>
      )}
    </div>
  );
}
