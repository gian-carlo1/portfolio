import {
  CONTACT_ENDPOINT,
  ContactError,
  ContactMessage,
  isHoneypotFilled,
  parseContactMessage,
} from '../app/core/contact/contact-message';
import { PORTFOLIO_PROFILE } from '../app/data/portfolio-content';

/** Cloudflare `send_email` binding, structured form (see Email Service docs). */
export interface SendEmailBinding {
  send(message: {
    from: string | { email: string; name: string };
    to: string;
    replyTo?: string;
    subject: string;
    text: string;
  }): Promise<unknown>;
}

/** Cloudflare rate limiting binding. */
export interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/** Bindings and vars the contact endpoint reads; all optional so a missing one answers 503, not a crash. */
export interface ContactEnv {
  readonly CONTACT_EMAIL?: SendEmailBinding;
  readonly CONTACT_LIMITER?: RateLimitBinding;
  /** Sender address on a domain onboarded to Cloudflare Email Service. */
  readonly CONTACT_FROM?: string;
  /** Turnstile secret key, set with `wrangler secret put TURNSTILE_SECRET`. */
  readonly TURNSTILE_SECRET?: string;
}

const MAX_BODY_BYTES = 10_000;
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TOKEN_MAX = 2048;

export function isContactRequest(request: Request): boolean {
  return new URL(request.url).pathname === CONTACT_ENDPOINT;
}

const json = (status: number, body: { ok: true } | { error: ContactError }, headers: HeadersInit = {}): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });

const fail = (status: number, error: ContactError): Response => json(status, { error });

/** Handles `POST /api/contact`: checks the request, then emails the message to the site owner. */
export async function handleContact(request: Request, env: ContactEnv): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return fail(403, 'forbidden');
  }
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) {
    return fail(415, 'invalid');
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return fail(413, 'invalid');
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, 'invalid');
  }

  // Bots get the same answer as people, so they cannot tell they were caught.
  if (isHoneypotFilled(body)) {
    return json(200, { ok: true });
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (env.CONTACT_LIMITER && !(await env.CONTACT_LIMITER.limit({ key: ip })).success) {
    return fail(429, 'rate_limited');
  }

  const message = parseContactMessage(body);
  if (!message) {
    return fail(400, 'invalid');
  }
  if (!env.CONTACT_EMAIL || !env.CONTACT_FROM || !env.TURNSTILE_SECRET) {
    return fail(503, 'not_configured');
  }
  if (!(await verifyTurnstile(body, ip, env.TURNSTILE_SECRET))) {
    return fail(403, 'captcha_failed');
  }

  try {
    await env.CONTACT_EMAIL.send(toEmail(message, env.CONTACT_FROM));
  } catch (error) {
    console.error('Contact email failed', (error as { code?: string }).code ?? error);
    return fail(502, 'send_failed');
  }
  return json(200, { ok: true });
}

/** Asks Cloudflare whether the form's Turnstile token is genuine and unused. */
async function verifyTurnstile(body: unknown, ip: string, secret: string): Promise<boolean> {
  const token = (body as Record<string, unknown>)['turnstileToken'];
  if (typeof token !== 'string' || token.length === 0 || token.length > TOKEN_MAX) {
    return false;
  }
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token, ...(ip !== 'unknown' && { remoteip: ip }) }),
    });
    const result = (await response.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (!result.success) {
      console.warn('Turnstile rejected the token', result['error-codes']);
    }
    return result.success === true;
  } catch (error) {
    console.error('Turnstile check failed', error);
    return false;
  }
}

function toEmail(message: ContactMessage, from: string) {
  return {
    from: { email: from, name: 'Portfolio contact form' },
    to: PORTFOLIO_PROFILE.email,
    replyTo: message.email,
    subject: `Portfolio: message from ${message.name}`,
    text: `${message.message}\n\n— ${message.name} <${message.email}>\nSent from the portfolio contact form.`,
  };
}
