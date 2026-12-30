import {
  AlertTriangle,
  FileText,
  FlaskConical,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { MAX_MESSAGE_LENGTH, MIN_MESSAGE_LENGTH } from '../../shared/extraction/constants';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';
import { AnalysisApiError } from '../types';

interface InputPanelProps {
  value: string;
  onChange: (val: string) => void;
  onAnalyze: () => void;
  onRunDemo: () => void;
  onClear: () => void;
  onDismissError: () => void;
  isAnalyzing: boolean;
  error: AnalysisApiError | null;
  onSelectSample: (text: string) => void;
}

export function InputPanel({
  value,
  onChange,
  onAnalyze,
  onRunDemo,
  onClear,
  onDismissError,
  isAnalyzing,
  error,
  onSelectSample,
}: InputPanelProps) {
  const trimmedLen = value.trim().length;
  const isOverLimit = trimmedLen > MAX_MESSAGE_LENGTH;
  const isNearLimit = trimmedLen >= MAX_MESSAGE_LENGTH * 0.9 && !isOverLimit;
  const isTooShort = trimmedLen > 0 && trimmedLen < MIN_MESSAGE_LENGTH;
  const canSubmit = trimmedLen >= MIN_MESSAGE_LENGTH && !isOverLimit && !isAnalyzing;

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-in">
      <div className="text-center">
        <h1 className="mt-4 text-balance font-display text-2xl font-extrabold tracking-[-0.025em] text-navy-900 animate-hero-reveal dark:text-slate-100 sm:text-3xl">
          Paste a client request to begin
        </h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-slate-600 animate-hero-reveal-delay-1 dark:text-slate-300">
          BriefReady analyzes the text with structured JSON validation and deterministic Quote-Lock
          verification—flagging vague wording and missing dimensions without inventing scope.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.07)] dark:border-slate-800/90 dark:bg-slate-900 dark:shadow-none sm:p-6">
        <label
          htmlFor="client-request-input"
          className="block text-sm font-semibold tracking-[-0.01em] text-navy-900 dark:text-slate-100"
        >
          Client Project Request
        </label>
        <textarea
          id="client-request-input"
          rows={6}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste your client's project request here..."
          className={`mt-2.5 w-full resize-y rounded-lg border bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:bg-white focus:outline-none focus:ring-2 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800 ${
            isOverLimit
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-700'
              : 'border-slate-200 focus:border-brand-500 focus:ring-brand-500/20 dark:border-slate-700'
          }`}
        />

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              <span
                className={`font-mono font-medium ${
                  isOverLimit
                    ? 'text-rose-700 dark:text-rose-300'
                    : isNearLimit
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {trimmedLen.toLocaleString()}
              </span>
              <span className="font-mono text-slate-400 dark:text-slate-500">
                {' '}
                / {MAX_MESSAGE_LENGTH.toLocaleString()}
              </span>{' '}
              characters
            </span>
            {isTooShort && (
              <span className="text-amber-700 dark:text-amber-300">
                Enter at least {MIN_MESSAGE_LENGTH} characters
              </span>
            )}
            {isOverLimit && (
              <span className="font-medium text-rose-700 dark:text-rose-300">
                Exceeds maximum limit — shorten the message to analyze
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClear}
              disabled={!value || isAnalyzing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              Clear
            </button>
            <button
              type="button"
              onClick={onAnalyze}
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white shadow-subtle transition-all duration-150 hover:bg-navy-800 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-brand-600 dark:hover:bg-brand-500"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
                  Analyzing Request...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-brand-300 dark:text-brand-100" strokeWidth={1.75} />
                  Analyze Request
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50/80 p-4 text-left animate-fade-in dark:border-rose-800/70 dark:bg-rose-950/60"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-300" strokeWidth={1.75} />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                      {error.code === 'PROMPT_INJECTION_BLOCKED'
                        ? 'Input blocked by safety screening'
                        : error.code === 'API_KEY_MISSING' || error.code === 'INVALID_API_KEY'
                        ? 'Live API unavailable'
                        : 'Analysis could not complete'}
                    </span>
                    <span className="rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-rose-800 dark:bg-rose-900/70 dark:text-rose-200">
                      {error.code}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-rose-800 dark:text-rose-200/90">
                    {error.message}
                  </p>
                  {error.details && error.details.length > 0 && (
                    <ul className="list-inside list-disc space-y-0.5 text-[11px] text-rose-700 dark:text-rose-300">
                      {error.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>
                  )}
                  {error.requestId && (
                    <p className="font-mono text-[10px] text-rose-600/90 dark:text-rose-300/80">
                      Request ID: {error.requestId}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {error.retryable && (
                      <button
                        type="button"
                        onClick={onAnalyze}
                        disabled={!canSubmit}
                        className="inline-flex items-center gap-1.5 rounded-md bg-rose-700 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
                        Retry Live Analysis
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onRunDemo}
                      disabled={trimmedLen === 0}
                      className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900/50"
                    >
                      <FlaskConical className="h-4 w-4" strokeWidth={1.75} />
                      Run Demo Analysis
                    </button>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissError}
                aria-label="Dismiss error"
                className="rounded p-1 text-rose-500 transition hover:bg-rose-100 hover:text-rose-800 dark:text-rose-300 dark:hover:bg-rose-900/60"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <FileText className="h-4 w-4" strokeWidth={1.75} />
          Try a sample scenario
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {SAMPLE_SCENARIOS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample.text)}
              className="group rounded-xl border border-slate-200 bg-white p-4 text-left shadow-subtle transition hover:border-brand-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500/60"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-navy-900 group-hover:text-brand-700 dark:text-slate-100 dark:group-hover:text-brand-300">
                  {sample.label}
                </span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {sample.category}
                </span>
              </div>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                "{sample.text}"
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
