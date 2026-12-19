import { useRef, useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import styled from 'styled-components';
import { getLocalizedSkillCategories } from '../../../data/cv';
import { useTranslation } from '../../../i18n';
import { HorizontalCardCarousel } from './HorizontalCardCarousel';
import { SectionNumber } from './NeuralContent.styles';
import { neuralCardBackground, NeuralCardBadge, NeuralCardBadgeList, NeuralCardHeading, NeuralSectionHeading as SectionHeading } from './NeuralNavigation.styles';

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
  background-color: ${neuralCardBackground};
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
