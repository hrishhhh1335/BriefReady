import { useState } from 'react';
import { Check, AlertCircle, X, ChevronDown, ChevronRight } from 'lucide-react';

export function QuoteLockDemo() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h3 className="text-base font-semibold text-navy-900 dark:text-slate-100">
          Quote Verification
        </h3>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Every confirmed item must be supported by the client’s own words.
        </p>
      </div>

      <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Original Client Message
        </div>
        <p className="mt-1 text-sm font-medium text-navy-900 dark:text-slate-100">
          "Build a website quickly."
        </p>
      </div>

      <div className="mt-5 divide-y divide-slate-100 rounded-md border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
        <div className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Check className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Verified Information
            </div>
            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Build a website
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <AlertCircle className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Needs Clarification
            </div>
            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Quickly</div>
          </div>
        </div>

        <div className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-700 dark:bg-rose-950/60 dark:text-rose-300">
            <X className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Unsupported Information
            </div>
            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Five pages</div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        Unsupported information cannot be marked as confirmed because the client never mentioned it.
        Keeping it rejected prevents misunderstandings and unpaid extra work.
      </p>

      <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-navy-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          {showDetails ? (
            <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
          )}
          View verification details
        </button>

        {showDetails && (
          <div className="mt-3 space-y-1.5 rounded-md bg-slate-50 p-3 font-mono text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
            <div>Input length: 24 characters (Demo Mode simulation)</div>
            <div>Match "Build a website": chars 0–15 → VERIFIED</div>
            <div>Match "quickly": chars 16–23 → VAGUE_TERM</div>
            <div>Match "Five pages": not found → UNVERIFIED (rejected)</div>
          </div>
        )}
      </div>
    </div>
  );
}
