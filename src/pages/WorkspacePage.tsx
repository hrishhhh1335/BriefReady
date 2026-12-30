import { useEffect, useState } from 'react';
import { Link, NavLink, useSearchParams } from 'react-router-dom';
import {
  FilePlus2,
  RotateCcw,
  Save,
  ShieldCheck,
  FolderOpen,
} from 'lucide-react';
import { useWorkspace } from '../hooks/useWorkspace';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import { InputPanel } from '../components/InputPanel';
import { OriginalMessage } from '../components/OriginalMessage';
import { AnalysisPanel } from '../components/AnalysisPanel';
import { Toast, ToastMessage } from '../components/Toast';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ThemeToggle } from '../components/ThemeToggle';

export function WorkspacePage() {
  const ws = useWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const notify = (text: string, type: ToastMessage['type'] = 'success') => {
    setToast({ id: `${Date.now()}`, text, type });
  };

  useEffect(() => {
    const scenarioId = searchParams.get('scenario');
    if (!scenarioId) return;
    const found = SAMPLE_SCENARIOS.find((s) => s.id === scenarioId);
    if (found) {
      ws.startNewAnalysis();
      ws.setInputText(found.text);
      setActiveHighlightId(null);
      setToast({
        id: `${Date.now()}`,
        text: `${found.label} loaded. Click Analyze Request to extract scope.`,
        type: 'info',
      });
    }
    setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSave = () => {
    ws.saveWorkspace();
    notify('Workspace saved to local storage.');
  };

  const handleRestore = () => {
    const ok = ws.restoreWorkspace();
    notify(ok ? 'Saved workspace restored.' : 'No saved workspace found.', ok ? 'info' : 'error');
  };

  const handleResetConfirm = () => {
    ws.resetWorkspace();
    setActiveHighlightId(null);
    setConfirmResetOpen(false);
    notify('Workspace reset.', 'info');
  };

  const handleAnalyze = async () => {
    if (!ws.inputText.trim()) {
      notify('Please paste a client request first.', 'error');
      return;
    }
    setActiveHighlightId(null);
    const result = await ws.analyze();
    if (result) {
      const stats = result.analysisMeta?.quoteLockStats;
      if (stats && stats.downgradedClaims > 0) {
        notify(
          `Analysis complete — ${stats.verifiedClaims} verified, ${stats.downgradedClaims} downgraded by Quote-Lock.`,
          'info'
        );
      } else {
        notify('Live analysis complete and Quote-Lock verified.');
      }
    }
  };

  const handleRunDemo = () => {
    setActiveHighlightId(null);
    const result = ws.runDemoFallback();
    if (result) {
      notify('Demo analysis loaded (deterministic client-side mode).', 'info');
    }
  };

  const isDemoActive = Boolean(ws.analysis?.isDemoMode);

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100">
      {/* Top Workspace Nav */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/95 no-print">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="flex shrink-0 items-center gap-2 font-semibold text-navy-900 dark:text-slate-100"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-white dark:bg-brand-600">
                <ShieldCheck className="h-4 w-4 text-brand-400 dark:text-white" strokeWidth={1.75} />
              </span>
              <span className="hidden font-display font-bold tracking-tight sm:inline">
                BriefReady
              </span>
            </Link>
            <span className="h-5 w-px shrink-0 bg-slate-200 dark:bg-slate-700" />
            <span className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">Workspace</span>
            {ws.analysis ? (
              isDemoActive ? (
                <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300 sm:inline-flex">
                  Demo Mode
                </span>
              ) : (
                <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300 sm:inline-flex">
                  Live AI · Quote-Locked
                </span>
              )
            ) : (
              <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300 sm:inline-flex">
                Live AI Ready
              </span>
            )}
          </div>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Workspace site navigation">
            {[
              { label: 'Dashboard', to: '/dashboard' },
              { label: 'Product', to: '/product' },
              { label: 'How it works', to: '/how-it-works' },
              { label: 'Features', to: '/features' },
              { label: 'About', to: '/about' },
              { label: 'Workspace', to: '/workspace' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            {ws.hasSavedWorkspace && (
              <button
                type="button"
                onClick={handleRestore}
                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 md:inline-flex"
              >
                <FolderOpen className="h-4 w-4" strokeWidth={1.75} />
                Restore
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={!ws.analysis}
              aria-label="Save"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:px-3"
            >
              <Save className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              aria-label="Reset"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:px-3"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={() => {
                ws.startNewAnalysis();
                setActiveHighlightId(null);
              }}
              aria-label="New Analysis"
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-2.5 py-1.5 text-xs font-medium text-white transition-all duration-150 hover:bg-navy-800 active:scale-[0.97] dark:bg-brand-600 dark:hover:bg-brand-500 sm:px-3"
            >
              <FilePlus2 className="h-4 w-4" strokeWidth={1.75} />
              <span className="sm:hidden">New</span>
              <span className="hidden sm:inline">New Analysis</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        {!ws.analysis ? (
          <InputPanel
            value={ws.inputText}
            onChange={ws.setInputText}
            onAnalyze={handleAnalyze}
            onRunDemo={handleRunDemo}
            onClear={() => {
              ws.setInputText('');
              ws.clearError();
            }}
            onDismissError={ws.clearError}
            isAnalyzing={ws.isAnalyzing}
            error={ws.analysisError}
            onSelectSample={(text) => {
              ws.setInputText(text);
              notify('Sample scenario loaded. Click Analyze Request to run live extraction.', 'info');
            }}
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-12 animate-fade-in">
            <div className="min-w-0 lg:col-span-4 no-print">
              <OriginalMessage
                message={ws.analysis.originalMessage}
                items={ws.analysis.items}
                vagueTerms={ws.analysis.vagueTerms}
                activeHighlightId={activeHighlightId}
                onSelectHighlight={(id) =>
                  setActiveHighlightId((prev) => (prev === id ? null : id))
                }
              />
            </div>
            <div className="min-w-0 lg:col-span-8">
              <AnalysisPanel
                analysis={ws.analysis}
                activeHighlightId={activeHighlightId}
                onSelectHighlight={(id) =>
                  setActiveHighlightId((prev) => (prev === id ? null : id))
                }
                onUpdateItem={(item) => {
                  ws.updateItem(item);
                  notify('Requirement updated.');
                }}
                onAddItem={ws.addItem}
                onDeleteItem={(id) => {
                  ws.deleteItem(id);
                  notify('Requirement removed.', 'info');
                }}
                onUpdateBrief={ws.updateBrief}
                onChangeChecklist={ws.setChecklist}
                onChangeQuestions={ws.setQuestions}
                onToggleDimensionConfirmed={ws.toggleDimensionConfirmed}
                onNotify={(msg, type) => notify(msg, type)}
              />
            </div>
          </div>
        )}
      </main>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset workspace?"
        description="This will clear the current client request, analysis results, and saved local storage data."
        confirmLabel="Reset Workspace"
        onConfirm={handleResetConfirm}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
