import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import styled from 'styled-components';
import {
  getLocalizedPersonalProjects,
  getLocalizedProfessionalExperiences,
  type ProfessionalExperience,
  type ProjectExperience,
} from '../../../data/cv';
import { useTranslation } from '../../../i18n';
import { carouselCardSurface, HorizontalCardCarousel } from './HorizontalCardCarousel';
import { neuralCardBackground, NeuralCardBadge, NeuralCardBadgeList, NeuralCardHeading } from './NeuralNavigation.styles';

type ProjectTab = 'professional' | 'personal';
const projectTabs: ProjectTab[] = ['professional', 'personal'];
const workInProgressProjects = new Set(['Kakebo', 'SOS - Safe Outdoor Signal', 'Bugshot']);

const getNextTabIndex = (key: string, index: number, count: number): number | undefined => {
  switch (key) {
    case 'ArrowRight': return (index + 1) % count;
    case 'ArrowLeft': return (index - 1 + count) % count;
    case 'Home': return 0;
    case 'End': return count - 1;
    default: return undefined;
  }
};

const ProjectCard = ({ project, technologyLabel }: {
  project: ProjectExperience;
  technologyLabel: string;
}) => (
  <article>
    <PersonalCardHeading as="h4">
      <span>{project.client}</span>
      {workInProgressProjects.has(project.client) && <WipBadge title="Work in Progress" aria-label="Work in Progress">WIP</WipBadge>}
    </PersonalCardHeading>
    <ProjectDescription>{project.description}</ProjectDescription>
    <NeuralCardBadgeList aria-label={`${project.client}: ${technologyLabel}`} role="list">
      {project.technologies.map((technology) => <NeuralCardBadge key={technology}>{technology}</NeuralCardBadge>)}
    </NeuralCardBadgeList>
  </article>
);

const ProfessionalProjectCard = ({ project, technologyLabel }: {
  project: ProjectExperience;
  technologyLabel: string;
}) => {
  const { t } = useTranslation();
  const [flipped, setFlipped] = useState(false);
  const backId = useId();
  const frontButtonRef = useRef<HTMLButtonElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const focusAfterFlip = useRef(false);

  useLayoutEffect(() => {
    if (!focusAfterFlip.current) return;
    focusAfterFlip.current = false;
    (flipped ? backButtonRef : frontButtonRef).current?.focus();
  }, [flipped]);

  const flipCard = () => {
    focusAfterFlip.current = true;
    setFlipped((current) => !current);
  };

  return (
    <FlipCard>
      <FlipContent $flipped={flipped}>
        <FlipFace $background={neuralCardBackground} aria-hidden={flipped}>
          <NeuralCardHeading as="h4">{project.client}</NeuralCardHeading>
          <ProfessionalDescription
            tabIndex={flipped ? -1 : 0}
            onPointerDown={(event) => {
              if (event.pointerType === 'mouse') event.stopPropagation();
            }}
          >
            {project.description}
          </ProfessionalDescription>
          <FlipButton
            ref={frontButtonRef}
            type="button"
            aria-expanded={false}
            aria-controls={backId}
            aria-label={t('projects.showTechnologiesFor', { project: project.client })}
            tabIndex={flipped ? -1 : 0}
            onClick={flipCard}
          >
            {t('projects.showTechnologies')} <FiArrowRight aria-hidden="true" />
          </FlipButton>
        </FlipFace>
        <FlipFace $back $background={neuralCardBackground} id={backId} aria-hidden={!flipped}>
          <NeuralCardHeading as="h4">{project.client}</NeuralCardHeading>
          <CompactTechnologyList
            $count={project.technologies.length}
            aria-label={`${project.client}: ${technologyLabel}`}
            role="list"
            tabIndex={flipped ? 0 : -1}
            onPointerDown={(event) => {
              if (event.pointerType === 'mouse') event.stopPropagation();
            }}
          >
            {project.technologies.map((technology) => <NeuralCardBadge key={technology}>{technology}</NeuralCardBadge>)}
          </CompactTechnologyList>
          <FlipButton
            ref={backButtonRef}
            type="button"
            aria-expanded
            aria-controls={backId}
            aria-label={t('projects.showDescriptionFor', { project: project.client })}
            tabIndex={flipped ? 0 : -1}
            onClick={flipCard}
          >
            {t('projects.showDescription')} <FiArrowLeft aria-hidden="true" />
          </FlipButton>
        </FlipFace>
      </FlipContent>
    </FlipCard>
  );
};

const CompanyTabs = ({ experiences, activeCompany, onSelectCompany, companyLabel, id }: {
  experiences: ProfessionalExperience[];
  activeCompany: number;
  onSelectCompany: (index: number) => void;
  companyLabel: string;
  id: string;
}) => {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextIndex = getNextTabIndex(event.key, index, experiences.length);
    if (nextIndex === undefined) return;
    event.preventDefault();
    onSelectCompany(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <CompanyTabList role="tablist" aria-label={companyLabel}>
      {experiences.map((experience, index) => (
        <Tab
          key={experience.company}
          ref={(element) => { tabRefs.current[index] = element; }}
          type="button"
          role="tab"
          id={`${id}-tab-${index}`}
          aria-controls={`${id}-panel-${index}`}
          aria-selected={activeCompany === index}
          tabIndex={activeCompany === index ? 0 : -1}
          onClick={() => onSelectCompany(index)}
          onKeyDown={(event) => handleTabKeyDown(event, index)}
        >
          {experience.company}
        </Tab>
      ))}
    </CompanyTabList>
  );
};

const ProfessionalProjects = ({ experiences, technologyLabel, activeCompany, cardHeight, id }: {
  experiences: ProfessionalExperience[];
  technologyLabel: string;
  activeCompany: number;
  cardHeight: number | undefined;
  id: string;
}) => (
  <div>
    {experiences.map((experience, index) => (
      <div
        key={experience.company}
        role="tabpanel"
        id={`${id}-panel-${index}`}
        aria-labelledby={`${id}-tab-${index}`}
        hidden={activeCompany !== index}
      >
        {activeCompany === index && (
          <HorizontalCardCarousel
            label={experience.company}
            draggable
            uniformCards
            twoCards
            flippableCards
            cardHeight={cardHeight}
            controlsContent={<CompanyDetails>{experience.location} / {experience.period}</CompanyDetails>}
            items={experience.projects.map((project) => (
              <ProfessionalProjectCard key={project.client} project={project} technologyLabel={technologyLabel} />
            ))}
          />
        )}
      </div>
    ))}
  </div>
);

export const NeuralProjects = () => {
  const { language, t } = useTranslation();
  const [activeTab, setActiveTab] = useState<ProjectTab>('professional');
  const [activeCompany, setActiveCompany] = useState(0);
  const [personalCardHeight, setPersonalCardHeight] = useState<number>();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const personalPanelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const companyId = useId();
  const experiences = getLocalizedProfessionalExperiences(language);
  const personalProjects = getLocalizedPersonalProjects(language);
  const technologyLabel = language === 'it' ? 'tecnologie' : 'technologies';
  const labels = {
    professional: t('projects.carouselTitle'),
    personal: t('projects.personalProjectsTitle'),
  };

  useLayoutEffect(() => {
    const cards = personalPanelRef.current?.querySelectorAll<HTMLElement>('[data-carousel-card]');
    if (!cards?.length) return;

    const updateHeight = () => {
      const height = Math.max(...Array.from(cards, (card) => card.getBoundingClientRect().height));
      if (height > 0) setPersonalCardHeight(height);
    };
    const observer = new ResizeObserver(updateHeight);
    cards.forEach((card) => observer.observe(card));
    updateHeight();
    return () => observer.disconnect();
  }, [language]);

  const selectTab = (tab: ProjectTab) => {
    setActiveTab(tab);
    if (tab === 'personal') setActiveCompany(0);
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextIndex = getNextTabIndex(event.key, index, projectTabs.length);
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectTab(projectTabs[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <ProjectsContent>
      <TabNavigation>
        <TabList role="tablist" aria-label={t('navigation.projects')}>
          {projectTabs.map((tab, index) => (
            <Tab
              key={tab}
              ref={(element) => { tabRefs.current[index] = element; }}
              type="button"
              role="tab"
              id={`${id}-tab-${tab}`}
              aria-controls={`${id}-panel-${tab}`}
              aria-selected={activeTab === tab}
              tabIndex={activeTab === tab ? 0 : -1}
              onClick={() => selectTab(tab)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {labels[tab]}
            </Tab>
          ))}
        </TabList>
        {activeTab === 'professional' && (
          <CompanyTabs
            experiences={experiences}
            activeCompany={activeCompany}
            onSelectCompany={setActiveCompany}
            companyLabel={t('projects.companyRail')}
            id={companyId}
          />
        )}
      </TabNavigation>
      <div
        role="tabpanel"
        id={`${id}-panel-professional`}
        aria-labelledby={`${id}-tab-professional`}
        hidden={activeTab !== 'professional'}
      >
        {activeTab === 'professional' && (
          <ProfessionalProjects
            experiences={experiences}
            technologyLabel={technologyLabel}
            activeCompany={activeCompany}
            cardHeight={personalCardHeight}
            id={companyId}
          />
        )}
      </div>
      <PersonalPanel
        ref={personalPanelRef}
        $measuring={activeTab !== 'personal'}
        role="tabpanel"
        id={`${id}-panel-personal`}
        aria-labelledby={`${id}-tab-personal`}
        aria-hidden={activeTab !== 'personal'}
      >
        <HorizontalCardCarousel
          label={labels.personal}
          draggable
          uniformCards
          cardBackground={neuralCardBackground}
          resetKey={activeTab}
          items={personalProjects.map((project) => (
            <ProjectCard key={project.client} project={project} technologyLabel={technologyLabel} />
          ))}
        />
      </PersonalPanel>
    </ProjectsContent>
  );
};

const ProjectsContent = styled.div`
  position: relative;
  color: ${({ theme }) => theme.colors.text};
`;

const PersonalPanel = styled.div<{ $measuring: boolean }>`
  ${({ $measuring, theme }) => $measuring && `
    position: absolute;
    inset: 0 0 auto;
    visibility: hidden;
    pointer-events: none;

    @media (max-width: ${theme.breakpoints.compact}) {
      button {
        visibility: hidden;
        transition: none;
      }
    }
  `}
`;

const TabNavigation = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: ${({ theme }) => theme.spacing[4]};
  margin-bottom: ${({ theme }) => theme.spacing[4]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const TabList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[4]};

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    margin-top: 0.5rem;
  }
`;

const Tab = styled.button`
  padding: 0 0 ${({ theme }) => theme.spacing[2]};
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: ${({ theme }) => theme.colors.textLight};
  font: inherit;
  cursor: pointer;

  &[aria-selected='true'] {
    border-bottom-color: var(--neural-accent);
    color: var(--neural-accent);
  }

  &:focus-visible {
    outline: 1px solid var(--neural-accent);
    outline-offset: 3px;
  }
`;

const CompanyTabList = styled(TabList)`
  justify-content: flex-end;
  margin-left: auto;

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    width: 100%;
    justify-content: space-between;
    margin-top: 0.5rem;
    margin-left: 0;
  }
`;

const CompanyDetails = styled.p`
  flex: 1 1 0;
  min-width: 0;
  margin: 0;
  color: ${({ theme }) => theme.colors.textLight};
  font: ${({ theme }) => theme.fontSizes.xs}/1.5 ${({ theme }) => theme.fonts.mono};
  overflow-wrap: anywhere;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.7rem;
  }
`;

const PersonalCardHeading = styled(NeuralCardHeading)`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;

  > span {
    flex: 1;
    min-width: 0;
  }
`;

const WipBadge = styled.abbr`
  flex: none;
  padding: 0.15rem 0.35rem;
  border: 1px solid rgba(232, 199, 125, 0.45);
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: rgba(232, 199, 125, 0.08);
  color: #e8c77d;
  font: 600 ${({ theme }) => theme.fontSizes.xs}/1.2 ${({ theme }) => theme.fonts.primary};
  text-decoration: none;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.625rem;
  }
`;

const FlipCard = styled.article`
  flex: 1;
  min-width: 0;
  height: 100%;
`;

const FlipContent = styled.div<{ $flipped: boolean }>`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  height: 100%;
  transform: rotateY(${({ $flipped }) => $flipped ? '180deg' : '0deg'});
  transform-style: preserve-3d;
  transition: transform 450ms ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const FlipFace = styled.div<{ $back?: boolean; $background?: string }>`
  ${carouselCardSurface}
  display: flex;
  flex-direction: column;
  grid-area: 1 / 1;
  min-width: 0;
  min-height: 0;
  backface-visibility: hidden;
  transform: ${({ $back }) => $back ? 'rotateY(180deg)' : 'none'};
`;

const FlipButton = styled.button`
  display: inline-flex;
  flex: none;
  align-self: flex-start;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[1]};
  margin-top: auto;
  padding: ${({ theme }) => `${theme.spacing[2]} 0 0`};
  border: 0;
  background: transparent;
  color: var(--neural-accent);
  font: ${({ theme }) => theme.fontSizes.xs}/1.5 ${({ theme }) => theme.fonts.mono};
  cursor: pointer;

  &:hover { text-decoration: underline; }
  &:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: 3px; }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.7rem;
  }
`;

const ProjectDescription = styled.p`
  margin: 0 0 ${({ theme }) => theme.spacing[3]};
  color: ${({ theme }) => theme.colors.textLight};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  line-height: 1.7;
  text-align: justify;
  overflow-wrap: anywhere;
`;

const ProfessionalDescription = styled(ProjectDescription)`
  flex: 0 1 auto;
  min-height: 0;
  margin-bottom: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-color: rgba(155, 218, 215, 0.5) transparent;
  scrollbar-width: thin;

  &:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: -1px; }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    overscroll-behavior-y: auto;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    overscroll-behavior-x: auto;
  }
`;

const CompactTechnologyList = styled(NeuralCardBadgeList) <{ $count: number }>`
  flex: 0 1 auto;
  min-height: 0;
  grid-template-columns: repeat(${({ $count }) => $count >= 10 ? 4 : $count > 6 ? 3 : 2}, minmax(0, 1fr));
  grid-auto-rows: minmax(max-content, 1fr);
  gap: ${({ $count, theme }) => theme.spacing[$count >= 10 ? 1 : 2]};
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-color: rgba(155, 218, 215, 0.5) transparent;
  scrollbar-width: thin;

  > li {
    min-height: ${({ $count }) => $count >= 10 ? '1.5rem' : '2.5rem'};
    padding: ${({ $count, theme }) => $count >= 10 ? `0.125rem ${theme.spacing[1]}` : `${theme.spacing[1]} ${theme.spacing[2]}`};
    font-size: ${({ theme }) => theme.fontSizes.xs};
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    > li { font-size: ${({ $count, theme }) => $count >= 10 ? '0.675rem' : theme.fontSizes.xs}; }
  }

  &:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: -1px; }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    overscroll-behavior-y: auto;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    overscroll-behavior-x: auto;
  }
`;

