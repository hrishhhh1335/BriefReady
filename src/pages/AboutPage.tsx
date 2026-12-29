import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Lock,
  ScanText,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

const TRUTHFULNESS_RULES = [
  {
    number: '01',
    title: 'Extract only what is mentioned',
    desc: 'If the client did not ask for a blog, admin dashboard, or launch date, BriefReady will not add it.',
  },
  {
    number: '02',
    title: 'Back every claim with an exact quote',
    desc: 'Every Confirmed or Unclear item must point to a verbatim substring from the client’s original message.',
  },
  {
    number: '03',
    title: 'Flag vague words immediately',
    desc: 'Subjective cues like "modern", "simple", or "ASAP" are highlighted so you can turn them into measurable specs.',
  },
  {
    number: '04',
    title: 'Label everything else "To be confirmed"',
    desc: 'Missing dimensions stay openly marked instead of getting filled with confident-sounding guesswork.',
  },
];

const SAFETY_LAYERS = [
  {
    layer: 'LAYER 01',
    location: 'Browser',
    icon: ScanText,
    title: 'Local Scan & Preparation',
    desc: 'Deterministic vague-word scanner and optional PII redaction run in your browser before anything leaves the device.',
    accent: 'bg-brand-50 text-brand-700',
  },
  {
    layer: 'LAYER 02',
    location: 'Stateless API',
    icon: Cpu,
    title: 'Sandboxed AI Extraction',
    desc: 'NVIDIA Nemotron 3.5 Lightning extracts structured scope inside XML prompt-injection framing, checked by strict Zod schema validation.',
    accent: 'bg-navy-50 text-navy-900',
  },
  {
    layer: 'LAYER 03',
    location: 'Quote-Lock Verifier',
    icon: Lock,
    title: 'Word-for-Word Proof Check',
    desc: 'Deterministic code verifies every quote verbatim against the original message before allowing it into Confirmed—unmatched claims are downgraded.',
    accent: 'bg-emerald-50 text-emerald-700',
  },
];

const AUDIENCES = [
  {
    icon: Briefcase,
    title: 'Freelancers',
    desc: 'Spot missing scope, unclear deadlines, and risky assumptions before sending an estimate.',
  },
  {
    icon: Building2,
    title: 'Small Agencies (2–10 people)',
    desc: 'Standardize client intake briefs so sales, design, and engineering start from the same evidence.',
  },
  {
    icon: GraduationCap,
    title: 'Students & New Professionals',
    desc: 'Learn how to break messy prompts into clear deliverables, timelines, and sign-off criteria.',
  },
  {
    icon: Users,
    title: 'Non-Technical Clients',
    desc: 'See follow-up questions in plain English so expectations are aligned without technical jargon.',
  },
];

const PRIVACY_POINTS = [
  {
    title: 'Zero server storage',
    desc: 'Client messages are processed statelessly—BriefReady does not save your requests or briefs in a server database.',
  },
  {
    title: 'No login required',
    desc: 'Open the workspace and analyze a client request right away without creating an account or sharing personal details.',
  },
  {
    title: 'Browser-only local storage',
    desc: 'Saved drafts live strictly in your browser’s localStorage, and you can wipe everything anytime using the Reset / Clear All Data button.',
  },
  {
    title: 'Server-side API keys',
    desc: 'Credentials stay strictly on the server (Express proxy / Cloudflare Worker secret) and are never sent to the browser.',
  },
  {
    title: 'Human-led editing control',
    desc: 'Every extracted requirement, status, question, and brief field stays fully editable—nothing is locked away from your judgment.',
  },
];

export function AboutPage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        {/* 1. Hero / Mission */}
        <section className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-brand-700">
            About BriefReady
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Stop guessing what a client actually asked for.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            BriefReady turns vague client messages—like{' '}
            <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[13px] text-navy-900">
              &ldquo;build me a modern bakery website ASAP&rdquo;
            </span>
            —into editable, quote-locked project briefs without inventing details. Every confirmed
            item traces directly back to the client’s own words.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-subtle transition hover:bg-navy-800"
            >
              Try the Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Explore How It Works
            </Link>
          </div>
        </section>

        {/* 2. Why BriefReady Exists */}
        <section className="mt-16">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-medium uppercase tracking-wider text-brand-600">
              Why BriefReady Exists
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900">
              Evidence-backed scoping beats confident guesswork.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              When you paste a short message into a generic AI chatbot, it often tries to be helpful
              by filling in the blanks—inventing page counts, deadlines, and budgets as if the
              client agreed to them. BriefReady follows four strict truthfulness rules instead.
            </p>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-12">
            {/* Contrast card: Generic Chatbot */}
            <div className="rounded-xl border border-rose-200 bg-white p-6 lg:col-span-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
                <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                Generic AI Chatbots
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Fluent, polished summaries that quietly blend assumptions with facts.
              </p>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-700">
                <li className="rounded-lg border border-rose-100 bg-rose-50/60 px-3 py-2">
                  Guesses page counts like &ldquo;5 responsive pages&rdquo; that were never requested.
                </li>
                <li className="rounded-lg border border-rose-100 bg-rose-50/60 px-3 py-2">
                  Turns &ldquo;ASAP&rdquo; into invented delivery windows or launch milestones.
                </li>
                <li className="rounded-lg border border-rose-100 bg-rose-50/60 px-3 py-2">
                  Invents budgets, tech stacks, or integrations without flagging them as open questions.
                </li>
              </ul>
            </div>

            {/* BriefReady 4 Truthfulness Rules */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                BriefReady’s Four Truthfulness Rules
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {TRUTHFULNESS_RULES.map((rule) => (
                  <div
                    key={rule.number}
                    className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <span className="font-mono text-[11px] font-medium text-brand-700">
                      RULE {rule.number}
                    </span>
                    <h3 className="mt-1 text-sm font-semibold text-navy-900">{rule.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{rule.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. How the 3-Layer Safety Net Works */}
        <section className="mt-16">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-medium uppercase tracking-wider text-brand-600">
              Architecture
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900">
              How the 3-layer safety net works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              AI helps extract structure, but deterministic code stays in charge of verification so
              nothing slips into <span className="font-mono text-xs font-medium text-emerald-700">Confirmed</span> without proof.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {SAFETY_LAYERS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.layer}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-subtle"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${item.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                      {item.layer}
                    </span>
                  </div>
                  <div className="mt-4 font-mono text-[11px] font-medium text-brand-700">
                    {item.location}
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-navy-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Who It Helps */}
        <section className="mt-16">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-medium uppercase tracking-wider text-brand-600">
              Who It Helps
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900">
              Built for anyone who turns rough requests into real work
            </h2>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map((audience) => {
              const Icon = audience.icon;
              return (
                <div
                  key={audience.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-subtle"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-navy-900">{audience.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{audience.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Privacy & Security Promise */}
        <section className="mt-16 rounded-xl border border-slate-200 bg-white p-6 shadow-subtle sm:p-8">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <span className="font-mono text-xs font-medium uppercase tracking-wider text-emerald-700">
                Privacy &amp; Security Promise
              </span>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">
                Lightweight by design. Controlled by you.
              </h2>
            </div>
          </div>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {PRIVACY_POINTS.map((point) => (
              <li key={point.title} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <div className="text-sm font-semibold text-navy-900">{point.title}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{point.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 6. What BriefReady Is Not */}
        <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h2 className="text-sm font-semibold text-amber-950">What BriefReady is not</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-amber-900/90">
                BriefReady does not generate legal contracts, binding pricing quotes, or automatic
                project approvals. It organizes what a client said and highlights what is still
                missing—so humans always review, negotiate, and make the final call.
              </p>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mt-12 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-navy-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-lg font-semibold">Ready to test it on a real client message?</h2>
            <p className="mt-1 text-sm text-navy-200">
              Paste a rough request into the workspace and inspect every quote yourself.
            </p>
          </div>
          <Link
            to="/workspace"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-slate-100"
          >
            Try the Workspace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
