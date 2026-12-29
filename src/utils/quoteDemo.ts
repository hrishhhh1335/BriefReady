import { QuoteVerificationDemoItem } from '../types';

export const QUOTE_LOCK_DEMOS: QuoteVerificationDemoItem[] = [
  {
    id: 'demo-rejected',
    label: 'Unsupported Claim Rejected',
    originalInput: 'Build a website quickly.',
    extractedClaim: 'Website must contain five pages.',
    verifiedQuote: null,
    startIndex: null,
    endIndex: null,
    status: 'UNVERIFIED',
    explanation:
      'No substring in the original client message mentions five pages. Quote-Lock rejects this claim so it cannot be treated as a confirmed requirement.',
  },
  {
    id: 'demo-verified',
    label: 'Supported Claim Verified',
    originalInput: 'Build a modern website for my bakery ASAP. Must show our menu and let people call us.',
    extractedClaim: 'Website must display the bakery menu.',
    verifiedQuote: 'show our menu',
    startIndex: 48,
    endIndex: 61,
    status: 'VERIFIED',
    explanation:
      'Exact substring located in the original client message at character positions 48–61. This requirement is locked to source evidence.',
  },
];
