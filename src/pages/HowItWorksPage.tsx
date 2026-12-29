import { Link } from 'react-router-dom';
import { ArrowRight, ScanText, Layers, Lock } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { QuoteLockDemo } from '../components/QuoteLockDemo';

const STEPS = [
  {
    num: '01',
    title: 'Paste the client message',
    desc: 'Drop in a raw email, chat message, or project note exactly as the client wrote it.',
  },
  {
    num: '02',
    title: 'Detect vague terminology',
    desc: 'Spot subjective terms like “modern”, “simple”, “fast”, or “ASAP” that need clarification.',
  },
  {
    num: '03',
    title: 'Extract structured requirements',
    desc: 'Organize findings into six consistent dimensions: Deliverables, Features, Requirements, Dates, Roles, and Definition of Done.',
  },
  {
    num: '04',
    title: 'Verify source quotations',
    desc: 'Every candidate claim is checked against the original text. Unsupported claims are rejected as unverified.',
  },
  {
    num: '05',
    title: 'Review and edit the project brief',
    desc: 'Edit inline, refine wording, and approve every detail before sharing externally.',
  },
  {
    num: '06',
    title: 'Generate clarification questions',
    desc: 'Copy prioritized questions formatted for WhatsApp or formal email to close every gap quickly.',
  },
];

const STAGES = [
  {
    icon: ScanText,
    step: 'Stage 1',
    title: 'Deterministic Pre-scanner',
    desc: 'Scans the raw text for ambiguous wording, urgency markers, and exact character positions.',
  },
  {
    icon: Layers,
    step: 'Stage 2',
    title: 'Schema-bound Extraction',
    desc: 'Maps statements into the six standard BriefReady dimensions so no scope area is overlooked.',
  },
  {
    icon: Lock,
    step: 'Stage 3',
    title: 'Deterministic Quote-Lock',
    desc: 'Confirms a requirement only when its supporting substring exists verbatim in the source message.',
  },
];

export function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-brand-600 animate-hero-reveal dark:text-brand-400">
            How It Works
          </span>
          <h1 className="mt-2 text-balance font-display text-4xl font-extrabold tracking-tight text-navy-900 animate-hero-reveal dark:text-slate-100">
            From raw message to locked scope in six steps.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 animate-hero-reveal-delay-1 dark:text-slate-300">
            BriefReady follows a repeatable, transparent workflow designed so freelancers and teams
            can verify every requirement before quoting.
          </p>
        </div>

        {/* 6 Steps */}
        <section className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">
                {step.num}
              </span>
              <h2 className="mt-2 text-base font-semibold text-navy-900 dark:text-slate-100">
                {step.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {step.desc}
              </p>
            </div>
          ))}
        </section>

        {/* Three-Stage Quote-Lock Architecture */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight text-navy-900 dark:text-slate-100">
            Three-stage Quote-Lock architecture
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            In this frontend demo, all three stages are simulated deterministically right inside
            your browser—no backend or API key required.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {STAGES.map((stage) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.step}
                  className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white dark:bg-brand-600">
                      <Icon className="h-5 w-5 text-brand-400 dark:text-white" strokeWidth={1.75} />
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-400 dark:text-slate-500">
                      {stage.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-navy-900 dark:text-slate-100">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {stage.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive Verification Example */}
        <section className="mt-12">
          <QuoteLockDemo />
        </section>

        <div className="mt-12">
          <Link
            to="/workspace"
            className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-brand-600 dark:hover:bg-brand-500"
          >
            Try It in the Workspace <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
