import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FilePlus2,
  RotateCcw,
  Save,
  ShieldCheck,
  FolderOpen,
} from 'lucide-react';
import { useWorkspace } from '../hooks/useWorkspace';
import { InputPanel } from '../components/InputPanel';
import { OriginalMessage } from '../components/OriginalMessage';
import { AnalysisPanel } from '../components/AnalysisPanel';
import { Toast, ToastMessage } from '../components/Toast';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function WorkspacePage() {
  const ws = useWorkspace();
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const notify = (text: string, type: ToastMessage['type'] = 'success') => {
    setToast({ id: `${Date.now()}`, text, type });
  };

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
    <div className="min-h-screen bg-transparent text-slate-900">
      {/* Top Workspace Nav */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md no-print">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 font-semibold text-navy-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-white">
                <ShieldCheck className="h-4.5 w-4.5 text-brand-400" />
              </span>
              <span className="hidden sm:inline">BriefReady</span>
            </Link>
            <span className="h-5 w-px bg-slate-200" />
            <span className="text-sm font-medium text-slate-700">Workspace</span>
            {ws.analysis ? (
              isDemoActive ? (
                <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 sm:inline-flex">
                  Demo Mode
                </span>
              ) : (
                <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 sm:inline-flex">
                  Live AI · Quote-Locked
                </span>
              )
            ) : (
              <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 sm:inline-flex">
                Live AI Ready
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {ws.hasSavedWorkspace && (
              <button
                type="button"
                onClick={handleRestore}
                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 md:inline-flex"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                Restore
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={!ws.analysis}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={() => {
                ws.startNewAnalysis();
                setActiveHighlightId(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              New Analysis
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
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
              notify('Sample scenario loaded. Click Analyse Request to run live extraction.', 'info');
            }}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12 animate-fade-in">
            <div className="lg:col-span-5 no-print">
              <OriginalMessage
                message={ws.analysis.originalMessage}
                items={ws.analysis.items}
                vagueTerms={ws.analysis.vagueTerms}
                activeHighlightId={activeHighlightId}
                onSelectHighlight={setActiveHighlightId}
              />
            </div>
            <div className="lg:col-span-7">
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
                onNotify={(msg) => notify(msg)}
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
