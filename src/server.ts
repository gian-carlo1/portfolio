import { AngularAppEngine, createRequestHandler } from '@angular/ssr';
import { ContactEnv, handleContact, isContactRequest } from './server/contact-endpoint';

const angularApp = new AngularAppEngine();

/** Platform-agnostic request handler for Cloudflare Workers; `env` is empty under `ng serve`. */
export async function netlifyOrEdgeHandler(request: Request, env: ContactEnv = {}): Promise<Response> {
  if (isContactRequest(request)) {
    return handleContact(request, env);
  }
  const response = await angularApp.handle(request);
  return response ?? new Response('Not Found', { status: 404 });
}

export const reqHandler = createRequestHandler((request) => netlifyOrEdgeHandler(request));

export default {
  async fetch(request: Request, env: ContactEnv): Promise<Response> {
    return netlifyOrEdgeHandler(request, env);
  },
};
