import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function ProductPage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Product
          </span>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-navy-900">
            Clarity before you commit to a quote.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            BriefReady turns messy emails, chat threads, and discovery notes into structured,
            evidence-backed project briefs. Every confirmed detail is tied to the client’s exact
            words—and everything missing stays openly marked for confirmation.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              Open Workspace <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              See How It Works
            </Link>
          </div>
        </div>

        {/* Problem vs Solution */}
        <section className="mt-16 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-navy-900">Without BriefReady</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>• Ambiguous words like “modern” or “simple” turn into rework.</li>
              <li>• Deadlines, roles, and acceptance criteria go unasked.</li>
              <li>• Assumptions sneak into proposals and trigger scope creep.</li>
              <li>• Teams waste hours rewriting notes into client-ready briefs.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-semibold text-navy-900">With BriefReady</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              <li>• Every confirmed item links back to an exact client quote.</li>
              <li>• Vague wording is flagged before estimates are shared.</li>
              <li>• Missing details remain explicitly labelled “To be confirmed”.</li>
              <li>• Prioritised client questions are ready for email or WhatsApp.</li>
            </ul>
          </div>
        </section>

        {/* Status Definitions */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-navy-900">
            Three clear requirement states
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Instead of burying uncertainty inside long paragraphs, BriefReady classifies every
            extracted statement so nothing is mistaken for an agreed requirement.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                Confirmed
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Explicitly supported by a quotation in the client’s original message.
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-800">
                <AlertCircle className="h-4 w-4" />
                Unclear
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Mentioned in the text, but relies on subjective wording or incomplete details.
              </p>
            </div>
            <div className="rounded-xl border border-red-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-red-800">
                <HelpCircle className="h-4 w-4" />
                Missing
              </div>
              <p className="mt-2 text-sm text-slate-600">
                No information found for that project dimension. Marked “To be confirmed”.
              </p>
            </div>
          </div>
        </section>

        {/* Editable Brief Preview */}
        <section className="mt-16 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Sample Output Preview
              </span>
              <h2 className="mt-1 text-xl font-semibold text-navy-900">Bakery Website Brief</h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              Editable Document
            </span>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Confirmed Deliverables
              </div>
              <p className="mt-1 text-sm text-slate-800">Public-facing website for the bakery.</p>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Confirmed Features
              </div>
              <p className="mt-1 text-sm text-slate-800">Display menu; allow visitors to call.</p>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Timeline
              </div>
              <p className="mt-1 text-sm italic text-slate-400">
                To be confirmed (client stated "ASAP" without a date)
              </p>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Completion Criteria
              </div>
              <p className="mt-1 text-sm italic text-slate-400">To be confirmed</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
