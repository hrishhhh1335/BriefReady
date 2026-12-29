export type ApiErrorCode =
  | 'INVALID_REQUEST'
  | 'INPUT_TOO_SHORT'
  | 'INPUT_TOO_LONG'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'PROMPT_INJECTION_BLOCKED'
  | 'API_KEY_MISSING'
  | 'INVALID_API_KEY'
  | 'RATE_LIMITED'
  | 'MODEL_OUTPUT_INVALID'
  | 'UPSTREAM_TIMEOUT'
  | 'UPSTREAM_ERROR'
  | 'NOT_FOUND'
  | 'METHOD_NOT_ALLOWED'
  | 'INTERNAL_ERROR';

export interface ApiErrorEnvelope {
  error: {
    code: ApiErrorCode;
    message: string;
    retryable: boolean;
    requestId: string;
    details?: string[];
  };
}

export class ExtractionError extends Error {
  public readonly status: number;
  public readonly code: ApiErrorCode;
  public readonly retryable: boolean;
  public readonly requestId: string;
  public readonly details?: string[];

  constructor(params: {
    status: number;
    code: ApiErrorCode;
    message: string;
    retryable: boolean;
    requestId: string;
    details?: string[];
  }) {
    super(params.message);
    this.name = 'ExtractionError';
    this.status = params.status;
    this.code = params.code;
    this.retryable = params.retryable;
    this.requestId = params.requestId;
    this.details = params.details;
  }
}

export function createRequestId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function toErrorResponse(
  error: unknown,
  fallbackRequestId: string
): { status: number; body: ApiErrorEnvelope } {
  if (error instanceof ExtractionError) {
    return {
      status: error.status,
      body: {
        error: {
          code: error.code,
          message: error.message,
          retryable: error.retryable,
          requestId: error.requestId,
          ...(error.details && error.details.length > 0 ? { details: error.details } : {}),
        },
      },
    };
  }

  return {
    status: 500,
    body: {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred while processing the request. Please try again.',
        retryable: true,
        requestId: fallbackRequestId,
      },
    },
  };
}
