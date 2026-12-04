import { PORTFOLIO_PROFILE } from '../portfolio-content';
import { GARANTE_URL, list, p, PrivacyText } from '../privacy-content';

const { name, email, emailHref } = PORTFOLIO_PROFILE;

export const EN_PRIVACY: PrivacyText = {
  title: 'Privacy notice',
  metaTitle: `Privacy notice — ${name}`,
  description: `How ${name}'s portfolio handles the personal data sent through its contact form.`,
  back: '← Portfolio',
  updated: 'Last updated: 4 December 2026',
  intro:
    'This site has no analytics, no ads and no tracking. The only personal data it handles is what you send through the contact form.',
  sections: [
    {
      id: 'controller',
      heading: 'Who is responsible for your data',
      blocks: [p(`${name}, reachable at `, { text: email, href: emailHref }, '.')],
    },
    {
      id: 'data',
      heading: 'What is collected',
      blocks: [
        p('When you send a message, I receive:'),
        list(
          'your name, email address and message',
          'your IP address, used briefly to block spam and limit how many messages can be sent'
        ),
        p(
          'The form is also protected by Cloudflare Turnstile, which checks that you are not a bot. It looks at technical details from your browser, but it does not use them for tracking or advertising.'
        ),
      ],
    },
    {
      id: 'purpose',
      heading: 'Why, and on what legal basis',
      blocks: [
        list(
          'To reply to you. You asked to be contacted, so I use your details to answer (Art. 6(1)(b) GDPR).',
          'To keep the form free of spam and abuse. This is my legitimate interest in protecting the site (Art. 6(1)(f) GDPR).'
        ),
        p('Your data is never sold, shared for marketing or used for anything else.'),
      ],
    },
    {
      id: 'recipients',
      heading: 'Who handles it',
      blocks: [
        list(
          'Cloudflare, Inc. hosts the site, runs the spam check and delivers the message to my inbox.',
          'Google stores it in my Gmail inbox.'
        ),
        p(
          "Both providers may process data outside the EU, mainly in the United States. Those transfers are covered by the EU-US Data Privacy Framework and the European Commission's Standard Contractual Clauses."
        ),
      ],
    },
    {
      id: 'retention',
      heading: 'How long it is kept',
      blocks: [
        p(
          'The site itself does not store your message: it goes straight to my inbox. I keep it until our conversation ends, then for up to 12 months, and after that I delete it. You can ask me to delete it sooner at any time.'
        ),
      ],
    },
    {
      id: 'rights',
      heading: 'Your rights',
      blocks: [
        p(
          'You can ask to see, correct, delete or download a copy of your data. You can also ask me to limit how I use it or object to how it is used. Just email me at the address above.'
        ),
        p(
          'If you think your data has been mishandled, you can complain to the Italian data protection authority, the ',
          { text: 'Garante per la protezione dei dati personali', href: GARANTE_URL },
          ', or to the authority in your own EU country.'
        ),
      ],
    },
    {
      id: 'cookies',
      heading: 'Cookies',
      blocks: [
        p(
          'This site does not use tracking cookies. Your light or dark theme choice is saved only in your browser and is never sent anywhere. Turnstile may use strictly necessary technical data to work.'
        ),
      ],
    },
  ],
};
