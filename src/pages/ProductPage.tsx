import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export function ProductPage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-brand-600 animate-hero-reveal dark:text-brand-400">
            Product
          </span>
          <h1 className="mt-2 text-balance font-display text-4xl font-extrabold tracking-tight text-navy-900 animate-hero-reveal dark:text-slate-100">
            Clarity before you commit to a quote.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 animate-hero-reveal-delay-1 dark:text-slate-300">
            BriefReady turns messy emails, chat threads, and discovery notes into structured,
            evidence-backed project briefs. Every confirmed detail is tied to the client’s exact
            words—and everything missing stays openly marked for confirmation.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 animate-hero-reveal-delay-2">
            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-brand-600 dark:hover:bg-brand-500"
            >
              Open Workspace <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              See How It Works
            </Link>
          </div>
        </div>

        {/* Problem vs Solution */}
        <section className="mt-16 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
              Without BriefReady
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>• Ambiguous words like “modern” or “simple” turn into rework.</li>
              <li>• Deadlines, roles, and acceptance criteria go unasked.</li>
              <li>• Assumptions sneak into proposals and trigger scope creep.</li>
              <li>• Teams waste hours rewriting notes into client-ready briefs.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
              With BriefReady
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              <li>• Every confirmed item links back to an exact client quote.</li>
              <li>• Vague wording is flagged before estimates are shared.</li>
              <li>• Missing details remain explicitly labeled “To be confirmed”.</li>
              <li>• Prioritized client questions are ready for email or WhatsApp.</li>
            </ul>
          </div>
        </section>

        {/* Status Definitions */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-slate-100">
            Three clear requirement states
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Instead of burying uncertainty inside long paragraphs, BriefReady classifies every
            extracted statement so nothing is mistaken for an agreed requirement.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-white p-5 dark:border-emerald-800/70 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
                Confirmed
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Explicitly supported by a quotation in the client’s original message.
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-5 dark:border-amber-800/70 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
                <AlertCircle className="h-5 w-5" strokeWidth={1.75} />
                Unclear
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Mentioned in the text, but relies on subjective wording or incomplete details.
              </p>
            </div>
            <div className="rounded-xl border border-red-200 bg-white p-5 dark:border-rose-800/70 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-semibold text-red-800 dark:text-rose-300">
                <HelpCircle className="h-5 w-5" strokeWidth={1.75} />
                Missing
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                No information found for that project dimension. Marked “To be confirmed”.
              </p>
            </div>
          </div>
        </section>

        {/* Editable Brief Preview */}
        <section className="mt-16 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Sample Output Preview
              </span>
              <h2 className="mt-1 text-xl font-semibold text-navy-900 dark:text-slate-100">
                Bakery Website Brief
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Editable Document
            </span>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Confirmed Deliverables
              </div>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                Public-facing website for the bakery.
              </p>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Confirmed Features
              </div>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                Display menu; allow visitors to call.
              </p>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Timeline
              </div>
              <p className="mt-1 text-sm italic text-slate-400 dark:text-slate-500">
                To be confirmed (client stated "ASAP" without a date)
              </p>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Completion Criteria
              </div>
              <p className="mt-1 text-sm italic text-slate-400 dark:text-slate-500">
                To be confirmed
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
