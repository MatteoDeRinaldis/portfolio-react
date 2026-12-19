import { useRef, useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import styled from 'styled-components';
import { getLocalizedSkillCategories } from '../../../data/cv';
import { useTranslation } from '../../../i18n';
import { ContactFormSection } from '../../../pages/Contact';
import { ContactForm, FormRow } from '../../../pages/Contact.styles';
import { HorizontalCardCarousel } from './HorizontalCardCarousel';
import { neuralCardBackground, NeuralCardBadge, NeuralCardBadgeList, NeuralCardHeading, NeuralSectionHeading as SectionHeading } from './NeuralNavigation.styles';

const chapters = [
  'whatIDo', 'frontend', 'architecture', 'delivery',
  'collaboration', 'ownership', 'problemSolving', 'growth',
] as const;

export const NeuralAbout = () => {
  const { t } = useTranslation();

  return (
    <div>
      {chapters.map((chapter, index) => (
        <ContentSection key={chapter}>
          <SectionHeading>
            <SectionNumber aria-hidden="true">{String(index + 1).padStart(2, '0')} / </SectionNumber>
            {t(`aboutProfessional.${chapter}Title`)}
          </SectionHeading>
          <Copy>{t(`aboutProfessional.${chapter}Text`)}</Copy>
        </ContentSection>
      ))}
    </div>
  );
};

export const NeuralSkills = () => {
  const { language, t } = useTranslation();
  const [search, setSearch] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const categories = getLocalizedSkillCategories(language);
  const query = search.trim().toLocaleLowerCase(language);
  const matches = (value: string) => value.toLocaleLowerCase(language).includes(query);
  const filteredCategories = categories
    .map((category, index) => ({ category, index }))
    .filter(({ category }) => !query || matches(category.title) || category.items.some(matches));

  return (
    <div>
      {/* <Copy>{t('skills.description')}</Copy> */}
      <SectionHeading>{t('skills.carouselTitle')}</SectionHeading>
      <HorizontalCardCarousel
        label={t('skills.carouselTitle')}
        draggable
        uniformCards
        cardBackground={neuralCardBackground}
        resetKey={JSON.stringify([query, filteredCategories.map(({ category }) => category.icon)])}
        controlsContent={(
          <SkillSearch role="search">
            <FiSearch aria-hidden="true" />
            <SkillSearchInput
              ref={searchRef}
              type="search"
              aria-label={t('skills.searchLabel')}
              placeholder={t('skills.searchPlaceholder')}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <ClearSearch
                type="button"
                aria-label={t('skills.clearSearch')}
                onClick={() => {
                  setSearch('');
                  searchRef.current?.focus();
                }}
              >
                <FiX aria-hidden="true" />
              </ClearSearch>
            )}
          </SkillSearch>
        )}
        emptyState={<SearchEmpty role="status">{t('skills.noResults')}</SearchEmpty>}
        items={filteredCategories.map(({ category, index }) => (
          <SkillCardContent key={category.icon}>
            <NeuralCardHeading>
              <SectionNumber aria-hidden="true">{String(index + 1).padStart(2, '0')} / </SectionNumber>
              {category.title}
            </NeuralCardHeading>
            <NeuralCardBadgeList aria-label={category.title} role="list">
              {category.items.map((skill) => (
                <NeuralCardBadge key={skill} $matched={Boolean(query) && matches(skill)}>{skill}</NeuralCardBadge>
              ))}
            </NeuralCardBadgeList>
          </SkillCardContent>
        ))}
      />
    </div>
  );
};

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

const ContentSection = styled.section`
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  scroll-margin-top: 4rem;

  > p { text-align: justify; }
`;

const SectionNumber = styled.span`
  font: ${({ theme }) => theme.fontSizes.xs}/1.4 ${({ theme }) => theme.fonts.mono};

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.65rem;
  }
`;

const Copy = styled.p`
  margin: 0 0 ${({ theme }) => theme.spacing[3]};
  color: ${({ theme }) => theme.colors.textLight};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  line-height: 1.7;
  overflow-wrap: anywhere;
`;

const SkillSearch = styled.div`
  display: flex;
  flex: 0 0 calc(50% - 0.5rem);
  align-items: center;
  width: calc(50% - 0.5rem);
  min-width: 0;
  margin-right: auto;
  padding: 0 ${({ theme }) => theme.spacing[2]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background-color: #0c1112;
  color: ${({ theme }) => theme.colors.textLight};

  &:focus-within {
    border-color: var(--neural-accent);
    box-shadow: inset 0 0 0 1px var(--neural-accent);
  }

  > svg { flex: none; }

  @container (min-width: 860px) {
    flex-basis: calc(33.333% - 0.667rem);
    width: calc(33.333% - 0.667rem);
  }

  @container (max-width: 480px) {
    flex-basis: 100%;
    width: 100%;
  }
`;

const SkillSearchInput = styled.input`
  width: 100%;
  min-width: 0;
  height: 2.5rem;
  padding: 0 ${({ theme }) => theme.spacing[2]};
  border: 0;
  outline: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  font-size: ${({ theme }) => theme.fontSizes.sm};

  &::placeholder { color: ${({ theme }) => theme.colors.textLight}; }
  &::-webkit-search-cancel-button { display: none; }
`;

const ClearSearch = styled.button`
  display: grid;
  flex: none;
  width: 2rem;
  height: 2rem;
  place-items: center;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.textLight};
  cursor: pointer;

  &:hover { color: var(--neural-accent); }
  &:focus-visible { outline: 1px solid var(--neural-accent); }
`;

const SearchEmpty = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textLight};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const SkillCardContent = styled.div`
  display: flex;
  height: 100%;
  flex-direction: column;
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
  background: #0c1112;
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
