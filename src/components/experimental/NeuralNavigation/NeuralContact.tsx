import { useRef } from 'react';
import styled from 'styled-components';
import { useTranslation } from '../../../i18n';
import { ContactFormSection } from '../../ContactForm/ContactFormSection';
import { ContactForm, FormRow } from '../../ContactForm/ContactFormSection.styles';
import { Copy } from './NeuralContent.styles';
import { neuralCardBackground } from './NeuralNavigation.styles';

const contactFields = ['basedIn', 'workPreference', 'languages', 'focus'] as const;

export const NeuralContact = ({ request }: { request?: typeof fetch }) => {
  const { language, t } = useTranslation();
  const detailsRef = useRef<HTMLDListElement>(null);

  return (
    <ContactLayout>
      <ContactPanel>
        {request && <Copy>{language === 'it'
          ? 'Demo: i messaggi non vengono inviati.'
          : 'Demo: messages are not sent.'}</Copy>}
        <ContactFormSection request={request} inlineFeedback feedbackAlignRef={detailsRef} />
      </ContactPanel>
      <ContactDetails ref={detailsRef} aria-label={t('contact.cardTitle')}>
        {contactFields.map((field) => (
          <div key={field}>
            <dt>{t(`contact.${field}Label`)}</dt>
            <dd>{t(`contact.${field}Value`)}</dd>
          </div>
        ))}
      </ContactDetails>
    </ContactLayout>
  );
};

const ContactLayout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 1fr);
  align-items: stretch;
  gap: ${({ theme }) => theme.spacing[6]};

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    grid-template-columns: minmax(0, 1fr);
    gap: ${({ theme }) => theme.spacing[8]};
  }
`;

const ContactDetails = styled.dl`
  margin: 0;
  display: grid;
  grid-template-rows: repeat(4, 1fr);
  gap: ${({ theme }) => theme.spacing[3]};

  > div {
    display: flex;
    min-width: 0;
    flex-direction: column;
    justify-content: center;
    gap: ${({ theme }) => theme.spacing[1]};
    padding: ${({ theme }) => theme.spacing[3]};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.borderRadius.md};
    background: #0c1112};
  }

  dt {
    color: ${({ theme }) => theme.colors.textLight};
    font: ${({ theme }) => theme.fontSizes.xs}/1.4 ${({ theme }) => theme.fonts.mono};
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    dt { font-size: 0.65rem; }
  }

  dd {
    margin: 0;
    color: ${({ theme }) => theme.colors.text};
    font-size: ${({ theme }) => theme.fontSizes.sm};
    font-weight: ${({ theme }) => theme.fontWeights.medium};
    overflow-wrap: anywhere;
  }

  @media (min-width: 769px) and (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: auto;
  }
`;

const ContactPanel = styled.section`
  min-width: 0;
  padding: ${({ theme }) => theme.spacing[4]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${neuralCardBackground};
  box-shadow: ${({ theme }) => theme.shadows.sm};

  ${Copy} {
    margin-bottom: ${({ theme }) => theme.spacing[4]};
  }

  ${ContactForm} {
    width: 100%;
    gap: ${({ theme }) => theme.spacing[3]};
  }

  ${FormRow} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${({ theme }) => theme.spacing[3]};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    ${FormRow} {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;
