import {
  MAX_MESSAGE_LENGTH,
  MIN_MESSAGE_LENGTH,
  NVIDIA_MODEL,
} from './constants';
import { createRequestId, ExtractionError } from './errors';
import { normalizeAndScreenInput } from './injectionGuard';
import { extractWithNvidia } from './nvidiaClient';
import {
  verifyAndBuildAnalysisResult,
  VerifiedAnalysisResult,
} from './quoteLock';
import { AnalyzeRequestSchema } from './schema';

export interface AnalyzeHandlerOptions {
  apiKey?: string;
  requestId?: string;
  signal?: AbortSignal;
}

export interface HealthCheckResponse {
  status: 'ok';
  provider: 'nvidia-nim';
  model: string;
  configured: boolean;
  limits: {
    minCharacters: number;
    maxCharacters: number;
  };
}

export function handleHealthCheck(apiKey?: string): HealthCheckResponse {
  return {
    status: 'ok',
    provider: 'nvidia-nim',
    model: NVIDIA_MODEL,
    configured: Boolean(apiKey && apiKey.trim().length > 0),
    limits: {
      minCharacters: MIN_MESSAGE_LENGTH,
      maxCharacters: MAX_MESSAGE_LENGTH,
    },
  };
}

/**
 * Shared runtime-agnostic request pipeline used by both the Express preview
 * proxy and the Cloudflare Worker API.
 */
export async function handleAnalyzeMessage(
  rawBody: unknown,
  options: AnalyzeHandlerOptions
): Promise<VerifiedAnalysisResult> {
  const requestId = options.requestId ?? createRequestId();

  // 1. Validate request envelope with Zod
  const parsedRequest = AnalyzeRequestSchema.safeParse(rawBody);
  if (!parsedRequest.success) {
    const firstIssue = parsedRequest.error.issues[0];
    const message = firstIssue?.message ?? 'Invalid request payload.';
    const isTooShort =
      typeof (rawBody as { message?: unknown })?.message === 'string' &&
      (rawBody as { message: string }).message.trim().length < MIN_MESSAGE_LENGTH;
    const isTooLong =
      typeof (rawBody as { message?: unknown })?.message === 'string' &&
      (rawBody as { message: string }).message.trim().length > MAX_MESSAGE_LENGTH;

    throw new ExtractionError({
      status: 400,
      code: isTooShort
        ? 'INPUT_TOO_SHORT'
        : isTooLong
        ? 'INPUT_TOO_LONG'
        : 'INVALID_REQUEST',
      message,
      retryable: false,
      requestId,
      details: parsedRequest.error.issues.slice(0, 3).map((i) => i.message),
    });
  }

  // 2. Normalize control characters and screen for prompt-injection attempts
  const screenResult = normalizeAndScreenInput(parsedRequest.data.message);
  if (screenResult.normalizedText.length < MIN_MESSAGE_LENGTH) {
    throw new ExtractionError({
      status: 400,
      code: 'INPUT_TOO_SHORT',
      message: `Please enter at least ${MIN_MESSAGE_LENGTH} readable characters describing the project request.`,
      retryable: false,
      requestId,
    });
  }

  if (screenResult.blocked) {
    throw new ExtractionError({
      status: 422,
      code: 'PROMPT_INJECTION_BLOCKED',
      message:
        screenResult.notice ??
        'This input was blocked by prompt-injection screening. Please submit only the client project request.',
      retryable: false,
      requestId,
      details: screenResult.matchedCategories,
    });
  }

  // 3. Ensure server-side API key is configured (never falls back to mock data)
  const apiKey = options.apiKey?.trim();
  if (!apiKey) {
    throw new ExtractionError({
      status: 503,
      code: 'API_KEY_MISSING',
      message:
        'Live NVIDIA NIM extraction is not configured on this server yet. Add NVIDIA_API_KEY in Settings > Secrets, or run Demo Mode manually below.',
      retryable: false,
      requestId,
    });
  }

  // 4. Call NVIDIA NIM Chat Completions API with structured JSON prompt
  const rawExtraction = await extractWithNvidia({
    apiKey,
    promptSafeMessage: screenResult.promptSafeText,
    requestId,
    signal: options.signal,
  });

  // 5. Deterministically verify all quotes and build BriefReady AnalysisResult
  return verifyAndBuildAnalysisResult(screenResult.normalizedText, rawExtraction, {
    requestId,
    model: NVIDIA_MODEL,
    injectionRisk: screenResult.risk,
    injectionNotice: screenResult.notice,
  });
}
