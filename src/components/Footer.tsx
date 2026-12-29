import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/95">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <Link to="/" className="flex items-center gap-2 font-semibold text-navy-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-navy-900 text-white">
                <ShieldCheck className="h-4 w-4 text-brand-400" />
              </span>
              <span>BriefReady</span>
            </Link>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Quote-locked project briefs for agencies, freelancers, and product teams.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <Link to="/product" className="hover:text-navy-900">
              Product
            </Link>
            <Link to="/how-it-works" className="hover:text-navy-900">
              How it works
            </Link>
            <Link to="/features" className="hover:text-navy-900">
              Features
            </Link>
            <Link to="/about" className="hover:text-navy-900">
              About
            </Link>
            <Link to="/workspace" className="font-medium text-brand-600 hover:text-brand-700">
              Launch Workspace
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} BriefReady. Frontend demonstration build.</p>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800">
            Demo Mode — Deterministic client-side simulation
          </p>
        </div>
      </div>
    </footer>
  );
}
