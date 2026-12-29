import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  Layers,
  Lock,
  MessageSquareWarning,
  ShieldAlert,
  ClipboardCheck,
  Sparkles,
  FileText,
  AlertTriangle,
  ScanText,
  BadgeCheck,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { QuoteLockDemo } from '../components/QuoteLockDemo';

export function LandingPage() {
  const problems = [
    { title: 'Scope creep', desc: 'Unstated expectations quietly turn into extra pages, screens, or integrations.' },
    { title: 'Unpaid rework', desc: 'Teams rebuild deliverables because “modern” or “simple” meant different things.' },
    { title: 'Miscommunication', desc: 'Key details stay buried in emails, chats, or voice notes.' },
    { title: 'Unclear deliverables', desc: 'No shared checklist defines what is actually handed over at launch.' },
    { title: 'Missed requirements', desc: 'Critical roles, deadlines, and acceptance criteria go unasked until late.' },
  ];

  const stages = [
    {
      step: '01',
      icon: ScanText,
      title: 'Deterministic Pre-scanner',
      desc: 'Scans the raw client message for ambiguous terms, missing markers, and exact text spans before any structured extraction.',
    },
    {
      step: '02',
      icon: Layers,
      title: 'Schema-bound Extraction',
      desc: 'Maps statements into six consistent project dimensions: Deliverables, Features, Requirements, Dates, Roles, and Definition of Done.',
    },
    {
      step: '03',
      icon: Lock,
      title: 'Deterministic Quote-Lock',
      desc: 'Verifies every candidate requirement against an exact substring in the source message. Unsupported claims are rejected as unverified.',
    },
  ];

  const features = [
    {
      icon: BadgeCheck,
      title: 'Quote-locked evidence',
      desc: 'Every confirmed item links directly back to the exact phrase the client wrote.',
    },
    {
      icon: MessageSquareWarning,
      title: 'Vague words checker',
      desc: 'Flags subjective words like “modern”, “ASAP”, “simple”, and “fast” with clarifying prompts.',
    },
    {
      icon: ClipboardCheck,
      title: 'Scope readiness score',
      desc: 'Scores clarity across 6 core dimensions so you know when a project is ready to quote.',
    },
    {
      icon: FileText,
      title: 'Editable project brief',
      desc: 'Produces a structured brief where anything unsupported stays labelled “To be confirmed”.',
    },
    {
      icon: FileSearch,
      title: 'Prioritized client questions',
      desc: 'Generates high, medium, and low-priority questions ready for WhatsApp or formal email.',
    },
    {
      icon: ShieldAlert,
      title: 'Zero invented requirements',
      desc: 'Built to resist assumptions—human reviewers approve every requirement before sending.',
    },
  ];

  const steps = [
    { num: '1', title: 'Paste the client request', desc: 'Drop in a raw email, chat message, or project note.' },
    { num: '2', title: 'Run deterministic scan', desc: 'Extract structured items and flag vague or missing details.' },
    { num: '3', title: 'Verify source quotes', desc: 'Click any requirement to highlight its exact supporting quotation.' },
    { num: '4', title: 'Share & lock scope', desc: 'Copy client questions, edit the brief, and export to Markdown or print.' },
  ];

  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-transparent subtle-grid">
          <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-subtle">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                Frontend Demo Mode — Deterministic Preview
              </div>
              <h1 className="mt-6 text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                Turn vague client requests into clear project briefs.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Stop guessing what your clients mean. Extract confirmed requirements, identify missing
                information and create project-ready briefs with evidence-backed clarity.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/workspace"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-3 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800 sm:w-auto"
                >
                  Start Building Your Brief
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-subtle transition hover:border-slate-300 hover:bg-slate-50 sm:w-auto"
                >
                  Explore How It Works
                </Link>
              </div>
            </div>

            {/* Product Preview */}
            <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-slate-200 bg-white p-2 shadow-elevated">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70">
                <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5 rounded-t-xl">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span className="ml-2 font-mono text-xs text-slate-500">briefready.app/workspace</span>
                  </div>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                    DEMO MODE
                  </span>
                </div>

                <div className="grid gap-4 p-4 md:grid-cols-12">
                  <div className="rounded-lg border border-slate-200 bg-white p-4 md:col-span-5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Original Client Message
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-800">
                      Build a{' '}
                      <mark className="rounded bg-amber-100 px-1 text-amber-900 ring-1 ring-amber-300">
                        modern
                      </mark>{' '}
                      <mark className="rounded bg-emerald-100 px-1 text-emerald-900 ring-1 ring-emerald-300">
                        website for my bakery
                      </mark>{' '}
                      <mark className="rounded bg-amber-100 px-1 text-amber-900 ring-1 ring-amber-300">
                        ASAP
                      </mark>
                      . Must{' '}
                      <mark className="rounded bg-emerald-100 px-1 text-emerald-900 ring-1 ring-emerald-300">
                        show our menu
                      </mark>{' '}
                      and{' '}
                      <mark className="rounded bg-emerald-100 px-1 text-emerald-900 ring-1 ring-emerald-300">
                        let people call us
                      </mark>
                      .
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700 ring-1 ring-emerald-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Confirmed quote
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-amber-800 ring-1 ring-amber-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        Needs clarification
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 md:col-span-7">
                    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
                      <div>
                        <div className="text-xs font-medium text-slate-500">Scope Readiness</div>
                        <div className="mt-0.5 text-2xl font-bold text-navy-900">33%</div>
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <div className="text-right">
                          <div className="font-semibold text-emerald-700">2 / 6 Confirmed</div>
                          <div className="text-slate-500">4 Unresolved</div>
                        </div>
                        <div className="h-2.5 w-28 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full w-1/3 rounded-full bg-brand-600" />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-emerald-900">Deliverables</span>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        </div>
                        <p className="mt-1 text-xs text-emerald-800">Website for the bakery.</p>
                      </div>
                      <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-amber-900">Dates</span>
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                        </div>
                        <p className="mt-1 text-xs text-amber-800">“ASAP” is not a fixed deadline.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              The Problem
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
              Vague client messages create expensive surprises.
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Most project delays start before a single line of code is written—inside short,
              ambiguous requests that leave too much open to interpretation.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {problems.map((p) => (
              <div
                key={p.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-subtle"
              >
                <h3 className="text-sm font-semibold text-navy-900">{p.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Solution Section */}
        <section id="solution" className="border-y border-slate-200/80 bg-transparent py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                  The Solution
                </span>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
                  The Quote-Lock approach to project clarity.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  BriefReady treats the client’s original message as the single source of truth.
                  If a requirement is not explicitly backed by a quotation from the text, it cannot
                  be marked confirmed.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  {[
                    'Preserves the original client message verbatim',
                    'Marks missing details explicitly as “To be confirmed”',
                    'Flags subjective terms before quoting',
                    'Keeps humans in full control of final approval',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-7">
                <QuoteLockDemo />
              </div>
            </div>
          </div>
        </section>

        {/* Architecture Section */}
        <section id="architecture" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Architecture
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
              Three-stage verification pipeline
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Designed so deterministic checks and future AI extraction work together safely.
              This frontend demo simulates all three stages locally in your browser.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {stages.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-card transition hover:border-slate-300"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                      <Icon className="h-5 w-5 text-brand-400" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-400">{s.step}</span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-navy-900">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="border-y border-slate-200/80 bg-transparent py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                Features
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
                Built for structured, client-ready scoping
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-6 transition hover:bg-white hover:shadow-card"
                  >
                    <Icon className="h-5 w-5 text-brand-600" />
                    <h3 className="mt-4 text-base font-semibold text-navy-900">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Workflow
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
              From messy message to locked brief in four steps
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.num} className="rounded-xl border border-slate-200 bg-white p-5 shadow-subtle">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                  {s.num}
                </span>
                <h3 className="mt-4 text-sm font-semibold text-navy-900">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Sample CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-navy-900 px-6 py-12 text-center text-white shadow-elevated sm:px-12 sm:py-16">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-brand-200">
              <Sparkles className="h-3.5 w-3.5" />
              No account or API key required
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
              Try BriefReady with a real client message today.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-navy-100 sm:text-base">
              Load one of three sample scenarios or paste your own request into the interactive
              workspace. Runs entirely in your browser in Demo Mode.
            </p>
            <div className="mt-8 flex justify-center">
              <Link
                to="/workspace"
                className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Start Building Your Brief
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
