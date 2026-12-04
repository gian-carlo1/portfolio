/** Contact form limits, shared by the form and the Worker endpoint that checks them again. */
export const CONTACT_ENDPOINT = '/api/contact';
export const NAME_MAX = 100;
export const EMAIL_MAX = 254;
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 2000;

/** What the form posts; `website` is the honeypot. */
export interface ContactRequest {
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly website: string;
}

/** What the form sends: its fields plus the Turnstile token. */
export interface ContactPayload extends ContactRequest {
  readonly turnstileToken: string;
}

export interface ContactMessage {
  readonly name: string;
  readonly email: string;
  readonly message: string;
}

/** Error codes the endpoint answers with, so the form can say what went wrong. */
export type ContactError =
  'invalid' | 'rate_limited' | 'captcha_failed' | 'not_configured' | 'send_failed' | 'forbidden';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** The trimmed message when every field is valid, otherwise `undefined`; line breaks in the name are dropped. */
export function parseContactMessage(body: unknown): ContactMessage | undefined {
  const input = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
  const name = text(input['name']).replace(/[\r\n]+/g, ' ');
  const email = text(input['email']);
  const message = text(input['message']);
  const valid =
    name.length > 0 &&
    name.length <= NAME_MAX &&
    email.length <= EMAIL_MAX &&
    EMAIL_PATTERN.test(email) &&
    message.length >= MESSAGE_MIN &&
    message.length <= MESSAGE_MAX;
  return valid ? { name, email, message } : undefined;
}

/** True when the hidden `website` field was filled in, which only bots do. */
export function isHoneypotFilled(body: unknown): boolean {
  return typeof body === 'object' && body !== null && text((body as Record<string, unknown>)['website']) !== '';
}
