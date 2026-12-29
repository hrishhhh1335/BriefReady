import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  FileSearch,
  FileText,
  Layers,
  Lock,
  MessageSquareWarning,
  Shield,
  WifiOff,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

const FEATURES = [
  {
    icon: Layers,
    title: 'Requirement extraction',
    desc: 'Organizes client requests into six structured dimensions so Deliverables, Dates, Roles, and completion criteria are never missed.',
  },
  {
    icon: MessageSquareWarning,
    title: 'Vague word detection',
    desc: 'Highlights subjective words such as “modern”, “simple”, “easy”, “ASAP”, and “fast” and explains why they need clarification.',
  },
  {
    icon: BadgeCheck,
    title: 'Quote-Lock verification',
    desc: 'Links every confirmed requirement directly to an exact substring inside the original client message and rejects unsupported claims.',
  },
  {
    icon: ClipboardCheck,
    title: 'Scope readiness',
    desc: 'Calculates a transparent readiness percentage across the six core project dimensions before you send a quote.',
  },
  {
    icon: FileText,
    title: 'Editable project brief',
    desc: 'Generates a clean, document-style brief where unconfirmed details stay labelled “To be confirmed”. Export to Markdown or print.',
  },
  {
    icon: Lock,
    title: 'Deliverables checklist',
    desc: 'Interactive checklist to track, edit, add, and remove expected project outputs right alongside the brief.',
  },
  {
    icon: FileSearch,
    title: 'Prioritized client questions',
    desc: 'Groups open questions by High, Medium, and Low priority with one-click copy for WhatsApp and formal email.',
  },
  {
    icon: Shield,
    title: 'Privacy and PII protection',
    desc: 'Designed to keep client messages local in Demo Mode and ready for strict PII redaction in future backend deployments.',
  },
  {
    icon: WifiOff,
    title: 'Offline deterministic fallback',
    desc: 'Runs cleanly in the browser using deterministic local logic—no external API keys or live AI service required to demonstrate.',
  },
];

export function FeaturesPage() {
  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-brand-600 animate-hero-reveal dark:text-brand-400">
            Features
          </span>
          <h1 className="mt-2 text-balance font-display text-4xl font-extrabold tracking-tight text-navy-900 animate-hero-reveal dark:text-slate-100">
            Everything needed to turn vague requests into clear scope.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 animate-hero-reveal-delay-1 dark:text-slate-300">
            Each capability in BriefReady is built around one principle: never guess what a client
            meant when you can verify it.
          </p>
        </div>

        <section className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl border border-slate-200 bg-white p-6 transition hover:border-slate-300 hover:shadow-card dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <h2 className="mt-4 font-display text-base font-semibold text-navy-900 dark:text-slate-100">
                  {f.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </section>

        <div className="mt-14 rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-semibold text-navy-900 dark:text-slate-100">
            Ready to explore these features?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-300">
            Launch the interactive workspace to test sample scenarios or paste your own client
            request.
          </p>
          <div className="mt-5">
            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-brand-600 dark:hover:bg-brand-500"
            >
              Launch Workspace <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
