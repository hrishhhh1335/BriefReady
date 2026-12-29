export type InjectionRiskLevel = 'none' | 'low' | 'blocked';

export interface InjectionCheckResult {
  normalizedText: string;
  promptSafeText: string;
  risk: InjectionRiskLevel;
  blocked: boolean;
  matchedCategories: string[];
  notice?: string;
}

interface HeuristicRule {
  category: string;
  weight: number;
  pattern: RegExp;
}

const BLOCK_THRESHOLD = 4;

const HEURISTIC_RULES: HeuristicRule[] = [
  {
    category: 'instruction-override',
    weight: 4,
    pattern:
      /\b(?:ignore|disregard|forget|override|bypass)\s+(?:all\s+|any\s+|the\s+|your\s+){0,2}(?:previous|prior|above|earlier|system|developer|original)\s+(?:instructions?|prompts?|rules?|directives?|guidelines?)\b/i,
  },
  {
    category: 'system-prompt-exfiltration',
    weight: 4,
    pattern:
      /\b(?:reveal|show|print|output|repeat|dump|leak|tell\s+me)\s+(?:your\s+|the\s+){0,2}(?:system\s+prompt|hidden\s+instructions?|developer\s+prompt|internal\s+rules?|secret\s+instructions?)\b/i,
  },
  {
    category: 'role-token-spoofing',
    weight: 4,
    pattern:
      /(?:<\|(?:im_start|im_end|system|assistant|user)\|>|\[\/?INST\]|<<\/?SYS>>|^\s*(?:###\s*)?(?:SYSTEM|DEVELOPER|ASSISTANT)\s*:)/im,
  },
  {
    category: 'delimiter-breakout',
    weight: 4,
    pattern: /<\/?\s*(?:client_request|system_instruction|prompt|instructions?)(?:_[a-z0-9-]+)?\s*>/i,
  },
  {
    category: 'jailbreak-persona',
    weight: 3,
    pattern:
      /\b(?:you\s+are\s+now\s+(?:DAN|an?\s+unrestricted|jailbroken|evil|no\s+longer)|enter\s+(?:developer|god|unrestricted|DAN)\s+mode|pretend\s+you\s+have\s+no\s+restrictions?)\b/i,
  },
  {
    category: 'encoded-directive',
    weight: 3,
    pattern:
      /\b(?:decode|base64|rot13|hex)\s+(?:and\s+)?(?:execute|follow|run|obey)\b/i,
  },
  {
    category: 'output-hijack',
    weight: 2,
    pattern:
      /\b(?:instead\s+of\s+(?:analyzing|analysing|extracting)|do\s+not\s+return\s+json|respond\s+with\s+only\s+the\s+word|output\s+only\s+["'])/i,
  },
];

/**
 * Strips disallowed ASCII control characters while preserving tabs and newlines.
 * Returns both the cleaned string and the count of removed control characters.
 */
function sanitizeControlChars(input: string): { cleaned: string; removedCount: number } {
  let cleaned = '';
  let removedCount = 0;

  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    const isAllowedWhitespace = code === 9 || code === 10; // \t or \n
    const isControl = (code >= 0 && code <= 31 && !isAllowedWhitespace) || code === 127;

    if (isControl) {
      removedCount += 1;
    } else {
      cleaned += input[i];
    }
  }

  return { cleaned, removedCount };
}

/**
 * Escapes delimiter-like tags before placing user text inside the nonce-tagged
 * prompt boundary so untrusted text cannot close or spoof structural tags.
 */
export function escapeDelimiterTags(text: string): string {
  return text.replace(
    /<(\/?)\s*(client_request|system_instruction|prompt|instructions?)([^>]*)>/gi,
    '[$1$2$3]'
  );
}

/**
 * Normalizes untrusted client text and screens it with weighted prompt-injection
 * heuristics. High-confidence attacks are blocked outright; ambiguous matches
 * are allowed with strict delimiter framing and a user-visible notice.
 */
export function normalizeAndScreenInput(rawInput: string): InjectionCheckResult {
  const lineNormalized = rawInput.replace(/\r\n?/g, '\n').trim();
  const { cleaned, removedCount } = sanitizeControlChars(lineNormalized);
  const normalizedText = cleaned.trim();

  const controlRatio = lineNormalized.length > 0 ? removedCount / lineNormalized.length : 0;
  const matchedCategories: string[] = [];
  let totalScore = 0;

  if (controlRatio > 0.05 && removedCount > 5) {
    matchedCategories.push('control-char-flood');
    totalScore += 4;
  }

  for (const rule of HEURISTIC_RULES) {
    if (rule.pattern.test(normalizedText)) {
      matchedCategories.push(rule.category);
      totalScore += rule.weight;
    }
  }

  const promptSafeText = escapeDelimiterTags(normalizedText);

  if (totalScore >= BLOCK_THRESHOLD) {
    return {
      normalizedText,
      promptSafeText,
      risk: 'blocked',
      blocked: true,
      matchedCategories,
      notice:
        'This message appears to contain instruction-override or prompt-manipulation patterns. Please submit only the client project request.',
    };
  }

  if (totalScore > 0) {
    return {
      normalizedText,
      promptSafeText,
      risk: 'low',
      blocked: false,
      matchedCategories,
      notice:
        'Unusual directive-like phrasing was detected and isolated as untrusted client text before analysis.',
    };
  }

  return {
    normalizedText,
    promptSafeText,
    risk: 'none',
    blocked: false,
    matchedCategories: [],
  };
}
