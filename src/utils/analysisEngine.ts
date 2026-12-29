import {
  AnalysisResult,
  ClientQuestion,
  DeliverableCheckItem,
  DimensionKey,
  DIMENSIONS,
  EditableBrief,
  ExtractedItem,
  VagueTermMatch,
} from '../types';

interface VagueRule {
  term: string;
  reason: string;
  suggestedQuestion: string;
}

const VAGUE_RULES: VagueRule[] = [
  {
    term: 'modern',
    reason: '"Modern" is subjective and can mean minimalist, editorial, bold, or animated styles.',
    suggestedQuestion: 'Could you share 2–3 example websites or visual styles you consider modern?',
  },
  {
    term: 'simple',
    reason: '"Simple" does not specify which workflows, screens, or features should be excluded.',
    suggestedQuestion: 'Which specific actions are essential for version 1, and what should stay out?',
  },
  {
    term: 'easy to use',
    reason: '"Easy to use" lacks measurable usability criteria or target user context.',
    suggestedQuestion: 'Who will use this daily, and how familiar are they with similar tools?',
  },
  {
    term: 'easy',
    reason: '"Easy" is subjective and depends on user familiarity and device context.',
    suggestedQuestion: 'What specific workflow feels most important to keep effortless for your users?',
  },
  {
    term: 'quickly',
    reason: '"Quickly" is not a calendar date or milestone deadline.',
    suggestedQuestion: 'What is your target launch date or hard deadline?',
  },
  {
    term: 'asap',
    reason: '"ASAP" expresses urgency without defining a concrete delivery date or launch driver.',
    suggestedQuestion: 'What exact date do you need this live, and is there an upcoming event driving it?',
  },
  {
    term: 'cheap',
    reason: '"Cheap" does not define a budget range or acceptable scope trade-offs.',
    suggestedQuestion: 'What budget range have you allocated for this project?',
  },
  {
    term: 'fast',
    reason: '"Fast" could refer to delivery speed or application load performance.',
    suggestedQuestion: 'Do you mean a fast delivery timeline, fast page load times, or both?',
  },
  {
    term: 'clean',
    reason: '"Clean" is an aesthetic preference that needs visual references to align expectations.',
    suggestedQuestion: 'Do you have a brand guide or examples that represent the clean look you want?',
  },
  {
    term: 'user-friendly',
    reason: '"User-friendly" is unmeasurable without defining target users and key tasks.',
    suggestedQuestion: 'Which user tasks must be completed most smoothly, and on which devices?',
  },
];

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function findExactSpan(text: string, phrase: string): { start: number | null; end: number | null; quote: string } {
  const lowerText = text.toLowerCase();
  const lowerPhrase = phrase.toLowerCase();
  const idx = lowerText.indexOf(lowerPhrase);
  if (idx === -1) {
    return { start: null, end: null, quote: '' };
  }
  return {
    start: idx,
    end: idx + phrase.length,
    quote: text.slice(idx, idx + phrase.length),
  };
}

export function detectVagueTerms(text: string): VagueTermMatch[] {
  const matches: VagueTermMatch[] = [];
  const usedRanges: Array<[number, number]> = [];
  const lower = text.toLowerCase();

  // Sort longer phrases first so "easy to use" matches before "easy"
  const sortedRules = [...VAGUE_RULES].sort((a, b) => b.term.length - a.term.length);

  for (const rule of sortedRules) {
    const escaped = rule.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    let match: RegExpExecArray | null;
    while ((match = regex.exec(lower)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const overlaps = usedRanges.some(([s, e]) => start < e && end > s);
      if (!overlaps) {
        usedRanges.push([start, end]);
        matches.push({
          id: uid('vague'),
          term: text.slice(start, end),
          startIndex: start,
          endIndex: end,
          reason: rule.reason,
          suggestedQuestion: rule.suggestedQuestion,
        });
      }
    }
  }

  return matches.sort((a, b) => a.startIndex - b.startIndex);
}

function makeItem(
  text: string,
  dimension: DimensionKey,
  description: string,
  status: ExtractedItem['status'],
  phrase?: string,
  uncertaintyReason?: string
): ExtractedItem {
  const span = phrase ? findExactSpan(text, phrase) : { start: null, end: null, quote: '' };
  const verifiedStatus =
    phrase && span.start === null && status === 'Confirmed' ? 'Unverified' : status;
  const resolvedReason =
    phrase && span.start === null && status === 'Confirmed'
      ? uncertaintyReason ?? 'Quote-Lock could not match this phrase verbatim in the message.'
      : uncertaintyReason;

  return {
    id: uid('req'),
    dimension,
    description,
    status: verifiedStatus,
    quote: span.quote,
    startIndex: span.start,
    endIndex: span.end,
    uncertaintyReason: resolvedReason,
  };
}

export type DimensionSummaryStatus = 'Confirmed' | 'Unclear' | 'Missing';

export interface EffectiveDimensionStatus {
  status: DimensionSummaryStatus;
  aiStatus: DimensionSummaryStatus;
  isUserConfirmed: boolean;
}

export function getAiDimensionStatus(dimItems: ExtractedItem[]): DimensionSummaryStatus {
  if (dimItems.length === 0 || dimItems.every((i) => i.status === 'Missing')) {
    return 'Missing';
  }
  const hasConfirmed = dimItems.some((i) => i.status === 'Confirmed');
  const hasIssues = dimItems.some(
    (i) => i.status === 'Unclear' || i.status === 'Missing' || i.status === 'Unverified'
  );
  if (hasConfirmed && !hasIssues) {
    return 'Confirmed';
  }
  return 'Unclear';
}

export function getEffectiveDimensionStatus(
  dimKey: DimensionKey,
  items: ExtractedItem[],
  dimensionOverrides?: Partial<Record<DimensionKey, { userConfirmed: boolean; originalStatus: DimensionSummaryStatus }>>
): EffectiveDimensionStatus {
  const dimItems = items.filter((i) => i.dimension === dimKey);
  const aiStatus = getAiDimensionStatus(dimItems);
  const override = dimensionOverrides?.[dimKey];

  if (override?.userConfirmed === true) {
    return {
      status: 'Confirmed',
      aiStatus: override.originalStatus ?? aiStatus,
      isUserConfirmed: (override.originalStatus ?? aiStatus) !== 'Confirmed',
    };
  }

  if (override?.userConfirmed === false) {
    const revertedStatus: DimensionSummaryStatus =
      aiStatus === 'Confirmed' ? 'Unclear' : aiStatus;
    return {
      status: revertedStatus,
      aiStatus: override.originalStatus ?? aiStatus,
      isUserConfirmed: false,
    };
  }

  return {
    status: aiStatus,
    aiStatus,
    isUserConfirmed: false,
  };
}

export function computeScopeReadiness(
  items: ExtractedItem[],
  dimensionOverrides?: Partial<Record<DimensionKey, { userConfirmed: boolean; originalStatus: DimensionSummaryStatus }>>
) {
  const confirmedDimensions: DimensionKey[] = [];
  const unclearDimensions: DimensionKey[] = [];
  const missingDimensions: DimensionKey[] = [];
  const unresolvedDimensions: DimensionKey[] = [];
  const dimensionStatuses = {} as Record<DimensionKey, EffectiveDimensionStatus>;

  for (const dim of DIMENSIONS) {
    const eff = getEffectiveDimensionStatus(dim.key, items, dimensionOverrides);
    dimensionStatuses[dim.key] = eff;

    if (eff.status === 'Confirmed') {
      confirmedDimensions.push(dim.key);
    } else if (eff.status === 'Unclear') {
      unclearDimensions.push(dim.key);
      unresolvedDimensions.push(dim.key);
    } else {
      missingDimensions.push(dim.key);
      unresolvedDimensions.push(dim.key);
    }
  }

  const totalDimensions = DIMENSIONS.length;
  const percentage = Math.round((confirmedDimensions.length / totalDimensions) * 100);
  return {
    totalDimensions,
    percentage,
    confirmedCount: confirmedDimensions.length,
    unclearCount: unclearDimensions.length,
    missingCount: missingDimensions.length,
    unresolvedCount: unresolvedDimensions.length,
    confirmedDimensions,
    unclearDimensions,
    missingDimensions,
    unresolvedDimensions,
    dimensionStatuses,
  };
}

function buildBakeryAnalysis(text: string): AnalysisResult {
  const vagueTerms = detectVagueTerms(text);
  const items: ExtractedItem[] = [
    makeItem(text, 'deliverables', 'Public-facing website for the bakery.', 'Confirmed', 'website for my bakery'),
    makeItem(text, 'features', 'Display the bakery menu.', 'Confirmed', 'show our menu'),
    makeItem(text, 'features', 'Provide a way for visitors to call the bakery.', 'Confirmed', 'let people call us'),
    makeItem(
      text,
      'requirements',
      'Website should have a "modern" visual appearance.',
      'Unclear',
      'modern',
      'Subjective design term. No brand guidelines, layout references, or mobile requirements specified.'
    ),
    makeItem(
      text,
      'dates',
      'Requested delivery timeline is "ASAP".',
      'Unclear',
      'ASAP',
      'Urgency is stated without a specific calendar deadline or launch date.'
    ),
    makeItem(
      text,
      'roles',
      'No stakeholder roles or content owner specified.',
      'Missing',
      undefined,
      'Unclear who supplies menu content, photos, and final approval.'
    ),
    makeItem(
      text,
      'definitionOfDone',
      'No acceptance criteria defined for launch readiness.',
      'Missing',
      undefined,
      'No criteria specified for browser support, SEO, hosting, or sign-off.'
    ),
  ];

  const questions: ClientQuestion[] = [
    {
      id: uid('q'),
      priority: 'High',
      dimension: 'dates',
      question: 'What is your exact target launch date, and is there a specific event driving "ASAP"?',
      reason: 'ASAP cannot be scheduled or quoted without a concrete calendar deadline.',
    },
    {
      id: uid('q'),
      priority: 'High',
      dimension: 'features',
      question: 'Will the menu be a static page/PDF, or do you need to edit prices and items yourself?',
      reason: 'Determines whether a CMS or admin panel is required.',
    },
    {
      id: uid('q'),
      priority: 'High',
      dimension: 'definitionOfDone',
      question: 'What needs to be true for you to consider the website ready to launch?',
      reason: 'Prevents scope creep and sets clear sign-off criteria.',
    },
    {
      id: uid('q'),
      priority: 'Medium',
      dimension: 'requirements',
      question: 'Could you share 2–3 example websites you consider "modern" and match your brand?',
      reason: 'Translates subjective visual preference into concrete direction.',
    },
    {
      id: uid('q'),
      priority: 'Medium',
      dimension: 'roles',
      question: 'Who will provide the bakery menu text, photography, and final sign-off?',
      reason: 'Avoids delivery delays caused by missing client assets.',
    },
    {
      id: uid('q'),
      priority: 'Low',
      dimension: 'features',
      question: 'Should clicking the phone number trigger a mobile call link, or is displaying it enough?',
      reason: 'Clarifies expected interaction behavior for "let people call us".',
    },
  ];

  const deliverablesChecklist: DeliverableCheckItem[] = [
    { id: uid('del'), text: 'Bakery website (scope & page count to be confirmed)', completed: false },
    { id: uid('del'), text: 'Menu display section', completed: false },
    { id: uid('del'), text: 'Click-to-call / phone contact option', completed: false },
    { id: uid('del'), text: 'Design direction approval (pending references)', completed: false },
  ];

  const brief: EditableBrief = {
    title: 'Bakery Website',
    description: 'Build a public-facing website for the client’s bakery that displays the menu and lets visitors call the business.',
    deliverables: 'Public-facing website for the bakery.',
    features: '- Display bakery menu\n- Allow visitors to call the bakery',
    requirements: 'Modern visual appearance (To be confirmed with visual references).',
    timeline: 'To be confirmed (client stated "ASAP" without a date).',
    roles: 'To be confirmed',
    definitionOfDone: 'To be confirmed',
  };

  return {
    originalMessage: text,
    analyzedAt: new Date().toISOString(),
    items,
    vagueTerms,
    questions,
    deliverablesChecklist,
    brief,
    isDemoMode: true,
    matchedScenarioId: 'bakery-website',
  };
}

function buildAttendanceAnalysis(text: string): AnalysisResult {
  const vagueTerms = detectVagueTerms(text);
  const items: ExtractedItem[] = [
    makeItem(text, 'deliverables', 'Mobile application for managing student attendance.', 'Confirmed', 'mobile application'),
    makeItem(text, 'features', 'Manage student attendance records.', 'Confirmed', 'managing student attendance'),
    makeItem(
      text,
      'requirements',
      'Application should be "simple" and "easy to use".',
      'Unclear',
      'simple and easy to use',
      'Subjective usability terms. Platform (iOS/Android), offline support, and auth are unspecified.'
    ),
    makeItem(
      text,
      'dates',
      'No launch date or academic term deadline specified.',
      'Missing',
      undefined,
      'Cannot estimate milestones without a target release date.'
    ),
    makeItem(
      text,
      'roles',
      'Target user roles (teachers, admins, students, parents) are not defined.',
      'Missing',
      undefined,
      'Permissions and dashboards vary significantly by role.'
    ),
    makeItem(
      text,
      'definitionOfDone',
      'No acceptance criteria or rollout metric specified.',
      'Missing',
      undefined,
      'Need clear criteria for testing, app store release, and sign-off.'
    ),
  ];

  const questions: ClientQuestion[] = [
    {
      id: uid('q'),
      priority: 'High',
      dimension: 'roles',
      question: 'Who will use the app—teachers only, administrators, students, or parents?',
      reason: 'Defines user accounts, permissions, and required screens.',
    },
    {
      id: uid('q'),
      priority: 'High',
      dimension: 'requirements',
      question: 'Does the app need to support iOS, Android, or both?',
      reason: 'Major impact on architecture, cost, and timeline.',
    },
    {
      id: uid('q'),
      priority: 'High',
      dimension: 'dates',
      question: 'Do you need this ready before a specific semester or academic term?',
      reason: 'Establishes a concrete delivery timeline.',
    },
    {
      id: uid('q'),
      priority: 'Medium',
      dimension: 'features',
      question: 'Do you need reporting, CSV exports, or parent absence notifications?',
      reason: 'Clarifies what "managing student attendance" includes beyond marking present/absent.',
    },
    {
      id: uid('q'),
      priority: 'Medium',
      dimension: 'requirements',
      question: 'Does attendance need to work offline if a classroom has poor connectivity?',
      reason: 'Affects local storage and sync complexity.',
    },
    {
      id: uid('q'),
      priority: 'Low',
      dimension: 'definitionOfDone',
      question: 'How many classes or students should be included in an initial pilot test?',
      reason: 'Helps define a measurable Definition of Done.',
    },
  ];

  const deliverablesChecklist: DeliverableCheckItem[] = [
    { id: uid('del'), text: 'Mobile application (iOS/Android to be confirmed)', completed: false },
    { id: uid('del'), text: 'Student attendance management workflow', completed: false },
    { id: uid('del'), text: 'User role definitions & permissions matrix', completed: false },
  ];

  const brief: EditableBrief = {
    title: 'Student Attendance Mobile App',
    description: 'Develop a mobile application for managing student attendance.',
    deliverables: 'Mobile application (platform to be confirmed).',
    features: '- Manage student attendance',
    requirements: 'Simple and easy to use (usability criteria To be confirmed).',
    timeline: 'To be confirmed',
    roles: 'To be confirmed',
    definitionOfDone: 'To be confirmed',
  };

  return {
    originalMessage: text,
    analyzedAt: new Date().toISOString(),
    items,
    vagueTerms,
    questions,
    deliverablesChecklist,
    brief,
    isDemoMode: true,
    matchedScenarioId: 'student-attendance',
  };
}

function buildIotAnalysis(text: string): AnalysisResult {
  const vagueTerms = detectVagueTerms(text);
  const items: ExtractedItem[] = [
    makeItem(text, 'deliverables', 'IoT monitoring dashboard for the factory.', 'Confirmed', 'IoT monitoring dashboard'),
    makeItem(text, 'features', 'Display real-time sensor data.', 'Confirmed', 'real-time sensor data'),
    makeItem(text, 'features', 'Support sensor alerts.', 'Confirmed', 'alerts'),
    makeItem(
      text,
      'requirements',
      'Sensor protocols, refresh intervals, and alert thresholds are not specified.',
      'Missing',
      undefined,
      'Real-time behavior and alert delivery channels require technical specs.'
    ),
    makeItem(
      text,
      'dates',
      'No delivery timeline or rollout phase specified.',
      'Missing',
      undefined,
      'Unclear when the factory needs monitoring live.'
    ),
    makeItem(
      text,
      'roles',
      'Dashboard operators, maintenance teams, and approvers are not identified.',
      'Missing',
      undefined,
      'Unclear who receives alerts or manages threshold settings.'
    ),
    makeItem(
      text,
      'definitionOfDone',
      'No uptime, latency, or sensor verification criteria defined.',
      'Missing',
      undefined,
      'Acceptance criteria are needed to validate real-time accuracy.'
    ),
  ];

  const questions: ClientQuestion[] = [
    {
      id: uid('q'),
      priority: 'High',
      dimension: 'requirements',
      question: 'How many sensors are involved, and what protocol/API do they send data over (e.g. MQTT, HTTP)?',
      reason: 'Defines the ingestion architecture and integration scope.',
    },
    {
      id: uid('q'),
      priority: 'High',
      dimension: 'features',
      question: 'How should alerts be delivered (in-app banner, email, SMS, webhook) and what triggers them?',
      reason: 'Prevents assumptions around notification infrastructure.',
    },
    {
      id: uid('q'),
      priority: 'High',
      dimension: 'requirements',
      question: 'What update frequency counts as "real-time" (e.g., every second, every 10 seconds, every minute)?',
      reason: 'Drives infrastructure cost and streaming technology choices.',
    },
    {
      id: uid('q'),
      priority: 'Medium',
      dimension: 'roles',
      question: 'Who will monitor the dashboard and who is responsible for acknowledging alerts?',
      reason: 'Clarifies user roles and access permissions.',
    },
    {
      id: uid('q'),
      priority: 'Medium',
      dimension: 'dates',
      question: 'What is your target date for a working pilot on the factory floor?',
      reason: 'Allows realistic sprint planning.',
    },
    {
      id: uid('q'),
      priority: 'Low',
      dimension: 'definitionOfDone',
      question: 'How long should historical sensor data be retained for charts or audits?',
      reason: 'Determines storage sizing and reporting expectations.',
    },
  ];

  const deliverablesChecklist: DeliverableCheckItem[] = [
    { id: uid('del'), text: 'IoT monitoring dashboard UI', completed: false },
    { id: uid('del'), text: 'Real-time sensor data display', completed: false },
    { id: uid('del'), text: 'Configurable alerts (channels to be confirmed)', completed: false },
  ];

  const brief: EditableBrief = {
    title: 'Factory IoT Monitoring Dashboard',
    description: 'Create an IoT monitoring dashboard for the factory displaying real-time sensor data and alerts.',
    deliverables: 'IoT monitoring dashboard.',
    features: '- Real-time sensor data display\n- Alerts',
    requirements: 'To be confirmed (protocols, latency, and alert channels missing).',
    timeline: 'To be confirmed',
    roles: 'To be confirmed',
    definitionOfDone: 'To be confirmed',
  };

  return {
    originalMessage: text,
    analyzedAt: new Date().toISOString(),
    items,
    vagueTerms,
    questions,
    deliverablesChecklist,
    brief,
    isDemoMode: true,
    matchedScenarioId: 'iot-dashboard',
  };
}

function buildGenericDeterministicAnalysis(text: string): AnalysisResult {
  const vagueTerms = detectVagueTerms(text);
  const lower = text.toLowerCase();
  const items: ExtractedItem[] = [];
  const questions: ClientQuestion[] = [];
  const checklist: DeliverableCheckItem[] = [];

  // Deliverables keyword scan
  const deliverableKeywords = ['website', 'web app', 'mobile app', 'application', 'dashboard', 'portal', 'platform', 'landing page', 'store'];
  const foundDeliverable = deliverableKeywords.find((k) => lower.includes(k));
  if (foundDeliverable) {
    items.push(
      makeItem(text, 'deliverables', `Client requested a ${foundDeliverable}.`, 'Confirmed', foundDeliverable)
    );
    checklist.push({ id: uid('del'), text: `Deliver ${foundDeliverable} (detailed scope to be confirmed)`, completed: false });
  } else {
    items.push(
      makeItem(text, 'deliverables', 'No explicit deliverable type detected.', 'Missing', undefined, 'Specify the exact output expected (website, app, dashboard, etc.).')
    );
    questions.push({
      id: uid('q'),
      priority: 'High',
      dimension: 'deliverables',
      question: 'What exact deliverable are you expecting (e.g., website, mobile app, internal dashboard)?',
      reason: 'No concrete deliverable keyword was found in the message.',
    });
  }

  // Features keyword scan
  const featureMatch = text.match(/(?:must|should|need(?:s)? to|with)\s+([^.,;]+)/i);
  if (featureMatch && featureMatch[0]) {
    items.push(
      makeItem(text, 'features', `Mentioned capability: "${featureMatch[0].trim()}".`, 'Unclear', featureMatch[0].trim(), 'Detected via keyword heuristic. Confirm exact user flow and edge cases.')
    );
    checklist.push({ id: uid('del'), text: `${featureMatch[1].trim()} (confirm details)`, completed: false });
  } else {
    items.push(
      makeItem(text, 'features', 'No specific functional features clearly defined.', 'Missing', undefined, 'List the core actions users must be able to perform.')
    );
  }

  // Requirements from vague terms
  if (vagueTerms.length > 0) {
    const first = vagueTerms[0];
    items.push(
      makeItem(
        text,
        'requirements',
        `Contains ambiguous term "${first.term}".`,
        'Unclear',
        first.term,
        first.reason
      )
    );
    questions.push({
      id: uid('q'),
      priority: 'Medium',
      dimension: 'requirements',
      question: first.suggestedQuestion,
      reason: first.reason,
    });
  } else {
    items.push(
      makeItem(text, 'requirements', 'No explicit technical or quality constraints detected.', 'Missing', undefined, 'Confirm platforms, browser support, performance, or security needs.')
    );
  }

  // Dates
  const dateMatch = text.match(/\b(asap|quickly|urgent|next week|next month|tomorrow|monday|friday|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/i);
  if (dateMatch) {
    const matched = dateMatch[0];
    const isVagueDate = /asap|quickly|urgent/i.test(matched);
    items.push(
      makeItem(
        text,
        'dates',
        isVagueDate ? `Urgency mentioned ("${matched}") without a fixed date.` : `Timeline reference: "${matched}".`,
        isVagueDate ? 'Unclear' : 'Confirmed',
        matched,
        isVagueDate ? 'Urgency words do not provide a schedulable calendar deadline.' : undefined
      )
    );
    if (isVagueDate) {
      questions.push({
        id: uid('q'),
        priority: 'High',
        dimension: 'dates',
        question: `You mentioned "${matched}" — what is your exact target launch date?`,
        reason: 'Required to plan milestones accurately.',
      });
    }
  } else {
    items.push(
      makeItem(text, 'dates', 'No deadline or timeline mentioned.', 'Missing', undefined, 'Need a target delivery date or milestone schedule.')
    );
    questions.push({
      id: uid('q'),
      priority: 'High',
      dimension: 'dates',
      question: 'What is your target timeline or deadline for this project?',
      reason: 'No schedule information was present in the client request.',
    });
  }

  // Roles
  items.push(
    makeItem(text, 'roles', 'No stakeholder roles or approvers identified.', 'Missing', undefined, 'Clarify who uses the product, supplies content, and signs off.')
  );
  questions.push({
    id: uid('q'),
    priority: 'Medium',
    dimension: 'roles',
    question: 'Who will use this product, and who has final approval authority?',
    reason: 'Prevents miscommunication and late-stage rework.',
  });

  // Definition of Done
  items.push(
    makeItem(text, 'definitionOfDone', 'No acceptance criteria or sign-off conditions found.', 'Missing', undefined, 'Define what proves the deliverable is complete.')
  );
  questions.push({
    id: uid('q'),
    priority: 'High',
    dimension: 'definitionOfDone',
    question: 'How will we confirm the project is complete and ready for handover?',
    reason: 'Sets measurable acceptance criteria before work begins.',
  });

  if (checklist.length === 0) {
    checklist.push({ id: uid('del'), text: 'Clarify primary deliverable with client', completed: false });
  }

  const brief: EditableBrief = {
    title: foundDeliverable ? `Custom ${foundDeliverable.charAt(0).toUpperCase() + foundDeliverable.slice(1)} Project` : 'Untitled Client Project',
    description: text.trim(),
    deliverables: foundDeliverable ? foundDeliverable : 'To be confirmed',
    features: featureMatch ? `- ${featureMatch[1].trim()} (To be confirmed)` : 'To be confirmed',
    requirements: vagueTerms.length > 0 ? `Contains subjective terms: ${vagueTerms.map((v) => v.term).join(', ')} (To be confirmed)` : 'To be confirmed',
    timeline: dateMatch ? `${dateMatch[0]} (To be confirmed)` : 'To be confirmed',
    roles: 'To be confirmed',
    definitionOfDone: 'To be confirmed',
  };

  return {
    originalMessage: text,
    analyzedAt: new Date().toISOString(),
    items,
    vagueTerms,
    questions,
    deliverablesChecklist: checklist,
    brief,
    isDemoMode: true,
  };
}

export function runDemoAnalysis(input: string): AnalysisResult {
  const trimmed = input.trim();
  const normalized = trimmed.toLowerCase();

  if (
    normalized.includes('website for my bakery') &&
    normalized.includes('show our menu') &&
    normalized.includes('let people call us')
  ) {
    return buildBakeryAnalysis(trimmed);
  }
  if (
    normalized.includes('mobile application') &&
    normalized.includes('managing student attendance')
  ) {
    return buildAttendanceAnalysis(trimmed);
  }
  if (
    normalized.includes('iot monitoring dashboard') &&
    normalized.includes('real-time sensor data')
  ) {
    return buildIotAnalysis(trimmed);
  }

  return buildGenericDeterministicAnalysis(trimmed);
}
