import { DIMENSION_KEYS, NVIDIA_MODEL, SharedDimensionKey } from './constants';
import { InjectionRiskLevel } from './injectionGuard';
import { RawExtraction } from './schema';

export type VerifiedStatus = 'Confirmed' | 'Unclear' | 'Missing' | 'Unverified';

export interface VerifiedExtractedItem {
  id: string;
  dimension: SharedDimensionKey;
  description: string;
  status: VerifiedStatus;
  quote: string;
  startIndex: number | null;
  endIndex: number | null;
  uncertaintyReason?: string;
}

export interface VerifiedVagueTerm {
  id: string;
  term: string;
  startIndex: number;
  endIndex: number;
  reason: string;
  suggestedQuestion: string;
}

export interface VerifiedClientQuestion {
  id: string;
  priority: 'High' | 'Medium' | 'Low';
  question: string;
  reason: string;
  dimension: SharedDimensionKey;
}

export interface VerifiedDeliverableItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface QuoteLockStats {
  totalClaims: number;
  verifiedClaims: number;
  downgradedClaims: number;
  missingDimensions: number;
}

export interface VerifiedAnalysisMeta {
  mode: 'live' | 'demo';
  model?: string;
  requestId?: string;
  quoteLockStats: QuoteLockStats;
  injectionRisk?: InjectionRiskLevel;
  injectionNotice?: string;
}

export interface VerifiedAnalysisResult {
  originalMessage: string;
  analyzedAt: string;
  items: VerifiedExtractedItem[];
  vagueTerms: VerifiedVagueTerm[];
  questions: VerifiedClientQuestion[];
  deliverablesChecklist: VerifiedDeliverableItem[];
  brief: RawExtraction['brief'];
  isDemoMode: false;
  analysisMeta: VerifiedAnalysisMeta;
}

const DEFAULT_MISSING_COPY: Record<SharedDimensionKey, { description: string; reason: string }> = {
  deliverables: {
    description: 'No explicit deliverable type confirmed.',
    reason: 'Specify the exact output expected (website, app, dashboard, report, etc.).',
  },
  features: {
    description: 'No specific functional features clearly defined.',
    reason: 'List the core actions users must be able to perform.',
  },
  requirements: {
    description: 'No explicit technical or quality constraints detected.',
    reason: 'Confirm platforms, performance targets, integrations, or compliance needs.',
  },
  dates: {
    description: 'No delivery deadline or milestone schedule specified.',
    reason: 'A concrete target date or milestone timeline is required for quoting.',
  },
  roles: {
    description: 'No stakeholder roles, content owners, or approvers identified.',
    reason: 'Clarify who uses the product, supplies content, and signs off.',
  },
  definitionOfDone: {
    description: 'No acceptance criteria or launch sign-off conditions defined.',
    reason: 'Define measurable criteria confirming the work is complete.',
  },
};

function makeId(prefix: string, index: number): string {
  return `${prefix}-${index + 1}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Finds an exact verbatim substring inside `source`, preferring case-sensitive
 * match first and falling back to case-insensitive exact-length match so
 * startIndex/endIndex always slice the original client text directly.
 */
function findVerbatimSpan(
  source: string,
  candidateQuote: string,
  preferredStart = 0
): { start: number; end: number; exactText: string } | null {
  const cleaned = candidateQuote.trim();
  if (!cleaned) return null;

  let idx = source.indexOf(cleaned, preferredStart);
  if (idx === -1 && preferredStart > 0) {
    idx = source.indexOf(cleaned);
  }
  if (idx !== -1) {
    return {
      start: idx,
      end: idx + cleaned.length,
      exactText: source.slice(idx, idx + cleaned.length),
    };
  }

  const lowerSource = source.toLowerCase();
  const lowerQuote = cleaned.toLowerCase();
  idx = lowerSource.indexOf(lowerQuote, preferredStart);
  if (idx === -1 && preferredStart > 0) {
    idx = lowerSource.indexOf(lowerQuote);
  }
  if (idx !== -1) {
    return {
      start: idx,
      end: idx + cleaned.length,
      exactText: source.slice(idx, idx + cleaned.length),
    };
  }

  return null;
}

const CONDITIONAL_PHRASE_PATTERN =
  /\b(?:maybe|later|if it(?:'|’)s not too complicated|if not too complicated|could|might|possibly|perhaps|eventually|if possible|nice to have|down the road)\b/i;

function findConditionalPhrase(text: string): string | null {
  const match = text.match(CONDITIONAL_PHRASE_PATTERN);
  return match ? match[0] : null;
}

const PENDING_LINE_PATTERN =
  /\b(?:to be confirmed|pending confirmation|unconfirmed|optional|maybe|later|if it(?:'|’)s not too complicated|if not too complicated|if possible|nice to have|could)\b/i;

/**
 * Splits a brief field so pending/optional lines never appear unqualified
 * alongside Confirmed deliverables or Confirmed features.
 */
function separatePendingLines(text: string): string {
  const rawLines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (rawLines.length === 0) return 'To be confirmed';

  const confirmed: string[] = [];
  const pending: string[] = [];
  let inPendingSection = false;

  for (const line of rawLines) {
    if (/^unconfirmed\s*\/?\s*pending\s*:?$/i.test(line)) {
      inPendingSection = true;
      continue;
    }
    if (/^confirmed\s*:?$/i.test(line)) {
      inPendingSection = false;
      continue;
    }

    if (inPendingSection || PENDING_LINE_PATTERN.test(line)) {
      if (!/^to be confirmed\.?$/i.test(line)) {
        pending.push(line);
      }
    } else {
      confirmed.push(line);
    }
  }

  if (pending.length === 0) {
    return confirmed.join('\n');
  }
  if (confirmed.length === 0) {
    return ['To be confirmed', '', 'Unconfirmed / Pending:', ...pending].join('\n');
  }
  return [...confirmed, '', 'Unconfirmed / Pending:', ...pending].join('\n');
}

/**
 * Deterministic Quote-Lock verification pass.
 * Never trusts LLM-supplied indices and downgrades any Confirmed/Unclear claim
 * whose quote cannot be matched verbatim inside `originalMessage`.
 */
export function verifyAndBuildAnalysisResult(
  originalMessage: string,
  raw: RawExtraction,
  meta: {
    requestId: string;
    injectionRisk: InjectionRiskLevel;
    injectionNotice?: string;
    model?: string;
  }
): VerifiedAnalysisResult {
  let verifiedClaims = 0;
  let downgradedClaims = 0;
  let totalClaims = 0;

  const verifiedItems: VerifiedExtractedItem[] = raw.items.map((item, idx) => {
    const id = makeId('req', idx);

    if (item.status === 'Missing') {
      return {
        id,
        dimension: item.dimension,
        description: item.description,
        status: 'Missing',
        quote: '',
        startIndex: null,
        endIndex: null,
        uncertaintyReason: item.uncertaintyReason || DEFAULT_MISSING_COPY[item.dimension].reason,
      };
    }

    totalClaims += 1;
    const span = findVerbatimSpan(originalMessage, item.quote);

    if (!span) {
      downgradedClaims += 1;
      const reasonPrefix = item.quote.trim()
        ? 'Quote-Lock could not find this quote verbatim in the original message.'
        : 'Quote-Lock requires a verbatim supporting quote from the original message.';
      return {
        id,
        dimension: item.dimension,
        description: item.description,
        status: 'Unverified',
        quote: item.quote.trim(),
        startIndex: null,
        endIndex: null,
        uncertaintyReason: item.uncertaintyReason
          ? `${reasonPrefix} ${item.uncertaintyReason}`
          : reasonPrefix,
      };
    }

    // Deterministically prevent conditional/optional wording from being marked Confirmed
    const conditionalHit =
      item.status === 'Confirmed'
        ? findConditionalPhrase(span.exactText)
        : null;

    if (conditionalHit) {
      downgradedClaims += 1;
      const condNote = `Quote-Lock downgraded this from Confirmed to Unclear because it uses conditional/optional wording ("${conditionalHit}").`;
      return {
        id,
        dimension: item.dimension,
        description: item.description,
        status: 'Unclear',
        quote: span.exactText,
        startIndex: span.start,
        endIndex: span.end,
        uncertaintyReason: item.uncertaintyReason
          ? `${condNote} ${item.uncertaintyReason}`
          : condNote,
      };
    }

    verifiedClaims += 1;
    return {
      id,
      dimension: item.dimension,
      description: item.description,
      status: item.status,
      quote: span.exactText,
      startIndex: span.start,
      endIndex: span.end,
      uncertaintyReason: item.uncertaintyReason,
    };
  });

  // Guarantee every one of the 6 scope dimensions is represented
  const presentDimensions = new Set(verifiedItems.map((i) => i.dimension));
  for (const dim of DIMENSION_KEYS) {
    if (!presentDimensions.has(dim)) {
      verifiedItems.push({
        id: makeId('req-miss', verifiedItems.length),
        dimension: dim,
        description: DEFAULT_MISSING_COPY[dim].description,
        status: 'Missing',
        quote: '',
        startIndex: null,
        endIndex: null,
        uncertaintyReason: DEFAULT_MISSING_COPY[dim].reason,
      });
    }
  }

  // Deterministically locate and deduplicate vague terms against originalMessage
  const verifiedVagueTerms: VerifiedVagueTerm[] = [];
  const usedVagueRanges: Array<[number, number]> = [];

  for (let i = 0; i < raw.vagueTerms.length; i += 1) {
    const entry = raw.vagueTerms[i];
    const span = findVerbatimSpan(originalMessage, entry.term);
    if (!span) continue;

    const overlaps = usedVagueRanges.some(([s, e]) => span.start < e && span.end > s);
    if (overlaps) continue;

    usedVagueRanges.push([span.start, span.end]);
    verifiedVagueTerms.push({
      id: makeId('vague', verifiedVagueTerms.length),
      term: span.exactText,
      startIndex: span.start,
      endIndex: span.end,
      reason: entry.reason,
      suggestedQuestion: entry.suggestedQuestion,
    });
  }
  verifiedVagueTerms.sort((a, b) => a.startIndex - b.startIndex);

  const questions: VerifiedClientQuestion[] = raw.questions.map((q, idx) => ({
    id: makeId('q', idx),
    priority: q.priority,
    dimension: q.dimension,
    question: q.question,
    reason: q.reason,
  }));

  const deliverablesChecklist: VerifiedDeliverableItem[] = raw.deliverablesChecklist.map(
    (item, idx) => ({
      id: makeId('del', idx),
      text: item.text,
      completed: false,
    })
  );

  const missingDimensions = DIMENSION_KEYS.filter((dim) => {
    const dimItems = verifiedItems.filter((item) => item.dimension === dim);
    return dimItems.length === 0 || dimItems.every((item) => item.status === 'Missing');
  }).length;

  const sanitizedBrief: RawExtraction['brief'] = {
    ...raw.brief,
    deliverables: separatePendingLines(raw.brief.deliverables),
    features: separatePendingLines(raw.brief.features),
  };

  return {
    originalMessage,
    analyzedAt: new Date().toISOString(),
    items: verifiedItems,
    vagueTerms: verifiedVagueTerms,
    questions,
    deliverablesChecklist,
    brief: sanitizedBrief,
    isDemoMode: false,
    analysisMeta: {
      mode: 'live',
      model: meta.model ?? NVIDIA_MODEL,
      requestId: meta.requestId,
      quoteLockStats: {
        totalClaims,
        verifiedClaims,
        downgradedClaims,
        missingDimensions,
      },
      injectionRisk: meta.injectionRisk,
      ...(meta.injectionNotice ? { injectionNotice: meta.injectionNotice } : {}),
    },
  };
}
