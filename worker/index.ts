import { MAX_REQUEST_BODY_BYTES } from '../shared/extraction/constants';
import {
  createRequestId,
  ExtractionError,
  toErrorResponse,
} from '../shared/extraction/errors';
import {
  handleAnalyzeMessage,
  handleHealthCheck,
} from '../shared/extraction/handler';

export interface Env {
  NVIDIA_API_KEY?: string;
  ALLOWED_ORIGINS?: string;
}

function buildCorsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin');
  const rawAllowlist = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Request-Id',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };

  if (rawAllowlist.length > 0) {
    if (origin && rawAllowlist.includes(origin)) {
      headers['Access-Control-Allow-Origin'] = origin;
    }
  } else {
    headers['Access-Control-Allow-Origin'] = '*';
  }

  return headers;
}

function jsonResponse(
  data: unknown,
  status: number,
  requestId: string,
  corsHeaders: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
      'X-Request-Id': requestId,
      ...corsHeaders,
    },
  });
}

async function readBoundedJson(request: Request, requestId: string): Promise<unknown> {
  const contentType = request.headers.get('Content-Type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new ExtractionError({
      status: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
      message: 'Content-Type must be application/json.',
      retryable: false,
      requestId,
    });
  }

  const contentLength = request.headers.get('Content-Length');
  if (contentLength && Number(contentLength) > MAX_REQUEST_BODY_BYTES) {
    throw new ExtractionError({
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request body exceeds the maximum allowed size.',
      retryable: false,
      requestId,
    });
  }

  const rawText = await request.text();
  const byteLength = new TextEncoder().encode(rawText).byteLength;
  if (byteLength > MAX_REQUEST_BODY_BYTES) {
    throw new ExtractionError({
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request body exceeds the maximum allowed size.',
      retryable: false,
      requestId,
    });
  }

  if (!rawText.trim()) {
    throw new ExtractionError({
      status: 400,
      code: 'INVALID_REQUEST',
      message: 'Request body cannot be empty.',
      retryable: false,
      requestId,
    });
  }

  try {
    return JSON.parse(rawText);
  } catch {
    throw new ExtractionError({
      status: 400,
      code: 'INVALID_REQUEST',
      message: 'Malformed JSON body.',
      retryable: false,
      requestId,
    });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const incomingId = request.headers.get('X-Request-Id');
    const requestId =
      incomingId && /^[a-zA-Z0-9_-]{1,64}$/.test(incomingId)
        ? incomingId
        : createRequestId();
    const corsHeaders = buildCorsHeaders(request, env);
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    try {
      if (pathname === '/api/health') {
        if (request.method !== 'GET') {
          throw new ExtractionError({
            status: 405,
            code: 'METHOD_NOT_ALLOWED',
            message: 'Use GET for /api/health.',
            retryable: false,
            requestId,
          });
        }
        return jsonResponse(handleHealthCheck(env.NVIDIA_API_KEY), 200, requestId, corsHeaders);
      }

      if (pathname === '/api/analyze') {
        if (request.method !== 'POST') {
          throw new ExtractionError({
            status: 405,
            code: 'METHOD_NOT_ALLOWED',
            message: 'Use POST for /api/analyze.',
            retryable: false,
            requestId,
          });
        }

        const body = await readBoundedJson(request, requestId);
        const result = await handleAnalyzeMessage(body, {
          apiKey: env.NVIDIA_API_KEY,
          requestId,
          signal: request.signal,
        });

        return jsonResponse(result, 200, requestId, corsHeaders);
      }

      throw new ExtractionError({
        status: 404,
        code: 'NOT_FOUND',
        message: 'API route not found.',
        retryable: false,
        requestId,
      });
    } catch (err) {
      const { status, body } = toErrorResponse(err, requestId);
      return jsonResponse(body, status, requestId, corsHeaders);
    }
  },
};
