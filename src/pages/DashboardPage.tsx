import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Layers,
  Lock,
  Plus,
  ScanText,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios';

export function DashboardPage() {
  const savedWorkspace = (() => {
    try {
      const raw = localStorage.getItem('briefready_workspace_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.analysis ? parsed : null;
    } catch {
      return null;
    }
  })();

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-navy-900 animate-hero-reveal dark:text-slate-100 sm:text-4xl">
              Welcome to BriefReady
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 animate-hero-reveal-delay-1 dark:text-slate-300 sm:text-base">
              Turn vague client requests into structured, quote-locked project briefs. Every
              confirmed requirement links back to the client’s exact words.
            </p>
          </div>

          <Link
            to="/workspace"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-subtle transition hover:bg-navy-800 dark:bg-brand-600 dark:hover:bg-brand-500"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Create New Brief
          </Link>
        </section>

        {/* Compact Quote-Lock Process Overview */}
        <section className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: ScanText,
              title: '1. Scan & Flag',
              desc: 'Paste a raw client message and spot vague terms or missing dates instantly.',
            },
            {
              icon: Layers,
              title: '2. Structure Scope',
              desc: 'Organize statements into 6 dimensions: Deliverables, Features, Requirements, Dates, Roles, and Definition of Done.',
            },
            {
              icon: Lock,
              title: '3. Quote-Lock Verify',
              desc: 'Confirm only what the source text supports. Everything else stays “To be confirmed”.',
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <h2 className="mt-3 font-display text-sm font-semibold text-navy-900 dark:text-slate-100">
                  {step.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </section>

        {/* Workspace Preview + Recent / Sample Projects */}
        <section className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Clean Workspace Preview */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <span className="font-display text-sm font-semibold text-navy-900 dark:text-slate-100">
                Workspace Preview
              </span>
              <Link
                to="/workspace"
                className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300"
              >
                Open Workspace <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-navy-900 dark:text-slate-100">
                    Scope Readiness
                  </span>
                  <span className="font-semibold text-navy-900 dark:text-slate-100">33%</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div className="h-full w-1/3 rounded-full bg-navy-900 dark:bg-brand-500" />
                </div>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  2 Confirmed · 4 Need clarification
                </p>
              </div>

              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
                    Deliverables
                  </span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    Confirmed
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-slate-700 dark:text-slate-300">Features</span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    Confirmed
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-slate-700 dark:text-slate-300">Dates</span>
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                    Unclear
                  </span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="text-slate-700 dark:text-slate-300">Roles</span>
                  <span className="text-xs font-medium text-red-700 dark:text-rose-300">
                    Missing
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent / Sample Projects */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <h2 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
              {savedWorkspace ? 'Saved Workspace' : 'Demo Scenarios'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {savedWorkspace
                ? 'Resume your saved draft from local storage.'
                : 'Jump into the workspace with a ready-made client message.'}
            </p>

            {savedWorkspace ? (
              <div className="mt-4 rounded-lg border border-brand-200 bg-brand-50/40 p-4 dark:border-brand-800/70 dark:bg-brand-500/10">
                <div className="text-sm font-semibold text-navy-900 dark:text-slate-100">
                  {savedWorkspace.analysis.brief?.title || 'Saved Project Brief'}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                  {savedWorkspace.analysis.originalMessage}
                </p>
                <Link
                  to="/workspace"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300 dark:hover:text-brand-200"
                >
                  Resume Brief <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            ) : null}

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {SAMPLE_SCENARIOS.map((sample) => (
                <Link
                  key={sample.id}
                  to={`/workspace?scenario=${encodeURIComponent(sample.id)}`}
                  className="flex items-center justify-between py-2.5 text-sm transition hover:text-brand-700 dark:hover:text-brand-300"
                >
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {sample.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {sample.category}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 dark:text-slate-500" strokeWidth={1.75} />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Quick Access */}
        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Compass,
              label: 'Product Overview',
              desc: 'See how BriefReady turns vague messages into clear scope.',
              to: '/product',
            },
            {
              icon: Layers,
              label: 'How It Works',
              desc: 'Explore the 6-step workflow and Quote-Lock architecture.',
              to: '/how-it-works',
            },
            {
              icon: Sparkles,
              label: 'Features',
              desc: 'Review extraction, vague word checks, and exports.',
              to: '/features',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-500/60"
              >
                <div className="flex items-center justify-between">
                  <Icon className="h-5 w-5 text-brand-600 dark:text-brand-400" strokeWidth={1.75} />
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600 dark:text-slate-600 dark:group-hover:text-brand-400" strokeWidth={1.75} />
                </div>
                <h3 className="mt-3 font-display text-sm font-semibold text-navy-900 dark:text-slate-100">
                  {item.label}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.desc}</p>
              </Link>
            );
          })}
        </section>
      </main>

      <Footer />
    </div>
  );
}
