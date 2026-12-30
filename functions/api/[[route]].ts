import worker, { Env } from '../../worker/index';

interface PagesFunctionContext {
  request: Request;
  env: Env;
}

export async function onRequest(context: PagesFunctionContext): Promise<Response> {
  return worker.fetch(context.request, context.env);
}
