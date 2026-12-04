import { PORTFOLIO_PROFILE } from '../portfolio-content';
import { GARANTE_URL, list, p, PrivacyText } from '../privacy-content';

const { name, email, emailHref } = PORTFOLIO_PROFILE;

export const IT_PRIVACY: PrivacyText = {
  title: 'Informativa sulla privacy',
  metaTitle: `Informativa sulla privacy — ${name}`,
  description: `Come il portfolio di ${name} tratta i dati personali inviati con il modulo di contatto.`,
  back: '← Portfolio',
  updated: 'Ultimo aggiornamento: 4 dicembre 2026',
  intro:
    'Questo sito non usa strumenti di analisi, pubblicità o tracciamento. Gli unici dati personali che tratta sono quelli che invii con il modulo di contatto.',
  sections: [
    {
      id: 'controller',
      heading: 'Chi è responsabile dei tuoi dati',
      blocks: [
        p(`Il titolare del trattamento è ${name}, contattabile all’indirizzo `, { text: email, href: emailHref }, '.'),
      ],
    },
    {
      id: 'data',
      heading: 'Quali dati vengono raccolti',
      blocks: [
        p('Quando invii un messaggio, ricevo:'),
        list(
          'il tuo nome, il tuo indirizzo email e il messaggio',
          'il tuo indirizzo IP, usato per poco tempo per bloccare lo spam e limitare il numero di messaggi inviabili'
        ),
        p(
          'Il modulo è protetto anche da Cloudflare Turnstile, che verifica che tu non sia un bot. Turnstile esamina alcuni dati tecnici del tuo browser, ma non li usa per tracciamento o pubblicità.'
        ),
      ],
    },
    {
      id: 'purpose',
      heading: 'Perché, e su quale base giuridica',
      blocks: [
        list(
          'Per risponderti. Mi hai scritto per avere una risposta, quindi uso i tuoi dati per farlo (art. 6, par. 1, lett. b GDPR).',
          'Per proteggere il modulo da spam e abusi. È il mio legittimo interesse a proteggere il sito (art. 6, par. 1, lett. f GDPR).'
        ),
        p('I tuoi dati non vengono mai venduti, ceduti per marketing o usati per altri scopi.'),
      ],
    },
    {
      id: 'recipients',
      heading: 'Chi li tratta',
      blocks: [
        list(
          'Cloudflare, Inc. ospita il sito, esegue il controllo anti-spam e consegna il messaggio alla mia casella di posta.',
          'Google lo conserva nella mia casella Gmail.'
        ),
        p(
          'Entrambi i fornitori possono trattare i dati fuori dall’UE, soprattutto negli Stati Uniti. Questi trasferimenti sono coperti dall’EU-US Data Privacy Framework e dalle clausole contrattuali tipo della Commissione europea.'
        ),
      ],
    },
    {
      id: 'retention',
      heading: 'Per quanto tempo vengono conservati',
      blocks: [
        p(
          'Il sito non conserva il tuo messaggio: arriva direttamente nella mia casella di posta. Lo conservo fino alla fine della nostra conversazione, poi per un massimo di 12 mesi, dopodiché lo cancello. Puoi chiedermi di cancellarlo prima in qualsiasi momento.'
        ),
      ],
    },
    {
      id: 'rights',
      heading: 'I tuoi diritti',
      blocks: [
        p(
          'Puoi chiedere di accedere ai tuoi dati, correggerli, cancellarli o riceverne una copia. Puoi anche chiedere di limitarne l’uso od opporti al trattamento. Basta scrivermi all’indirizzo indicato sopra.'
        ),
        p(
          'Se ritieni che i tuoi dati siano stati trattati in modo scorretto, puoi presentare reclamo al ',
          { text: 'Garante per la protezione dei dati personali', href: GARANTE_URL },
          ' o all’autorità del tuo Paese UE.'
        ),
      ],
    },
    {
      id: 'cookies',
      heading: 'Cookie',
      blocks: [
        p(
          'Questo sito non usa cookie di tracciamento. La scelta del tema chiaro o scuro resta salvata solo nel tuo browser e non viene inviata a nessuno. Turnstile può usare dati tecnici strettamente necessari al suo funzionamento.'
        ),
      ],
    },
  ],
};
