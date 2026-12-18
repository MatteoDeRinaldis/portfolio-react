import React, { FC } from 'react';
import { motion } from 'motion/react';
import { useTranslation } from '../i18n';
import { PrivacyPageWrapper, PrivacyPageContent, PrivacySection, PrivacySubsection, PrivacyList, PrivacyContact } from './PrivacyPolicy.styles';

export const privacyPolicyLastUpdated = '2026-11-06';

type PrivacyCopy = {
  intro: string;
  sections: Array<{ title: string; paragraphs?: string[]; subsections?: Array<{ title: string; paragraphs: string[]; list?: string[] }>; list?: string[] }>;
};

const privacyCopy: Record<'it' | 'en', PrivacyCopy> = {
  it: {
    intro:
      'La presente Privacy Policy descrive come vengono trattati i dati personali degli utenti che visitano il sito portfolio di Matteo De Rinaldis, disponibile all’indirizzo https://matteoderinaldis.com.',

    sections: [
      {
        title: '1. Titolare del trattamento',
        paragraphs: [
          'Il titolare del trattamento dei dati personali è:',
          'Matteo De Rinaldis|Email: matteo_derinaldis@libero.it',
        ],
      },

      {
        title: '2. Dati trattati',
        subsections: [
          {
            title: 'Dati forniti volontariamente',
            paragraphs: [
              'Il modulo di contatto consente agli utenti di fornire volontariamente il proprio nome, indirizzo email e un messaggio.',
              'I dati inseriti nel modulo vengono trasmessi tramite connessione HTTPS a Web3Forms, servizio esterno utilizzato per elaborare la richiesta e inoltrare il messaggio alla casella email del titolare.',
              'Web3Forms opera dall’India e utilizza infrastrutture e sub-responsabili internazionali. I dati inviati possono quindi essere trattati in Paesi diversi, anche tramite l’infrastruttura dei sub-responsabili. Le ubicazioni specifiche possono dipendere dai fornitori utilizzati.',
              'La conservazione di 30 giorni configurata per Web3Forms si applica ai dati delle richieste conservati da Web3Forms; non si applica alle email recapitate nella casella del titolare, che sono conservate separatamente.',
              'Per ulteriori informazioni sul trattamento e sui sub-responsabili, consultare la Privacy Policy di Web3Forms: https://web3forms.com/privacy e il Data Processing Agreement (DPA): https://web3forms.com/dpa',
            ],
          },

          {
            title: 'Dati tecnici',
            paragraphs: [
              'Il sito è ospitato e distribuito tramite Netlify.',
              'Durante la navigazione, i fornitori tecnici utilizzati dal sito possono trattare le informazioni necessarie per fornire, proteggere e mantenere i rispettivi servizi. Tali informazioni possono includere, ad esempio, l’indirizzo IP, informazioni sul browser e sul dispositivo, gli URL richiesti e la data e l’ora delle richieste.',
              'Il titolare del sito non utilizza tali informazioni per finalità pubblicitarie o di profilazione.',
              'Ulteriori informazioni sul trattamento effettuato da Netlify sono disponibili nella relativa Privacy Policy: https://www.netlify.com/privacy/',
            ],
          },

          {
            title: 'File scaricabili',
            paragraphs: [
              'Il curriculum vitae disponibile sul sito è archiviato e distribuito tramite Supabase Storage in uno spazio di archiviazione pubblico.',
              'Quando un utente visualizza o scarica il curriculum, la richiesta viene gestita dall’infrastruttura di Supabase, che può trattare i dati tecnici necessari per fornire e proteggere il servizio secondo la propria Privacy Policy.',
              'Il file contiene esclusivamente informazioni professionali relative al titolare ed è reso pubblicamente disponibile intenzionalmente.',
              'Ulteriori informazioni sono disponibili nella Privacy Policy di Supabase: https://supabase.com/privacy',
            ],
          },
        ],
      },

      {
        title: '3. Analytics e tecnologie di tracciamento',
        paragraphs: [
          'Il sito utilizza Cloudflare Web Analytics per ottenere statistiche aggregate sull’utilizzo del portfolio e informazioni sulle prestazioni delle pagine.',
          'Cloudflare Web Analytics non utilizza cookie o localStorage per finalità di analytics e non utilizza tecniche di fingerprinting per tracciare individualmente i visitatori.',
          'Il sito non utilizza sistemi pubblicitari, cookie di profilazione o altre tecnologie destinate a creare profili degli utenti.',
          'Il sito non utilizza localStorage per conservare in modo persistente le preferenze relative alla lingua o alla modalità di visualizzazione.',
          'Ulteriori informazioni su Cloudflare Web Analytics e sul trattamento dei dati da parte di Cloudflare sono disponibili all’indirizzo: https://www.cloudflare.com/privacypolicy/',
        ],
      },

      {
        title: '4. Finalità e base giuridica',
        paragraphs: [
          'I dati personali forniti volontariamente tramite il modulo di contatto sono trattati per le seguenti finalità:',
          'I dati tecnici e le informazioni aggregate relative all’utilizzo del sito possono inoltre essere trattati per fornire i contenuti e i file richiesti, garantire il corretto funzionamento e la sicurezza del sito e monitorarne le prestazioni.',
          'A seconda delle circostanze e della normativa applicabile, il trattamento può basarsi sulla richiesta volontaria dell’utente, sull’adozione delle misure necessarie per rispondere a tale richiesta, sul consenso ove richiesto e/o sul legittimo interesse del titolare a gestire, proteggere e migliorare il sito e a rispondere alle comunicazioni ricevute.',
        ],
        list: [
          'consentire agli utenti di contattare il titolare;',
          'rispondere alle richieste e ai messaggi ricevuti;',
          'gestire le comunicazioni avviate dagli utenti.',
        ],
      },

      {
        title: '5. Conservazione dei dati',
        paragraphs: [
          'Il periodo di conservazione configurato per Web3Forms è di 30 giorni e si applica alle richieste conservate da Web3Forms. Non riguarda altri dati eventualmente trattati dal servizio secondo le proprie policy e configurazioni.',
          'Le email ricevute dal titolare nella propria casella sono conservate separatamente da Web3Forms e solo per il tempo necessario a gestire la corrispondenza.',
          'I dati tecnici eventualmente trattati dai fornitori di hosting, storage, infrastruttura e analytics sono conservati secondo le rispettive policy e configurazioni del servizio.',
        ],
      },

      {
        title: '6. Servizi esterni e destinatari',
        paragraphs: [
          'Per il funzionamento del sito vengono utilizzati i seguenti servizi esterni:',
          'Netlify: hosting, distribuzione dei contenuti, DNS e infrastruttura HTTPS. Privacy Policy: https://www.netlify.com/privacy/',
          'Web3Forms: elaborazione e inoltro dei messaggi inviati tramite il modulo di contatto. Privacy Policy: https://web3forms.com/privacy. Data Processing Agreement (DPA): https://web3forms.com/dpa',
          'Cloudflare Web Analytics: statistiche aggregate sull’utilizzo del sito e monitoraggio delle prestazioni. Privacy Policy: https://www.cloudflare.com/privacypolicy/',
          'Supabase Storage: archiviazione e distribuzione pubblica del curriculum vitae e di eventuali altri documenti scaricabili. Privacy Policy: https://supabase.com/privacy',
          'Il sito contiene inoltre collegamenti a servizi esterni, tra cui GitHub e LinkedIn. Quando l’utente segue uno di questi collegamenti lascia il presente sito; l’eventuale trattamento dei dati è pertanto disciplinato dalle condizioni e dalle Privacy Policy del rispettivo servizio.',
        ],
      },

      {
        title: '7. Trasferimenti internazionali di dati',
        paragraphs: [
          'Alcuni dei fornitori utilizzati dal sito possono trattare dati in Paesi diversi dalla Svizzera o dal Paese di residenza dell’utente.',
          'Web3Forms dichiara di operare dall’India. L’allegato 3 del suo DPA elenca Hetzner Online GmbH con infrastruttura nell’Unione europea (Germania/Finlandia), CleanTalk e Akismet negli Stati Uniti/a livello globale, Microsoft Clarity negli Stati Uniti/a livello globale, AWS nelle regioni configurate per il servizio, Cloudflare sulla propria rete edge globale e SparrowDesk nella località configurata dal fornitore. Il DPA non specifica quali sub-responsabili o località siano coinvolti per una singola richiesta: ciò non significa che ogni invio venga trattato in tutti questi Paesi o da ciascun sub-responsabile. Per i dettagli consultare: https://web3forms.com/dpa',
          'Il DPA di Web3Forms descrive i trasferimenti internazionali e prevede l’applicazione delle Clausole Contrattuali Standard e, ove applicabile, dell’addendum britannico, quando la normativa applicabile richiede un meccanismo di trasferimento per dati provenienti dallo Spazio economico europeo, dal Regno Unito o dalla Svizzera. Per i dettagli consultare: https://web3forms.com/dpa',
        ],
      },

      {
        title: '8. Diritti degli utenti',
        paragraphs: [
          'Nei casi previsti dalla normativa applicabile, gli utenti possono esercitare i diritti riconosciuti in materia di protezione dei dati personali, tra cui accesso, rettifica, cancellazione, limitazione del trattamento, opposizione e, ove applicabile, portabilità dei dati.',
          'Per richieste relative ai dati personali trattati direttamente dal titolare è possibile contattare:',
          'matteo_derinaldis@libero.it',
          'Gli utenti possono inoltre rivolgersi all’autorità competente in materia di protezione dei dati personali, nei casi previsti dalla normativa applicabile.',
        ],
      },

      {
        title: '9. Modifiche alla Privacy Policy',
        paragraphs: [
          'La presente Privacy Policy può essere aggiornata in seguito a modifiche del sito, dei servizi utilizzati o della normativa applicabile.',
          'La versione aggiornata sarà pubblicata su questa pagina indicando la relativa data di ultimo aggiornamento.',
        ],
      },

      {
        title: '10. Contatti',
        paragraphs: [
          'Per domande relative alla presente Privacy Policy o al trattamento dei dati personali attraverso questo sito è possibile contattare:',
          'Matteo De Rinaldis|matteo_derinaldis@libero.it',
        ],
      },
    ],
  },
  en: {
    intro:
      'This Privacy Policy describes how personal data is handled when users visit the portfolio website of Matteo De Rinaldis, available at https://matteoderinaldis.com.',

    sections: [
      {
        title: '1. Data controller',
        paragraphs: [
          'The controller responsible for the processing of personal data is:',
          'Matteo De Rinaldis|Email: matteo_derinaldis@libero.it',
        ],
      },

      {
        title: '2. Data processed',
        subsections: [
          {
            title: 'Data provided voluntarily',
            paragraphs: [
              'The contact form allows users to voluntarily provide their name, email address and a message.',
              'Information submitted through the form is transmitted over HTTPS to Web3Forms, an external service used to process the request and forward the message to the controller’s email inbox.',
              'Web3Forms operates from India and uses international infrastructure and subprocessors. Submitted data may therefore be processed in different countries, including through subprocessors’ infrastructure. Specific locations may depend on the providers used.',
              'The 30-day retention period configured for Web3Forms applies to submissions stored by Web3Forms; it does not apply to emails delivered to the controller’s inbox, which are stored separately.',
              'For further information about processing and subprocessors, see the Web3Forms Privacy Policy: https://web3forms.com/privacy and Data Processing Agreement (DPA): https://web3forms.com/dpa',
            ],
          },

          {
            title: 'Technical data',
            paragraphs: [
              'The website is hosted and delivered through Netlify.',
              'When users interact with the website, the technical service providers used by the website may process information necessary to provide, secure and maintain their respective services. This may include, for example, IP addresses, browser and device information, requested URLs, and the date and time of requests.',
              'The website owner does not use this information for advertising or profiling purposes.',
              'Further information about Netlify’s processing practices is available in its Privacy Policy: https://www.netlify.com/privacy/',
            ],
          },

          {
            title: 'Downloadable files',
            paragraphs: [
              'The curriculum vitae available on the website is stored and delivered through Supabase Storage using publicly accessible storage.',
              'When a user views or downloads the CV, the request is handled by Supabase infrastructure, which may process technical information necessary to provide and secure the service in accordance with its Privacy Policy.',
              'The file contains only professional information relating to the website owner and is intentionally made publicly available.',
              'Further information is available in the Supabase Privacy Policy: https://supabase.com/privacy',
            ],
          },
        ],
      },

      {
        title: '3. Analytics and tracking technologies',
        paragraphs: [
          'The website uses Cloudflare Web Analytics to obtain aggregated information about the use of the portfolio and the performance of its pages.',
          'Cloudflare Web Analytics does not use cookies or localStorage for analytics purposes and does not use fingerprinting techniques to individually track visitors.',
          'The website does not use advertising systems, profiling cookies or other technologies intended to create user profiles.',
          'The website does not use localStorage to persist language or display mode preferences.',
          'Further information about Cloudflare Web Analytics and Cloudflare’s data processing practices is available at: https://www.cloudflare.com/privacypolicy/',
        ],
      },

      {
        title: '4. Purposes and legal basis',
        paragraphs: [
          'Personal data voluntarily provided through the contact form is processed for the following purposes:',
          'Technical data and aggregated information relating to website usage may also be processed to deliver requested content and files, ensure the proper operation and security of the website, and monitor its performance.',
          'Depending on the circumstances and applicable law, processing may be based on the user’s voluntary request, steps necessary to respond to that request, consent where required and/or the controller’s legitimate interest in operating, securing and improving the website and responding to communications.',
        ],
        list: [
          'allowing users to contact the controller;',
          'responding to requests and messages;',
          'managing communications initiated by users.',
        ],
      },

      {
        title: '5. Data retention',
        paragraphs: [
          'The retention period configured for Web3Forms is 30 days and applies to submissions stored by Web3Forms. It does not cover other data the service may process under its own policies and service configurations.',
          'Emails received in the controller’s inbox are stored separately from Web3Forms and retained only as long as necessary to manage the correspondence.',
          'Technical information processed by hosting, storage, infrastructure and analytics providers is retained according to their respective policies and service configurations.',
        ],
      },

      {
        title: '6. External services and recipients',
        paragraphs: [
          'The website uses the following external services:',
          'Netlify: hosting, content delivery, DNS and HTTPS infrastructure. Privacy Policy: https://www.netlify.com/privacy/',
          'Web3Forms: processing and forwarding of messages submitted through the contact form. Privacy Policy: https://web3forms.com/privacy. Data Processing Agreement (DPA): https://web3forms.com/dpa',
          'Cloudflare Web Analytics: aggregated website usage statistics and performance monitoring. Privacy Policy: https://www.cloudflare.com/privacypolicy/',
          'Supabase Storage: public storage and delivery of the curriculum vitae and any other downloadable documents. Privacy Policy: https://supabase.com/privacy',
          'The website also contains links to external services, including GitHub and LinkedIn. When users follow one of these links, they leave this website and any subsequent processing of personal data is governed by the terms and Privacy Policy of the respective service.',
        ],
      },

      {
        title: '7. International data transfers',
        paragraphs: [
          'Some service providers used by the website may process data in countries other than Switzerland or the user’s country of residence.',
          'Web3Forms states that it operates from India. Annex 3 of its DPA lists Hetzner Online GmbH infrastructure in the European Union (Germany/Finland); CleanTalk and Akismet in the United States/global; Microsoft Clarity in the United States/global; AWS regions as configured for the service; Cloudflare’s global edge network; and SparrowDesk at the location configured by the provider. The DPA does not specify which subprocessors or locations are involved for any particular submission; this does not mean every submission is processed in all these countries or by every listed subprocessor. For details, see: https://web3forms.com/dpa',
          'Web3Forms’ DPA describes international transfers and states that the Standard Contractual Clauses and, where applicable, the UK Addendum apply when data protection law requires a transfer mechanism for data transferred from the European Economic Area, the United Kingdom or Switzerland. For details, see: https://web3forms.com/dpa',
        ],
      },

      {
        title: '8. User rights',
        paragraphs: [
          'Where provided by applicable law, users may exercise data protection rights including access, rectification, erasure, restriction of processing, objection and, where applicable, data portability.',
          'For requests concerning personal data processed directly by the controller, users may contact:',
          'matteo_derinaldis@libero.it',
          'Users may also contact the competent data protection supervisory authority where provided by applicable law.',
        ],
      },

      {
        title: '9. Changes to this Privacy Policy',
        paragraphs: [
          'This Privacy Policy may be updated following changes to the website, the services used or applicable legal requirements.',
          'The updated version will be published on this page together with its revised last updated date.',
        ],
      },

      {
        title: '10. Contact',
        paragraphs: [
          'For questions concerning this Privacy Policy or the processing of personal data through this website, please contact:',
          'Matteo De Rinaldis|matteo_derinaldis@libero.it',
        ],
      },
    ],
  },
};

const emphasizedPrivacyTerm = /^(?:Matteo De Rinaldis|Cloudflare Web Analytics|Microsoft Clarity|Hetzner Online GmbH|Supabase Storage|Web3Forms|Netlify|Supabase|Cloudflare|GitHub|LinkedIn|CleanTalk|Akismet|SparrowDesk|AWS|localStorage|HTTPS)$/i;

const renderPrivacyText = (text: string) => (
  text.split(/(https?:\/\/[^\s<>"']+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|Matteo De Rinaldis|Cloudflare Web Analytics|Microsoft Clarity|Hetzner Online GmbH|Supabase Storage|Web3Forms|Netlify|Supabase|Cloudflare|GitHub|LinkedIn|CleanTalk|Akismet|SparrowDesk|\bAWS\b|\blocalStorage\b|\bHTTPS\b)/gi)
    .map((part, index) => {
      if (/^https?:\/\//i.test(part)) {
        const url = part.replace(/[.,;:!?]+$/, '');
        const trailingPunctuation = part.slice(url.length);
        return (
          <React.Fragment key={index}>
            <a href={url} target="_blank" rel="noopener noreferrer"><strong><em>{url}</em></strong></a>
            {trailingPunctuation}
          </React.Fragment>
        );
      }

      if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(part)) {
        return <a key={index} href={`mailto:${part}`}><strong><em>{part}</em></strong></a>;
      }

      return emphasizedPrivacyTerm.test(part)
        ? <strong key={index}><em>{part}</em></strong>
        : part;
    })
);

export const PrivacyPolicy: FC = () => {
  const { language } = useTranslation();
  const copy = privacyCopy[language];

  return (
    <PrivacyPageWrapper>
      <PrivacyPageContent
        as={motion.article}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <p>{renderPrivacyText(copy.intro)}</p>
        {copy.sections.map((section) => (
          <PrivacySection key={section.title}>
            <h3>{section.title}</h3>
            {section.paragraphs?.map((paragraph) => paragraph.includes('|')
              ? <PrivacyContact key={paragraph}>{paragraph.split('|').map((line) => <React.Fragment key={line}>{renderPrivacyText(line)}<br /></React.Fragment>)}</PrivacyContact>
              : <p key={paragraph}>{renderPrivacyText(paragraph)}</p>)}
            {section.subsections?.map((subsection) => (
              <PrivacySubsection key={subsection.title}>
                <h4>{subsection.title}</h4>
                {subsection.paragraphs.map((paragraph) => <p key={paragraph}>{renderPrivacyText(paragraph)}</p>)}
                {subsection.list ? <PrivacyList>{subsection.list.map((item) => <li key={item}>{renderPrivacyText(item)}</li>)}</PrivacyList> : null}
              </PrivacySubsection>
            ))}
            {section.list ? <PrivacyList>{section.list.map((item) => <li key={item}>{renderPrivacyText(item)}</li>)}</PrivacyList> : null}
          </PrivacySection>
        ))}
      </PrivacyPageContent>
    </PrivacyPageWrapper>
  );
};
