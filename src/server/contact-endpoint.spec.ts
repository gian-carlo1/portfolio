import { parseContactMessage } from '../app/core/contact/contact-message';
import { PORTFOLIO_PROFILE } from '../app/data/portfolio-content';
import { ContactEnv, handleContact, isContactRequest, RateLimitBinding, SendEmailBinding } from './contact-endpoint';

const VALID = {
  name: 'Maria Rossi',
  email: 'maria@example.com',
  message: 'We are hiring a senior Angular developer.',
  website: '',
  turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX',
};

/** Request-shaped stub: browsers drop `Origin` from a constructed `Request`, but not from bare `Headers`. */
function post(body: unknown, headers: Record<string, string> = {}, method = 'POST'): Request {
  return {
    method,
    url: 'https://portfolio.example.workers.dev/api/contact',
    headers: new Headers({
      'Content-Type': 'application/json',
      Origin: 'https://portfolio.example.workers.dev',
      ...headers,
    }),
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  } as unknown as Request;
}

describe('contact endpoint', () => {
  let mail: jasmine.SpyObj<SendEmailBinding>;
  let limiter: jasmine.SpyObj<RateLimitBinding>;
  let env: ContactEnv;
  let siteverify: jasmine.Spy<typeof fetch>;

  beforeEach(() => {
    siteverify = spyOn(window, 'fetch').and.callFake(async () => new Response('{"success":true}'));
    mail = jasmine.createSpyObj<SendEmailBinding>('mail', { send: Promise.resolve({ messageId: '1' }) });
    limiter = jasmine.createSpyObj<RateLimitBinding>('limiter', { limit: Promise.resolve({ success: true }) });
    env = {
      CONTACT_EMAIL: mail,
      CONTACT_LIMITER: limiter,
      CONTACT_FROM: 'contact@example.com',
      TURNSTILE_SECRET: 'test-secret',
    };
  });

  it('should only claim its own path', () => {
    expect(isContactRequest(post(VALID))).toBeTrue();
    expect(isContactRequest(new Request('https://portfolio.example.workers.dev/it/'))).toBeFalse();
  });

  it('should email a valid message to the owner with a reply-to of the sender', async () => {
    const response = await handleContact(post(VALID), env);

    expect(response.status).toBe(200);
    expect(mail.send).toHaveBeenCalledOnceWith(
      jasmine.objectContaining({
        to: PORTFOLIO_PROFILE.email,
        from: { email: 'contact@example.com', name: 'Portfolio contact form' },
        replyTo: 'maria@example.com',
        subject: 'Portfolio: message from Maria Rossi',
      })
    );
    expect(limiter.limit).toHaveBeenCalledWith({ key: 'unknown' });
  });

  it('should check the Turnstile token with the secret and the visitor IP before sending', async () => {
    await handleContact(post(VALID, { 'CF-Connecting-IP': '203.0.113.7' }), env);

    const [url, init] = siteverify.calls.mostRecent().args;
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    expect(JSON.parse(init!.body as string)).toEqual({
      secret: 'test-secret',
      response: 'XXXX.DUMMY.TOKEN.XXXX',
      remoteip: '203.0.113.7',
    });
    expect(mail.send).toHaveBeenCalled();
  });

  it('should answer 403 without sending when Turnstile rejects the token', async () => {
    spyOn(console, 'warn');
    siteverify.and.callFake(async () => new Response('{"success":false,"error-codes":["timeout-or-duplicate"]}'));

    const response = await handleContact(post(VALID), env);

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: 'captcha_failed' });
    expect(console.warn).toHaveBeenCalledWith('Turnstile rejected the token', ['timeout-or-duplicate']);
    expect(mail.send).not.toHaveBeenCalled();
  });

  it('should answer 403 without asking Cloudflare when the token is missing or oversized', async () => {
    const statuses = await Promise.all([
      handleContact(post({ ...VALID, turnstileToken: '' }), env),
      handleContact(post({ ...VALID, turnstileToken: 'x'.repeat(2049) }), env),
    ]).then((responses) => responses.map((r) => r.status));

    expect(statuses).toEqual([403, 403]);
    expect(siteverify).not.toHaveBeenCalled();
    expect(mail.send).not.toHaveBeenCalled();
  });

  it('should answer 403 when Cloudflare cannot be reached', async () => {
    spyOn(console, 'error');
    siteverify.and.rejectWith(new TypeError('Failed to fetch'));

    expect((await handleContact(post(VALID), env)).status).toBe(403);
    expect(mail.send).not.toHaveBeenCalled();
  });

  it('should pretend to accept a filled honeypot without sending', async () => {
    const response = await handleContact(post({ ...VALID, website: 'https://spam.example' }), env);

    expect(response.status).toBe(200);
    expect(mail.send).not.toHaveBeenCalled();
  });

  it('should reject invalid input, wrong methods, foreign origins and non-JSON bodies', async () => {
    const statuses = await Promise.all([
      handleContact(post({ ...VALID, email: 'maria@' }), env),
      handleContact(post('{not json'), env),
      handleContact(post(VALID, {}, 'GET'), env),
      handleContact(post(VALID, { Origin: 'https://evil.example' }), env),
      handleContact(post(VALID, { 'Content-Type': 'text/plain' }), env),
      handleContact(post({ ...VALID, message: 'x'.repeat(20_000) }), env),
    ]).then((responses) => responses.map((r) => r.status));

    expect(statuses).toEqual([400, 400, 405, 403, 415, 413]);
    expect(mail.send).not.toHaveBeenCalled();
  });

  it('should answer 429 when the sender is over the rate limit', async () => {
    limiter.limit.and.resolveTo({ success: false });

    const response = await handleContact(post(VALID, { 'CF-Connecting-IP': '203.0.113.7' }), env);

    expect(response.status).toBe(429);
    expect(limiter.limit).toHaveBeenCalledWith({ key: '203.0.113.7' });
    expect(mail.send).not.toHaveBeenCalled();
  });

  it('should answer 503 while the sender address or the Turnstile secret is missing', async () => {
    const responses = await Promise.all([
      handleContact(post(VALID), { ...env, CONTACT_FROM: '' }),
      handleContact(post(VALID), { ...env, TURNSTILE_SECRET: undefined }),
    ]);

    expect(responses.map((r) => r.status)).toEqual([503, 503]);
    expect(await responses[1].json()).toEqual({ error: 'not_configured' });
  });

  it('should answer 502 when Email Service refuses the message', async () => {
    spyOn(console, 'error');
    mail.send.and.rejectWith(Object.assign(new Error('nope'), { code: 'E_SENDER_DOMAIN_NOT_AVAILABLE' }));

    const response = await handleContact(post(VALID), env);

    expect(response.status).toBe(502);
    expect(console.error).toHaveBeenCalledWith('Contact email failed', 'E_SENDER_DOMAIN_NOT_AVAILABLE');
  });
});

describe('parseContactMessage', () => {
  it('should trim fields and flatten line breaks in the name', () => {
    expect(parseContactMessage({ ...VALID, name: ' Maria\r\nBcc: x@y.z ', message: `  ${VALID.message}  ` })).toEqual({
      name: 'Maria Bcc: x@y.z',
      email: VALID.email,
      message: VALID.message,
    });
  });

  it('should reject a message that is too short once trimmed', () => {
    expect(parseContactMessage({ ...VALID, message: `   short message   ` })).toBeUndefined();
  });
});
