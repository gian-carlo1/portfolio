import { AngularAppEngine, createRequestHandler } from '@angular/ssr';

const angularApp = new AngularAppEngine();

/**
 * Platform-agnostic request handler compatible with Cloudflare Workers.
 */
export async function netlifyOrEdgeHandler(request: Request): Promise<Response> {
  const response = await angularApp.handle(request);
  return response ?? new Response('Not Found', { status: 404 });
}

export const reqHandler = createRequestHandler(netlifyOrEdgeHandler);

export default {
  async fetch(request: Request): Promise<Response> {
    return netlifyOrEdgeHandler(request);
  },
};
