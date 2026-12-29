import express, { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAX_REQUEST_BODY_BYTES } from './shared/extraction/constants';
import {
  createRequestId,
  ExtractionError,
  toErrorResponse,
} from './shared/extraction/errors';
import {
  handleAnalyzeMessage,
  handleHealthCheck,
} from './shared/extraction/handler';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers for API responses
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const incomingId = req.header('x-request-id');
    const requestId =
      incomingId && /^[a-zA-Z0-9_-]{1,64}$/.test(incomingId)
        ? incomingId
        : createRequestId();
    res.locals.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Strict bounded JSON parsing for API routes
  app.use('/api', express.json({ limit: MAX_REQUEST_BODY_BYTES, strict: true }));

  // Handle body-parser syntax and payload-size errors as clean JSON envelopes
  app.use('/api', (err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (!err) {
      next();
      return;
    }
    const requestId = (res.locals.requestId as string) || createRequestId();
    const typedErr = err as { type?: string; status?: number };

    if (typedErr.type === 'entity.too.large' || typedErr.status === 413) {
      const { status, body } = toErrorResponse(
        new ExtractionError({
          status: 413,
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Request body exceeds the maximum allowed size.',
          retryable: false,
          requestId,
        }),
        requestId
      );
      res.status(status).json(body);
      return;
    }

    if (err instanceof SyntaxError && 'body' in err) {
      const { status, body } = toErrorResponse(
        new ExtractionError({
          status: 400,
          code: 'INVALID_REQUEST',
          message: 'Malformed JSON body.',
          retryable: false,
          requestId,
        }),
        requestId
      );
      res.status(status).json(body);
      return;
    }

    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json(handleHealthCheck(process.env.NVIDIA_API_KEY));
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    const requestId = (res.locals.requestId as string) || createRequestId();

    const contentType = req.header('content-type') ?? '';
    if (!contentType.toLowerCase().includes('application/json')) {
      const { status, body } = toErrorResponse(
        new ExtractionError({
          status: 415,
          code: 'UNSUPPORTED_MEDIA_TYPE',
          message: 'Content-Type must be application/json.',
          retryable: false,
          requestId,
        }),
        requestId
      );
      res.status(status).json(body);
      return;
    }

    const abortController = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    try {
      const result = await handleAnalyzeMessage(req.body, {
        apiKey: process.env.NVIDIA_API_KEY,
        requestId,
        signal: abortController.signal,
      });
      res.status(200).json(result);
    } catch (err) {
      if (res.headersSent) return;
      const { status, body } = toErrorResponse(err, requestId);
      res.status(status).json(body);
    }
  });

  app.all('/api/{*splat}', (_req: Request, res: Response) => {
    const requestId = (res.locals.requestId as string) || createRequestId();
    const { status, body } = toErrorResponse(
      new ExtractionError({
        status: 404,
        code: 'NOT_FOUND',
        message: 'API route not found.',
        retryable: false,
        requestId,
      }),
      requestId
    );
    res.status(status).json(body);
  });

  const distPath = path.resolve(__dirname, 'dist');
  if (IS_PRODUCTION && fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`BriefReady server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BriefReady server:', err);
  process.exit(1);
});
