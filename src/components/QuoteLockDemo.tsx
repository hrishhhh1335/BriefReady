import { useState } from 'react';
import { Check, AlertCircle, X, ChevronDown, ChevronRight } from 'lucide-react';

export function QuoteLockDemo() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <div>
        <h3 className="text-base font-semibold text-navy-900">Quote Verification</h3>
        <p className="mt-1 text-sm text-slate-600">
          Every confirmed item must be supported by the client’s own words.
        </p>
      </div>

      <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 px-4 py-3">
        <div className="text-xs font-medium text-slate-500">Original Client Message</div>
        <p className="mt-1 text-sm font-medium text-navy-900">"Build a website quickly."</p>
      </div>

      <div className="mt-5 divide-y divide-slate-100 rounded-md border border-slate-200">
        <div className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <Check className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-xs font-medium text-slate-500">Verified Information</div>
            <div className="text-sm font-medium text-slate-900">Build a website</div>
          </div>
        </div>

        <div className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700">
            <AlertCircle className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-xs font-medium text-slate-500">Needs Clarification</div>
            <div className="text-sm font-medium text-slate-900">Quickly</div>
          </div>
        </div>

        <div className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-700">
            <X className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-xs font-medium text-slate-500">Unsupported Information</div>
            <div className="text-sm font-medium text-slate-900">Five pages</div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        Unsupported information cannot be marked as confirmed because the client never mentioned it.
        Keeping it rejected prevents misunderstandings and unpaid extra work.
      </p>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-navy-900"
        >
          {showDetails ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
          View verification details
        </button>

        {showDetails && (
          <div className="mt-3 rounded-md bg-slate-50 p-3 font-mono text-xs text-slate-600 space-y-1.5">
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
