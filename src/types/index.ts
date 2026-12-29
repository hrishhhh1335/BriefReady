export type RequirementStatus = 'Confirmed' | 'Unclear' | 'Missing' | 'Unverified';

export type DimensionKey =
  | 'deliverables'
  | 'features'
  | 'requirements'
  | 'dates'
  | 'roles'
  | 'definitionOfDone';

export interface DimensionMeta {
  key: DimensionKey;
  label: string;
  description: string;
}

export const DIMENSIONS: DimensionMeta[] = [
  {
    key: 'deliverables',
    label: 'Deliverables',
    description: 'Concrete outputs or artifacts the client expects to receive.',
  },
  {
    key: 'features',
    label: 'Features',
    description: 'Specific user-facing capabilities or functional elements.',
  },
  {
    key: 'requirements',
    label: 'Requirements',
    description: 'Technical, operational, or quality constraints.',
  },
  {
    key: 'dates',
    label: 'Dates',
    description: 'Explicit deadlines, milestones, or launch timelines.',
  },
  {
    key: 'roles',
    label: 'Roles',
    description: 'Stakeholders, approvers, or target user responsibilities.',
  },
  {
    key: 'definitionOfDone',
    label: 'Definition of Done',
    description: 'Acceptance criteria confirming the work is complete.',
  },
];

export interface ExtractedItem {
  id: string;
  dimension: DimensionKey;
  description: string;
  status: RequirementStatus;
  quote: string;
  startIndex: number | null;
  endIndex: number | null;
  uncertaintyReason?: string;
}

export interface VagueTermMatch {
  id: string;
  term: string;
  startIndex: number;
  endIndex: number;
  reason: string;
  suggestedQuestion: string;
}

export type QuestionPriority = 'High' | 'Medium' | 'Low';

export interface ClientQuestion {
  id: string;
  priority: QuestionPriority;
  question: string;
  reason: string;
  dimension: DimensionKey;
}

export interface DeliverableCheckItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface EditableBrief {
  title: string;
  description: string;
  deliverables: string;
  features: string;
  requirements: string;
  timeline: string;
  roles: string;
  definitionOfDone: string;
}

export interface QuoteLockStats {
  totalClaims: number;
  verifiedClaims: number;
  downgradedClaims: number;
  missingDimensions: number;
}

export interface AnalysisMeta {
  mode: 'live' | 'demo';
  model?: string;
  requestId?: string;
  quoteLockStats?: QuoteLockStats;
  injectionRisk?: 'none' | 'low' | 'blocked';
  injectionNotice?: string;
}

export interface AnalysisApiError {
  code: string;
  message: string;
  retryable: boolean;
  requestId?: string;
  details?: string[];
}

export interface DimensionOverride {
  userConfirmed: boolean;
  originalStatus: 'Confirmed' | 'Unclear' | 'Missing';
}

export interface AnalysisResult {
  originalMessage: string;
  analyzedAt: string;
  items: ExtractedItem[];
  vagueTerms: VagueTermMatch[];
  questions: ClientQuestion[];
  deliverablesChecklist: DeliverableCheckItem[];
  brief: EditableBrief;
  isDemoMode: boolean;
  matchedScenarioId?: string;
  analysisMeta?: AnalysisMeta;
  dimensionOverrides?: Partial<Record<DimensionKey, DimensionOverride>>;
}

export interface SampleScenario {
  id: string;
  label: string;
  category: string;
  text: string;
}

export interface QuoteVerificationDemoItem {
  id: string;
  label: string;
  originalInput: string;
  extractedClaim: string;
  verifiedQuote: string | null;
  startIndex: number | null;
  endIndex: number | null;
  status: 'VERIFIED' | 'UNVERIFIED';
  explanation: string;
}
