import {
  MAX_RETRY_ATTEMPTS,
  NVIDIA_MODEL,
  NVIDIA_NIM_ENDPOINT,
  UPSTREAM_TIMEOUT_MS,
} from './constants';
import { ExtractionError } from './errors';
import {
  buildExtractionPrompt,
  createDelimiterNonce,
  SYSTEM_INSTRUCTION,
} from './prompt';
import {
  EXTRACTION_JSON_SCHEMA,
  RawExtraction,
  RawExtractionSchema,
} from './schema';

interface ExtractWithNvidiaParams {
  apiKey: string;
  promptSafeMessage: string;
  requestId: string;
  signal?: AbortSignal;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }> | null;
    };
  }>;
  error?: {
    message?: string;
    type?: string;
    code?: string | number;
  };
}

class UpstreamHttpError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'UpstreamHttpError';
    this.status = status;
  }
}

function getHttpStatus(err: unknown): number | undefined {
  if (err instanceof UpstreamHttpError) return err.status;
  if (!err || typeof err !== 'object') return undefined;
  const candidate = err as { status?: unknown; statusCode?: unknown };
  if (typeof candidate.status === 'number') return candidate.status;
  if (typeof candidate.statusCode === 'number') return candidate.statusCode;
  return undefined;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return '';
}

function isRetryableUpstreamError(err: unknown): boolean {
  const status = getHttpStatus(err);
  if (status === 429 || (status !== undefined && status >= 500 && status <= 599)) {
    return true;
  }
  const msg = getErrorMessage(err).toLowerCase();
  return (
    msg.includes('fetch failed') ||
    msg.includes('network') ||
    msg.includes('temporarily unavailable') ||
    msg.includes('econnreset')
  );
}

/**
 * Strips any <think>...</think> reasoning blocks and markdown code fences
 * (```json ... ```) from LLM output before JSON.parse().
 */
export function cleanModelJsonOutput(rawText: string): string {
  // 1. Remove any <think>...</think> reasoning tags (case-insensitive, multiline)
  let cleaned = rawText.replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, '').trim();

  // 2. Unwrap markdown code fences if the entire response or a block is fenced
  const exactFence = cleaned.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (exactFence) {
    cleaned = exactFence[1].trim();
  } else {
    const embeddedFence = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (embeddedFence) {
      cleaned = embeddedFence[1].trim();
    }
  }

  // 3. If brief prose surrounds the JSON object, narrow to the outermost {...}
  if (!cleaned.startsWith('{')) {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1).trim();
    }
  }

  return cleaned;
}

function extractAssistantText(payload: ChatCompletionResponse): string {
  const content = payload.choices?.[0]?.message?.content;
  if (typeof content === 'string') {
    return content;
  }
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .join('');
  }
  return '';
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('ABORTED'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error('ABORTED'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function mapNvidiaError(err: unknown, requestId: string): ExtractionError {
  if (err instanceof ExtractionError) return err;

  const status = getHttpStatus(err);
  const message = getErrorMessage(err);
  const lower = message.toLowerCase();

  if (lower.includes('timeout') || lower.includes('timed out')) {
    return new ExtractionError({
      status: 504,
      code: 'UPSTREAM_TIMEOUT',
      message: 'The analysis service took too long to respond. Please retry in a moment.',
      retryable: true,
      requestId,
    });
  }

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('invalid api key') ||
    lower.includes('unauthorized') ||
    lower.includes('forbidden')
  ) {
    return new ExtractionError({
      status: 503,
      code: 'INVALID_API_KEY',
      message:
        'The configured NVIDIA API key was rejected. Please verify NVIDIA_API_KEY in Settings > Secrets.',
      retryable: false,
      requestId,
    });
  }

  if (status === 429 || lower.includes('rate limit') || lower.includes('too many requests')) {
    return new ExtractionError({
      status: 429,
      code: 'RATE_LIMITED',
      message:
        'NVIDIA NIM rate limit or quota reached. Wait a moment and retry, or check your key quota.',
      retryable: true,
      requestId,
    });
  }

  if (status === 404) {
    return new ExtractionError({
      status: 502,
      code: 'UPSTREAM_ERROR',
      message: `The configured NVIDIA NIM model (${NVIDIA_MODEL}) could not be reached. Please verify model availability.`,
      retryable: false,
      requestId,
    });
  }

  return new ExtractionError({
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: 'Unable to complete live extraction with NVIDIA NIM right now. Please retry.',
    retryable: status === undefined || status >= 500 || status === 429,
    requestId,
  });
}

function buildSystemMessage(): string {
  return [
    SYSTEM_INSTRUCTION,
    '',
    'REQUIRED JSON SCHEMA:',
    JSON.stringify(EXTRACTION_JSON_SCHEMA),
    '',
    'STRICT KEY CHECK (DO NOT OMIT ANY REQUIRED KEY):',
    '- Every object in "items" — INCLUDING items with status "Missing" — MUST include non-empty "description", valid "dimension", valid "status", and "quote" ("" when Missing).',
    '- Never rename keys or add extra keys not listed in the schema above.',
    '- Example Missing item: {"dimension":"roles","description":"No stakeholder roles or approvers specified.","status":"Missing","quote":"","uncertaintyReason":"Clarify who owns content and approves launch."}',
    '- Respond with JSON only (no commentary outside the JSON object).',
  ].join('\n');
}

/**
 * Invokes the NVIDIA NIM Chat Completions API using Web-standard fetch
 * (compatible with both Node.js Express and Cloudflare Workers), with bounded
 * exponential backoff on transient failures, timeout protection, thinking/fence
 * stripping, and strict Zod validation.
 */
export async function extractWithNvidia(
  params: ExtractWithNvidiaParams
): Promise<RawExtraction> {
  const { apiKey, promptSafeMessage, requestId, signal } = params;

  const nonce = createDelimiterNonce();
  const userPrompt = buildExtractionPrompt(promptSafeMessage, nonce);
  const systemMessage = buildSystemMessage();

  const requestBody = JSON.stringify({
    model: NVIDIA_MODEL,
    messages: [
      { role: 'system', content: systemMessage },
      { role: 'user', content: userPrompt },
    ],
    stream: false,
    temperature: 0.1,
    max_tokens: 4096,
    chat_template_kwargs: {
      enable_thinking: false,
    },
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'briefready_extraction',
        strict: false,
        schema: EXTRACTION_JSON_SCHEMA,
      },
    },
  });

  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRY_ATTEMPTS; attempt += 1) {
    const attemptController = new AbortController();
    let timedOut = false;

    const timeoutId = setTimeout(() => {
      timedOut = true;
      attemptController.abort();
    }, UPSTREAM_TIMEOUT_MS);

    const onCallerAbort = () => attemptController.abort();
    signal?.addEventListener('abort', onCallerAbort, { once: true });

    try {
      const response = await fetch(NVIDIA_NIM_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: requestBody,
        signal: attemptController.signal,
      });

      const rawResponseText = await response.text();
      let payload: ChatCompletionResponse | null = null;
      try {
        payload = rawResponseText ? (JSON.parse(rawResponseText) as ChatCompletionResponse) : null;
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const upstreamMsg =
          typeof payload?.error?.message === 'string'
            ? payload.error.message
            : `NVIDIA NIM returned HTTP ${response.status}`;
        throw new UpstreamHttpError(response.status, upstreamMsg);
      }

      if (!payload) {
        throw new ExtractionError({
          status: 502,
          code: 'MODEL_OUTPUT_INVALID',
          message: 'NVIDIA NIM returned an unreadable response envelope. Please retry.',
          retryable: true,
          requestId,
        });
      }

      const rawOutput = extractAssistantText(payload);
      if (!rawOutput.trim()) {
        throw new ExtractionError({
          status: 502,
          code: 'MODEL_OUTPUT_INVALID',
          message: 'NVIDIA NIM returned an empty response. Please retry your request.',
          retryable: true,
          requestId,
        });
      }

      const cleanedOutput = cleanModelJsonOutput(rawOutput);
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(cleanedOutput);
      } catch {
        throw new ExtractionError({
          status: 502,
          code: 'MODEL_OUTPUT_INVALID',
          message:
            'NVIDIA NIM returned malformed JSON that failed schema validation. Please retry.',
          retryable: true,
          requestId,
        });
      }

      const validated = RawExtractionSchema.safeParse(parsedJson);
      if (!validated.success) {
        const details = validated.error.issues.slice(0, 5).map((issue) => {
          const issuePath = issue.path.length > 0 ? issue.path.join('.') : 'root';
          return `${issuePath}: ${issue.message}`;
        });
        throw new ExtractionError({
          status: 502,
          code: 'MODEL_OUTPUT_INVALID',
          message: 'The extracted response did not match the BriefReady schema. Please retry.',
          retryable: true,
          requestId,
          details,
        });
      }

      return validated.data;
    } catch (err) {
      lastError = err;

      if (err instanceof ExtractionError) {
        throw err;
      }

      if (timedOut) {
        lastError = new ExtractionError({
          status: 504,
          code: 'UPSTREAM_TIMEOUT',
          message: 'Live analysis timed out before NVIDIA NIM finished responding. Please retry.',
          retryable: true,
          requestId,
        });
      } else if (signal?.aborted) {
        throw new ExtractionError({
          status: 499,
          code: 'UPSTREAM_ERROR',
          message: 'Analysis request was cancelled.',
          retryable: true,
          requestId,
        });
      }

      const shouldRetry =
        attempt < MAX_RETRY_ATTEMPTS &&
        !timedOut &&
        isRetryableUpstreamError(err);

      if (!shouldRetry) {
        throw mapNvidiaError(lastError, requestId);
      }

      const baseDelay = 400 * 2 ** attempt;
      const jitter = Math.floor(Math.random() * 250);
      try {
        await sleep(baseDelay + jitter, signal);
      } catch {
        throw new ExtractionError({
          status: 499,
          code: 'UPSTREAM_ERROR',
          message: 'Analysis request was cancelled.',
          retryable: true,
          requestId,
        });
      }
    } finally {
      clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onCallerAbort);
    }
  }

  throw mapNvidiaError(lastError, requestId);
}
