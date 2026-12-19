import { useId, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type Ref } from 'react';
import { FiArrowUpRight, FiBriefcase, FiCode, FiGitMerge, FiHome, FiTarget, FiUsers } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import profileImage from '../../../assets/img/MDR_Wireframe_Profile.webp';
import { getPortfolioStatistics, professionalIndustryBreakdown } from '../../../data/cv';
import { useTranslation } from '../../../i18n';
import { neuralColors } from '../../../styles/theme';
import { panelReveal, PanelHeading, PanelIndex, PanelTitle, Portrait } from './NeuralNavigation.styles';

type HomeSection = 'about' | 'projects' | 'skills' | 'contact';

type NeuralHomeProps = {
  onActiveSectionChange?: (section: HomeSection | null) => void;
  focusTargetRef?: Ref<HTMLDivElement>;
};

const industryColors = [neuralColors.darkAccent, '#65b9cc', '#9faedc', '#d2b9dc', '#d0bf87', '#8cc6a7', '#7d949b', '#c998a8'];

const engineeringMindset = [
  { title: 'mindsetFrontend', Icon: FiCode },
  { title: 'mindsetArchitecture', Icon: FiGitMerge },
  { title: 'mindsetOwnership', Icon: FiTarget },
  { title: 'mindsetCollaboration', Icon: FiUsers },
] as const;

const radarPoint = (index: number, radius: number, axisCount: number) => {
  const angle = (index * 2 * Math.PI / axisCount) - Math.PI / 2;
  return { x: 100 + Math.cos(angle) * radius, y: 100 + Math.sin(angle) * radius };
};

export const NeuralHome = ({ onActiveSectionChange, focusTargetRef }: NeuralHomeProps) => {
  const { language, t } = useTranslation();
  const [hoveredSection, setHoveredSection] = useState<HomeSection | null>(null);
  const [focusedSection, setFocusedSection] = useState<HomeSection | null>(null);
  const portfolio = getPortfolioStatistics(language);
  const technologyCategories = portfolio.skillCategories;
  const employmentTimeline = portfolio.employmentTimeline;
  const careerSpan = Math.max(1, portfolio.careerEndMonth - portfolio.careerStartMonth);
  const activeSection = focusedSection ?? hoveredSection;
  const visualizationTitleId = useId();
  const approachTitleId = useId();
  const experienceSubtitle = t('identity.experienceSubtitle', {
    count: employmentTimeline.length,
    customers: portfolio.professionalProjectCount,
  });
  const projectsSubtitle = t('identity.projectsSubtitle', {
    professional: portfolio.professionalProjectCount,
    personal: portfolio.personalProjectCount,
  });
  const sectionLabels: Record<HomeSection, string> = {
    about: t('identity.experience'),
    projects: t('identity.workExperiments'),
    skills: t('identity.techStack'),
    contact: t('identity.nextConnection'),
  };
  const sectionInteractions = (section: HomeSection) => ({
    onPointerEnter: (event: ReactPointerEvent<HTMLAnchorElement>) => {
      if (event.pointerType === 'touch') return;
      setHoveredSection(section);
      onActiveSectionChange?.(focusedSection ?? section);
    },
    onPointerLeave: (event: ReactPointerEvent<HTMLAnchorElement>) => {
      if (event.pointerType === 'touch') return;
      setHoveredSection(null);
      onActiveSectionChange?.(focusedSection);
    },
    onFocus: () => {
      setFocusedSection(section);
      onActiveSectionChange?.(section);
    },
    onBlur: () => {
      setFocusedSection(null);
      onActiveSectionChange?.(hoveredSection);
    },
  });
  const projectCircumference = 2 * Math.PI * 68;
  const professionalArc = projectCircumference * (portfolio.portfolioEntryCount > 0
    ? portfolio.professionalProjectCount / portfolio.portfolioEntryCount
    : 0);
  const personalArc = projectCircumference * (portfolio.portfolioEntryCount > 0
    ? portfolio.personalProjectCount / portfolio.portfolioEntryCount
    : 0);
  const projectRatio = (count: number) => count / Math.max(1, portfolio.portfolioEntryCount);
  const skillCategorySummary = technologyCategories
    .map(({ title, items }) => `${title}: ${items.length}`)
    .join(', ');
  const capabilityAreas = technologyCategories.map(({ title, items }) => ({
    label: title,
    count: items.length,
  }));
  const radarMax = Math.max(1, ...capabilityAreas.map(({ count }) => count));
  const radarPoints = (radii: number[]) => radii.map((radius, index) => {
    const { x, y } = radarPoint(index, radius, capabilityAreas.length);
    return `${x},${y}`;
  }).join(' ');
  const industryTotal = professionalIndustryBreakdown.reduce((sum, { count }) => sum + count, 0);
  const industrySegments = professionalIndustryBreakdown.map((entry, index) => ({
    ...entry,
    color: industryColors[index],
    offset: professionalIndustryBreakdown.slice(0, index).reduce((sum, item) => sum + item.count, 0),
  }));
  const sortedIndustries = [...industrySegments].sort((a, b) => b.count - a.count);
  const industryPercentage = (count: number) => (count / industryTotal).toLocaleString(language, {
    style: 'percent',
    maximumFractionDigits: 1,
  });

  return (
    <Overview aria-labelledby="identity-title">
      <PanelHeading>
        <PanelIndex>00 / {t('identity.overview')}</PanelIndex>
        <PanelTitle id="identity-title">{t('identity.introduction')}</PanelTitle>
      </PanelHeading>
      <HomeColumns>
        <Statistics ref={focusTargetRef} role="group" aria-label={t('identity.statistics')} tabIndex={-1}>
          <Statistic to="/about" {...sectionInteractions('about')}>
            <StatisticHeader>
              <StatisticIndex aria-hidden="true">01</StatisticIndex>
              <StatisticLabel>{t('identity.experience')}</StatisticLabel>
              <StatisticValue>{portfolio.professionalExperienceYears} <Unit>{t('identity.years')}</Unit></StatisticValue>
              <FiArrowUpRight aria-hidden="true" />
            </StatisticHeader>
            <StatisticSubtitle>{experienceSubtitle}</StatisticSubtitle>
            <CareerTimeline
              role="img"
              aria-label={`${experienceSubtitle}. ${employmentTimeline.map(({ company, period }) => `${company}: ${period}`).join('; ')}`}
            >
              {employmentTimeline.map(({ company, period, startMonth, endMonth }, index) => (
                <CareerSegment
                  key={company}
                  title={`${company}: ${period}`}
                  $start={(startMonth - portfolio.careerStartMonth) / careerSpan}
                  $width={(endMonth - startMonth) / careerSpan}
                  $tone={index % 2 ? 'secondary' : 'primary'}
                />
              ))}
            </CareerTimeline>
            <Reveal><span>From new applications to complex migrations, I've spent years turning requirements into reliable products, working across different industries and teams.</span></Reveal>
          </Statistic>

          <Statistic to="/projects" {...sectionInteractions('projects')}>
            <StatisticHeader>
              <StatisticIndex aria-hidden="true">02</StatisticIndex>
              <StatisticLabel>{t('identity.workExperiments')}</StatisticLabel>
              <StatisticValue>{portfolio.portfolioEntryCount}</StatisticValue>
              <FiArrowUpRight aria-hidden="true" />
            </StatisticHeader>
            <StatisticSubtitle>{projectsSubtitle}</StatisticSubtitle>
            <MicroBar
              role="img"
              aria-label={`${projectsSubtitle}: ${Math.round(projectRatio(portfolio.professionalProjectCount) * 100)}% professional, ${Math.round(projectRatio(portfolio.personalProjectCount) * 100)}% personal`}
            >
              <MicroSegment
                title={`${portfolio.professionalProjectCount} ${t('identity.professional')}`}
                $weight={portfolio.professionalProjectCount}
              />
              <MicroSegment
                title={`${portfolio.personalProjectCount} ${t('identity.personal')}`}
                $weight={portfolio.personalProjectCount}
                $tone="secondary"
              />
            </MicroBar>
            <Reveal><span>Enterprise applications, mobile utilities and creative experiments. Different technologies and challenges, always driven by curiosity and practical thinking.</span></Reveal>
          </Statistic>

          <Statistic to="/skills" {...sectionInteractions('skills')}>
            <StatisticHeader>
              <StatisticIndex aria-hidden="true">03</StatisticIndex>
              <StatisticLabel>{t('identity.techStack')}</StatisticLabel>
              <StatisticValue>{portfolio.skillTechnologyCount}</StatisticValue>
              <FiArrowUpRight aria-hidden="true" />
            </StatisticHeader>
            <StatisticSubtitle>{t('identity.skillsSubtitle')}</StatisticSubtitle>
            <MicroBar
              role="img"
              aria-hidden="true"
              aria-label={t('identity.skillsMicrovisualLabel', {
                count: portfolio.skillTechnologyCount,
                categories: portfolio.skillCategoryCount,
                summary: skillCategorySummary,
              })}
            >
              {technologyCategories.map((category, index) => (
                <MicroSegment
                  key={category.icon}
                  title={`${category.title}: ${category.items.length}`}
                  $weight={category.items.length}
                  $tone={index % 2 ? 'secondary' : 'primary'}
                />
              ))}
            </MicroBar>
            <Reveal><span>A strong foundation in React and TypeScript, supported by a broader ecosystem of tools for building, designing, testing and delivering modern applications.</span></Reveal>
          </Statistic>

          <Statistic to="/contact" {...sectionInteractions('contact')}>
            <StatisticHeader>
              <StatisticIndex aria-hidden="true">04</StatisticIndex>
              <StatisticLabel>{t('identity.nextConnection')}</StatisticLabel>
              <FiArrowUpRight aria-hidden="true" />
            </StatisticHeader>
            <StatisticSubtitle>{t('identity.contactSubtitle')}</StatisticSubtitle>
            <ConnectionMicro aria-hidden="true">
              <span /><span /><span /><span /><span />
            </ConnectionMicro>
            <Reveal><span>Interested in working together? I'm open to new opportunities, technical challenges and collaborations where I can contribute, learn and build something meaningful.</span></Reveal>
          </Statistic>
        </Statistics>

        <VisualizationPanel role="region" aria-labelledby={visualizationTitleId}>
          <VisualizationTitle id={visualizationTitleId} aria-live="polite">
            {activeSection ? sectionLabels[activeSection] : t('identity.professionalFootprint')}
          </VisualizationTitle>
          <VisualizationStage>
            <VisualizationContent key={activeSection ? 'background' : 'overview'} $hidden={activeSection !== null} aria-hidden={activeSection !== null}>
                <ProfessionalFootprint
                  role="group"
                  aria-label={t('identity.professionalFootprint')}
                >
                  <FootprintMetrics>
                    <FootprintMetric
                      role="group"
                      aria-label={`${String(portfolio.soloFrontendProjectCount).padStart(2, '0')} ${t('identity.soloFrontendProjects')}. ${t('identity.soloFrontendProjectsNote')}`}
                    >
                      <FootprintValue>{String(portfolio.soloFrontendProjectCount).padStart(2, '0')}</FootprintValue>
                      <FootprintText>
                        <FootprintLabel>{t('identity.soloFrontendProjects')}</FootprintLabel>
                        <FootprintNote>{t('identity.soloFrontendProjectsNote')}</FootprintNote>
                      </FootprintText>
                    </FootprintMetric>
                    <FootprintMetric
                      role="group"
                      aria-label={`~${portfolio.estimatedProfessionalRepositoryCount} ${t('identity.professionalRepositories')}. ${t('identity.repositoriesEstimateNote')}`}
                    >
                      <FootprintValue>~{portfolio.estimatedProfessionalRepositoryCount}</FootprintValue>
                      <FootprintText>
                        <FootprintLabel>{t('identity.professionalRepositories')}</FootprintLabel>
                        <FootprintNote>{t('identity.repositoriesEstimateNote')}</FootprintNote>
                      </FootprintText>
                    </FootprintMetric>
                    <FootprintMetric
                      role="group"
                      aria-label={`${String(portfolio.directCollaboratorsPerAssignment.min).padStart(2, '0')}-${portfolio.directCollaboratorsPerAssignment.max} ${t('identity.teamScale')}. ${t('identity.teamScaleNote')}`}
                    >
                      <FootprintValue>{String(portfolio.directCollaboratorsPerAssignment.min).padStart(2, '0')}-{portfolio.directCollaboratorsPerAssignment.max}</FootprintValue>
                      <FootprintText>
                        <FootprintLabel>{t('identity.teamScale')}</FootprintLabel>
                        <FootprintNote>{t('identity.teamScaleNote')}</FootprintNote>
                      </FootprintText>
                    </FootprintMetric>
                  </FootprintMetrics>
                  <IndustryOverview>
                    <VisualizationTitle as="h4">{t('identity.industryOverview')}</VisualizationTitle>
                    <IndustryList>
                      {portfolio.industries.map((industry) => <li key={industry}>{industry}</li>)}
                    </IndustryList>
                  </IndustryOverview>
                  <SnapshotOverview>
                    <VisualizationTitle as="h4">{t('identity.skillsSnapshot')}</VisualizationTitle>
                    <SnapshotList>
                      <li>{t('identity.listedSkills', { count: portfolio.skillTechnologyCount })}</li>
                      <li>{t('identity.macroAreas', { count: portfolio.skillCategoryCount })}</li>
                      <li>
                        <CompactLearning>
                          <span>{t('identity.currentLearning', { details: '' })}</span>
                          {t('identity.visualLearningDetails')}
                        </CompactLearning>
                        <DesktopLearning>
                          <strong>{t('identity.currentLearning', { details: '' })}</strong>
                          {t('identity.visualLearningDetailsDesktop')}
                        </DesktopLearning>
                      </li>
                    </SnapshotList>
                  </SnapshotOverview>
                </ProfessionalFootprint>
            </VisualizationContent>
            {(['about', 'projects', 'skills', 'contact'] as const).map((section) => (
              <HoverVisualization key={section} $active={activeSection === section} $fillHeight={section === 'about' ? 'all' : section === 'skills' ? 'desktop' : undefined} aria-hidden={activeSection !== section}>
                {section === 'about' ? (
                  <ExperienceOverview>
                    <CareerOverview>
                      <CareerAxis aria-hidden="true">
                        <span>{Math.floor(portfolio.careerStartMonth / 12)}</span>
                        <span>{Math.floor(portfolio.careerEndMonth / 12)}</span>
                      </CareerAxis>
                      {employmentTimeline.map((entry, index) => (
                        <CareerRow key={entry.company}>
                          <CareerDetails><strong>{entry.company}</strong><span>{entry.period}</span></CareerDetails>
                          <CareerGraphic
                            $active={activeSection === section}
                            viewBox="0 0 1000 8"
                            preserveAspectRatio="none"
                            aria-label={`${entry.company}: ${entry.period}`}
                            role="img"
                          >
                            <line x1="0" y1="4" x2="1000" y2="4" />
                            <rect
                              x={((entry.startMonth - portfolio.careerStartMonth) / careerSpan) * 1000}
                              y="1"
                              width={Math.max(1, ((entry.endMonth - entry.startMonth) / careerSpan) * 1000)}
                              height="6"
                              style={{ animationDelay: `${index * 100}ms` }}
                            />
                          </CareerGraphic>
                        </CareerRow>
                      ))}
                    </CareerOverview>
                    <ApproachSection aria-labelledby={approachTitleId}>
                      <ApproachTitle id={approachTitleId}>{t('identity.engineeringMindset')}</ApproachTitle>
                      <ApproachGrid>
                        {engineeringMindset.map(({ title, Icon }) => (
                          <ApproachPillar key={title}>
                            <ApproachIcon><Icon aria-hidden="true" /></ApproachIcon>
                            <ApproachText>{t(`identity.${title}`)}</ApproachText>
                          </ApproachPillar>
                        ))}
                      </ApproachGrid>
                    </ApproachSection>
                  </ExperienceOverview>
                ) : section === 'projects' ? (
                  <ProjectsOverview>
                    <ProjectDonuts>
                      <DonutGraphic $size="small"
                        viewBox="0 0 180 180"
                        role="img"
                        aria-hidden="true"
                        aria-label={`${portfolio.portfolioEntryCount} ${t('identity.total')}: ${portfolio.professionalProjectCount} ${t('identity.professional')}, ${portfolio.personalProjectCount} ${t('identity.personal')}`}
                      >
                        <circle cx="90" cy="90" r="68" className="donut-track" />
                        <circle cx="90" cy="90" r="68" className="donut-segment" strokeDasharray={`${professionalArc} ${projectCircumference}`} transform="rotate(-90 90 90)" />
                        <circle cx="90" cy="90" r="68" className="donut-segment donut-secondary" strokeDasharray={`${personalArc} ${projectCircumference}`} strokeDashoffset={-professionalArc} transform="rotate(-90 90 90)" />
                        <text x="90" y="96" textAnchor="middle">{portfolio.portfolioEntryCount}</text>
                      </DonutGraphic>
                      <DonutGraphic $size="large"
                        viewBox="0 0 180 180"
                        role="img"
                        aria-hidden="true"
                        aria-label={`${t('identity.visualProfessionalIndustries')}: ${sortedIndustries.map(({ industry, count }) => `${t(`professionalIndustries.${industry}`)}: ${industryPercentage(count)}`).join(', ')}`}
                      >
                        <circle cx="90" cy="90" r="68" className="donut-track" />
                        {industrySegments.map(({ industry, count, offset, color }) => (
                          <circle
                            key={industry}
                            cx="90"
                            cy="90"
                            r="68"
                            stroke={color}
                            strokeDasharray={`${projectCircumference * count / industryTotal} ${projectCircumference}`}
                            strokeDashoffset={-projectCircumference * offset / industryTotal}
                            transform="rotate(-90 90 90)"
                          />
                        ))}
                        <text x="90" y="96" textAnchor="middle">{industryTotal}</text>
                      </DonutGraphic>
                      <DonutCaption aria-hidden="true">{t('identity.totalProjects')}</DonutCaption>
                      <DonutCaption aria-hidden="true">{t('identity.professionalProjects')}</DonutCaption>
                      <ProjectSummary aria-hidden="true">
                        <span>{portfolio.professionalProjectCount} {t('identity.professional')}</span>
                        <span>{portfolio.personalProjectCount} {t('identity.personal')}</span>
                      </ProjectSummary>
                      <ProjectLegend aria-label={t('identity.visualProfessionalIndustries')} aria-hidden="true">
                        {sortedIndustries.map(({ industry, count, color }) => (
                          <li key={industry}>
                            <span style={{ backgroundColor: color }} aria-hidden="true" />
                            <span>{t(`professionalIndustries.${industry}`)}</span>
                            <strong>{industryPercentage(count)}</strong>
                          </li>
                        ))}
                      </ProjectLegend>
                    </ProjectDonuts>
                  </ProjectsOverview>
                ) : section === 'skills' ? (
                  <CapabilityOverview>
                    <CapabilityTotal aria-hidden="true">{t('identity.listedSkills', { count: portfolio.skillTechnologyCount })}</CapabilityTotal>
                    <CapabilityGraphic
                      viewBox="0 0 200 200"
                      role="img"
                      aria-hidden="true"
                      aria-label={`${t('identity.capabilityChartNote')}: ${capabilityAreas.map(({ label, count }) => `${label}: ${count}`).join(', ')}`}
                    >
                      {[0.25, 0.5, 0.75, 1].map((scale) => (
                        <polygon key={scale} className="radar-grid" points={radarPoints(capabilityAreas.map(() => 72 * scale))} />
                      ))}
                      {capabilityAreas.map(({ label }, index) => {
                        const point = radarPoint(index, 72, capabilityAreas.length);
                        return <line key={label} x1="100" y1="100" x2={point.x} y2={point.y} className="radar-axis" />;
                      })}
                      <polygon className="radar-values" points={radarPoints(capabilityAreas.map(({ count }) => 72 * count / radarMax))} />
                      {capabilityAreas.map(({ label, count }, index) => {
                        const point = radarPoint(index, 72 * count / radarMax, capabilityAreas.length);
                        const axisLabel = radarPoint(index, 88, capabilityAreas.length);
                        return (
                          <g key={label}>
                            <circle cx={point.x} cy={point.y} r="2.5" />
                            <text x={axisLabel.x} y={axisLabel.y} textAnchor="middle" dominantBaseline="central">{index + 1}</text>
                          </g>
                        );
                      })}
                    </CapabilityGraphic>
                    <CapabilityLegend aria-hidden="true">
                      {capabilityAreas.map(({ label, count }, index) => (
                        <li key={label}><span>{index + 1}</span> {label} <strong>{count}</strong></li>
                      ))}
                    </CapabilityLegend>
                    <CapabilityNote aria-hidden="true">{t('identity.capabilityChartNote')}</CapabilityNote>
                    <LearningArea>
                      <VisualCaption>{t('identity.visualLearning')}</VisualCaption>
                      <span>
                        <CompactLearning>{t('identity.visualLearningDetails')}</CompactLearning>
                        <DesktopLearning>{t('identity.visualLearningDetailsDesktop')}</DesktopLearning>
                      </span>
                    </LearningArea>
                  </CapabilityOverview>
                ) : (
                  <ConnectionVisualization active={activeSection === section} />
                )}
              </HoverVisualization>
            ))}
          </VisualizationStage>
          <ScreenReaderOnly>
            <div role="group" aria-label={t('identity.visualProfessionalIndustries')}>
              <ul>
                {sortedIndustries.map(({ industry, count }) => (
                  <li key={industry}>{t(`professionalIndustries.${industry}`)}: {industryPercentage(count)}</li>
                ))}
              </ul>
            </div>
            <div role="group" aria-label={t('identity.skillsSnapshot')}>
              <p>{t('identity.capabilityChartNote')}</p>
              <ul>
                {capabilityAreas.map(({ label, count }) => <li key={label}>{label}: {count}</li>)}
              </ul>
            </div>
          </ScreenReaderOnly>
        </VisualizationPanel>
      </HomeColumns>
    </Overview>
  );
};

const ConnectionVisualization = ({ active }: { active: boolean }) => {
  const { language, t } = useTranslation();
  const networkRef = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<string[]>([]);

  useLayoutEffect(() => {
    const network = networkRef.current;
    if (!network) return;
    const center = network.querySelector<HTMLElement>('[data-signal-center]');
    const icons = network.querySelectorAll<HTMLElement>('[data-signal-icon]');
    if (!center) return;

    const updatePaths = () => {
      const bounds = network.getBoundingClientRect();
      const target = center.getBoundingClientRect();
      const targetX = target.left + target.width / 2 - bounds.left;
      const targetY = target.top + target.height / 2 - bounds.top;

      setPaths(Array.from(icons, (icon) => {
        const rect = icon.getBoundingClientRect();
        const x = rect.left + rect.width / 2 - bounds.left;
        const y = rect.top + rect.height / 2 - bounds.top;
        const distance = Math.hypot(targetX - x, targetY - y);
        const directionX = distance ? (targetX - x) / distance : 0;
        const directionY = distance ? (targetY - y) / distance : 0;
        const iconRadius = rect.width / 2;
        const portraitRadius = target.width / 2;
        return `M ${x + directionX * iconRadius} ${y + directionY * iconRadius} L ${targetX - directionX * portraitRadius} ${targetY - directionY * portraitRadius}`;
      }));
    };

    updatePaths();
    window.addEventListener('resize', updatePaths);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updatePaths);
    observer?.observe(network);
    observer?.observe(center);
    icons.forEach((icon) => observer?.observe(icon.parentElement ?? icon));
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updatePaths);
    };
  }, [active, language]);

  return (
    <SignalNetwork ref={networkRef}>
      <SignalGraphic $active={active} aria-hidden="true">
        {paths.map((path, index) => (
          <g key={index}>
            <path className="signal-base" d={path} />
            <path className="signal-flow" d={path} style={{ animationDelay: `${index * -0.65}s` }} />
          </g>
        ))}
      </SignalGraphic>
      <SignalContent>
        <SignalNode><span data-signal-icon><FiBriefcase aria-hidden="true" /></span><span>{t('identity.visualOpportunities')}</span></SignalNode>
        <SignalNode><span data-signal-icon><FiHome aria-hidden="true" /></span><span>{t('identity.visualRemoteHybrid')}</span></SignalNode>
        <SignalNode><span data-signal-icon><FiCode aria-hidden="true" /></span><span>{t('identity.visualFrontendRoles')}</span></SignalNode>
        <SignalNode><span data-signal-icon><FiUsers aria-hidden="true" /></span><span>{t('identity.visualCollaboration')}</span></SignalNode>
        <SignalPortrait data-signal-center>
          <Portrait src={profileImage} alt={language === 'it' ? 'Ritratto di Matteo De Rinaldis' : 'Portrait of Matteo De Rinaldis'} />
        </SignalPortrait>
        <SignalEmail>matteo_derinaldis@libero.it</SignalEmail>
      </SignalContent>
    </SignalNetwork>
  );
};

const Overview = styled.section`
  ${panelReveal}
  display: flex;
  flex-direction: column;
  container-type: inline-size;
  min-height: 100%;
`;

const HomeColumns = styled.div`
  display: grid;
  flex: 1 0 auto;
  grid-template-columns: minmax(0, 62fr) minmax(0, 38fr);
  align-items: stretch;
  gap: clamp(1rem, 2.5vw, 3rem);

  @container (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 2.5rem;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2.5rem;
  }
`;

const Statistics = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--neural-line);

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    justify-content: space-between;
  }

  @container (max-width: 640px) {
    display: block;
  }
`;

const VisualizationPanel = styled.section`
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
`;

const ScreenReaderOnly = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`;

const VisualizationTitle = styled.h3`
  min-height: 1.4rem;
  margin: 0 0 0.45rem;
  color: var(--neural-accent);
  font: ${({ theme }) => theme.fontSizes.xs}/1.4 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  overflow-wrap: anywhere;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.7rem;
  }
`;

const VisualizationStage = styled.div`
  --overview-section-gap: 0.75rem;
  position: relative;
  display: grid;
  flex: 1 0 auto;
  width: 100%;
  height: auto;
  min-width: 0;
  min-height: max-content;
  place-items: center;

  @container (max-width: 640px) {
    flex: 0 0 auto;
    min-height: clamp(20.5rem, 27vw, 24rem);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    min-height: clamp(20.5rem, 27vw, 24rem);
  }
`;

const VisualizationContent = styled.div<{ $hidden: boolean }>`
  display: grid;
  grid-area: 1 / 1;
  width: 100%;
  height: 100%;
  place-items: center;
  visibility: ${({ $hidden }) => $hidden ? 'hidden' : 'visible'};
  animation: visualization-enter 200ms ease both;

  @keyframes visualization-enter {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const HoverVisualization = styled.div<{ $active: boolean; $fillHeight?: 'all' | 'desktop' }>`
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  justify-content: safe center;
  width: 100%;
  min-width: 0;
  align-self: ${({ $fillHeight }) => $fillHeight === 'all' ? 'stretch' : 'auto'};
  visibility: ${({ $active }) => $active ? 'visible' : 'hidden'};
  animation: ${({ $active }) => $active ? 'hover-enter 200ms ease both' : 'none'};

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    align-self: ${({ $fillHeight }) => $fillHeight ? 'stretch' : 'auto'};
  }

  @keyframes hover-enter {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

const VisualCaption = styled.span`
  color: var(--neural-accent);
  font: ${({ theme }) => theme.fontSizes.xs}/1.35 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.04em;
  text-transform: uppercase;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.65rem;
  }
`;

const ExperienceOverview = styled.div`
  display: grid;
  flex: 1 0 auto;
  grid-template-rows: minmax(max-content, 1fr) auto;
  gap: var(--overview-section-gap);
  padding: 0.2rem 0;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    gap: 2.5rem;
  }
`;

const CareerOverview = styled.div`
  display: grid;
  align-self: center;
  gap: 0.5rem;
`;

const CareerAxis = styled.div`
  display: flex;
  justify-content: space-between;
  color: var(--neural-accent);
  font: ${({ theme }) => theme.fontSizes.xs}/1.4 ${({ theme }) => theme.fonts.mono};

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.7rem;
  }
`;

const CareerRow = styled.div`
  display: grid;
  gap: 0.25rem;
`;

const CareerDetails = styled.div`
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.1rem 0.5rem;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  line-height: 1.3;

  strong { font-weight: ${({ theme }) => theme.fontWeights.medium}; }
  span { color: ${({ theme }) => theme.colors.textLight}; font-family: ${({ theme }) => theme.fonts.mono}; }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.72rem;
  }
`;

const CareerGraphic = styled.svg<{ $active: boolean }>`
  display: block;
  width: 100%;
  height: 8px;

  line { stroke: var(--neural-line); stroke-width: 2; vector-effect: non-scaling-stroke; }
  rect {
    fill: var(--neural-accent);
    transform-box: fill-box;
    transform-origin: left center;
    animation: ${({ $active }) => $active ? 'career-progress 700ms ease both' : 'none'};
  }

  @keyframes career-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @media (prefers-reduced-motion: reduce) { rect { animation: none; } }
`;

const ApproachSection = styled.section`
  container-type: inline-size;
  align-self: end;
  min-width: 0;
  padding-top: 0.6rem;
  border-top: 1px solid var(--neural-line);
`;

const ApproachTitle = styled.h4`
  margin: 0 0 0.55rem;
  color: var(--neural-accent);
  font: ${({ theme }) => theme.fontSizes.xs}/1.35 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.04em;
  text-transform: uppercase;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.65rem;
  }
`;

const ApproachGrid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem 0.3rem;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const ApproachPillar = styled.li`
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 0.3rem;
  margin: 0;
`;

const ApproachIcon = styled.span`
  display: grid;
  flex: 0 0 1.875rem;
  width: 1.875rem;
  height: 1.875rem;
  place-items: center;
  border: 1px solid var(--neural-line);
  border-radius: 50%;
  color: var(--neural-accent);
  font-size: 1rem;
`;

const ApproachText = styled.span`
  min-width: 0;
  color: ${({ theme }) => theme.colors.text};
  font-size: clamp(0.625rem, 4cqw, ${({ theme }) => theme.fontSizes.caption});
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  line-height: 1.3;
  white-space: nowrap;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: clamp(0.625rem, 4cqw, 0.7rem);
  }
`;

const ProjectsOverview = styled.div`
  display: grid;
  gap: 0.45rem;
`;

const ProjectDonuts = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  align-items: end;
  justify-items: center;
  gap: 0.25rem 0.6rem;
`;

const DonutCaption = styled.span`
  color: ${({ theme }) => theme.colors.textLight};
  font: ${({ theme }) => theme.fontSizes.xs}/1.3 ${({ theme }) => theme.fonts.mono};
  text-align: center;
  text-transform: uppercase;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.65rem;
  }
`;

const DonutGraphic = styled.svg<{ $size: 'small' | 'large' }>`
  display: block;
  width: min(${({ $size }) => $size === 'small' ? '4.945rem' : '7.245rem'}, 100%);
  height: auto;
  overflow: visible;

  circle { fill: none; stroke-width: 16; }
  .donut-track { stroke: var(--neural-line); }
  .donut-segment { stroke: var(--neural-accent); }
  .donut-secondary { opacity: 0.4; }
  text { fill: ${({ theme }) => theme.colors.text}; font: 500 24px ${({ theme }) => theme.fonts.primary}; }
`;

const ProjectSummary = styled.div`
  display: grid;
  align-self: start;
  min-width: 0;
  gap: 0.2rem;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  line-height: 1.35;
  overflow-wrap: anywhere;
  span::before {
    display: inline-block;
    width: 0.45rem;
    height: 0.45rem;
    margin-right: 0.3rem;
    border-radius: 50%;
    background: var(--neural-accent);
    content: '';
  }
  span:last-child::before { opacity: 0.4; }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.68rem;
  }
`;

const ProjectLegend = styled.ul`
  display: grid;
  align-self: start;
  justify-self: stretch;
  min-width: 0;
  gap: 0.2rem;
  margin: 0;
  padding: 0;
  list-style: none;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  line-height: 1.3;
  overflow-wrap: anywhere;

  li { display: grid; grid-template-columns: 0.45rem minmax(0, 1fr) auto; align-items: center; gap: 0.4rem; margin: 0; }
  li > span:first-child { width: 0.45rem; height: 0.45rem; border-radius: 50%; }
  strong { color: ${({ theme }) => theme.colors.textLight}; font-weight: ${({ theme }) => theme.fontWeights.medium}; }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.68rem;
  }
`;

const CapabilityOverview = styled.div`
  display: grid;
  gap: 0.3rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    flex: 1 0 auto;
    grid-template-rows: repeat(4, auto) minmax(max-content, 1fr);
  }
`;

const CapabilityGraphic = styled.svg`
  display: block;
  width: min(100%, 10rem);
  height: auto;
  justify-self: center;
  .radar-grid, .radar-axis { fill: none; stroke: var(--neural-line); stroke-width: 1; vector-effect: non-scaling-stroke; }
  .radar-values { fill: var(--neural-accent); fill-opacity: 0.2; stroke: var(--neural-accent); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
  circle { fill: var(--neural-accent); }
  text { fill: var(--neural-accent); font: 15px ${({ theme }) => theme.fonts.mono}; }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    text { font-size: 11px; }
  }
`;

const CapabilityLegend = styled.ul`
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.2rem 0.65rem;
  margin: 0;
  padding: 0;
  list-style: none;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  line-height: 1.3;
  overflow-wrap: anywhere;

  &::before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    border-left: 1px dashed var(--neural-line);
    content: '';
    pointer-events: none;
  }

  li { display: flex; align-items: baseline; gap: 0.3rem; min-width: 0; }
  li > span { color: var(--neural-accent); font-family: ${({ theme }) => theme.fonts.mono}; }
  strong { margin-left: auto; color: var(--neural-accent); }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.7rem;
  }
`;

const CapabilityTotal = styled.div`
  color: var(--neural-accent);
  font: ${({ theme }) => theme.fontSizes.xs}/1.35 ${({ theme }) => theme.fonts.mono};
  text-align: center;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.7rem;
  }
`;

const CapabilityNote = styled.div`
  color: ${({ theme }) => theme.colors.textLight};
  font-size: ${({ theme }) => theme.fontSizes.caption};
  line-height: 1.3;
  text-align: center;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.65rem;
  }
`;

const LearningArea = styled.div`
  display: grid;
  gap: 0.2rem;
  margin-top: calc(var(--overview-section-gap) - 0.3rem);
  padding-top: 0.5rem;
  border-top: 1px dashed var(--neural-line);
  > span:last-child { color: ${({ theme }) => theme.colors.textLight}; font-size: ${({ theme }) => theme.fontSizes.caption}; line-height: 1.4; }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    align-self: end;
    margin-top: 0;
    border-top-style: solid;
    > span:last-child { font-size: 0.68rem; }
  }
`;

const CompactLearning = styled.span`
  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) { display: none; }
`;

const DesktopLearning = styled.span`
  display: none;
  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) { display: inline; }
`;

const SignalNetwork = styled.div`
  position: relative;
  container-type: inline-size;
  width: 100%;
  min-height: 19.5rem;
`;

const SignalGraphic = styled.svg<{ $active: boolean }>`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;

  path {
    fill: none;
    stroke: var(--neural-accent);
    stroke-width: 1.6;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }

  .signal-base { opacity: 0.4; }

  .signal-flow {
    stroke-dasharray: 4 8;
    opacity: 0.65;
    animation: ${({ $active }) => $active ? 'signal-flow 5s linear infinite' : 'none'};
  }

  @keyframes signal-flow { to { stroke-dashoffset: -18; } }
  @media (prefers-reduced-motion: reduce) { .signal-flow { animation: none; } }
`;

const SignalContent = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-content: center;
  align-items: start;
  gap: 0.8rem 0.25rem;
  min-height: 19.5rem;
  padding: 2.9rem 0 0.9rem;
`;

const SignalNode = styled.span`
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  justify-content: center;
  align-self: end;
  min-width: 0;
  gap: 0.5rem;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  line-height: 1.3;
  text-align: center;
  &:nth-child(2), &:nth-child(3) { transform: translateY(-2rem); }

  > span:first-child {
    position: relative;
    display: grid;
    place-items: center;
    width: 2.875rem;
    height: 2.875rem;
    border: 2px solid var(--neural-line);
    border-radius: 50%;
    background: var(--neural-background);
    color: var(--neural-accent);
    font-size: 1.3225rem;
    box-shadow: 0 0 0.6rem var(--neural-line);

    &::after {
      position: absolute;
      inset: -0.3rem;
      border: 1px dashed var(--neural-line);
      border-radius: 50%;
      content: '';
    }
  }

  > span:last-child {
    font-size: ${({ theme }) => theme.fontSizes.xs};
    overflow-wrap: anywhere;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.68rem;

    > span:last-child {
      font-size: min(0.68rem, 3cqw);
      white-space: nowrap;
    }
  }
`;

const SignalPortrait = styled.div`
  position: relative;
  grid-column: 1 / -1;
  justify-self: center;
  margin-top: 0.75rem;
  width: 8.409375rem;
  aspect-ratio: 1;
  padding: 0.2rem;
  border: 1px solid var(--neural-line);
  border-radius: 50%;
  background: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkSurface : theme.colors.background};
`;

const SignalEmail = styled.span`
  grid-column: 1 / -1;
  color: var(--neural-accent);
  font: ${({ theme }) => theme.fontSizes.xs}/1.35 ${({ theme }) => theme.fonts.mono};
  text-align: center;
  overflow-wrap: anywhere;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.68rem;
  }
`;

const Reveal = styled.span`
  display: grid;
  grid-template-rows: 0fr;
  min-height: 0;
  align-self: start;
  color: ${({ theme }) => theme.colors.textLight};
  font: ${({ theme }) => theme.fontSizes.caption}/1.45 ${({ theme }) => theme.fonts.primary};
  text-align: justify;
  transition: grid-template-rows 180ms ease;
  padding-left: 2.1rem;

  > span { min-height: 0; overflow: hidden; }
  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) { font-size: 0.8rem; }
  @media (hover: none) { grid-template-rows: 1fr; }
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

const Statistic = styled(Link)`
  --statistic-bar-height: 5px;
  display: grid;
  grid-template-rows: auto auto var(--statistic-bar-height) auto;
  align-content: end;
  gap: 0.4rem;
  flex: 1 0 auto;
  padding: 0.7rem 0;
  border-bottom: 1px solid var(--neural-line);
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;
  transition: color 180ms ease;

  &:hover, &:focus {
    color: var(--neural-accent);
    ${Reveal} { grid-template-rows: 1fr; }
  }

  &:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: -1px; }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    flex: 0 0 auto;
    align-content: normal;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    padding: 1rem 0;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const StatisticHeader = styled.span`
  display: grid;
  grid-template-columns: 1.5rem minmax(0, 1fr) auto 1rem;
  align-items: center;
  gap: 0.6rem;

  > svg {
    grid-column: 4;
    width: 1rem;
    height: 1rem;
    color: var(--neural-accent);
  }
`;

const StatisticIndex = styled.span`
  color: var(--neural-accent);
  font: ${({ theme }) => theme.fontSizes.xs}/1.4 ${({ theme }) => theme.fonts.mono};

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.6rem;
  }
`;

const StatisticValue = styled.span`
  font: 500 1.6rem/1 ${({ theme }) => theme.fonts.primary};
  letter-spacing: -0.05em;
`;

const Unit = styled.span`
  font: ${({ theme }) => theme.fontSizes.xs}/1 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.65rem;
  }
`;

const StatisticLabel = styled.span`
  font-size: 0.85rem;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  line-height: 1.4;
`;

const StatisticSubtitle = styled.span`
  display: block;
  min-width: 0;
  margin-left: 2.1rem;
  color: ${({ theme }) => theme.colors.textLight};
  font: ${({ theme }) => theme.fontSizes.caption}/1.35 ${({ theme }) => theme.fonts.mono};

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.68rem;
  }
`;

const MicroBar = styled.span`
  display: flex;
  height: var(--statistic-bar-height);
  min-width: 0;
  margin-left: 2.1rem;
  overflow: hidden;
  border-radius: 3px;
  background: var(--neural-line);
`;

const MicroSegment = styled.span<{ $weight: number; $tone?: 'primary' | 'secondary' }>`
  flex: ${({ $weight }) => `${$weight} 1 0%`};
  min-width: 1px;
  height: 100%;
  background: var(--neural-accent);
  opacity: ${({ $tone }) => ($tone === 'secondary' ? 0.36 : 0.88)};
`;

const CareerTimeline = styled.span`
  position: relative;
  display: block;
  height: var(--statistic-bar-height);
  margin-left: 2.1rem;
  overflow: hidden;
  border-radius: 3px;
  background: var(--neural-line);
`;

const CareerSegment = styled.span<{
  $start: number;
  $width: number;
  $tone: 'primary' | 'secondary';
}>`
  position: absolute;
  top: 0;
  bottom: 0;
  left: ${({ $start }) => `${$start * 100}%`};
  width: ${({ $width }) => `${$width * 100}%`};
  background: var(--neural-accent);
  opacity: ${({ $tone }) => ($tone === 'secondary' ? 0.42 : 0.9)};
`;

const ConnectionMicro = styled(MicroBar)`
  position: relative;
  isolation: isolate;

  > span {
    position: absolute;
    top: calc((var(--statistic-bar-height) - 4px) / 2);
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--neural-accent);
    opacity: 0.65;
    transform: translateX(-50%);
  }

  > span:nth-child(1) { left: 4%; }
  > span:nth-child(2) { left: 27%; }
  > span:nth-child(3) { left: 50%; }
  > span:nth-child(4) { left: 73%; }
  > span:nth-child(5) { left: 96%; }

  &::after {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent 35%, var(--neural-accent) 50%, transparent 65%) 100% 0 / 250% 100%;
    mix-blend-mode: screen;
    opacity: 0;
    content: '';
  }

  ${Statistic}:hover &::after, ${Statistic}:focus &::after {
    animation: connection-illumination 2s linear infinite;
  }

  @keyframes connection-illumination {
    0% { background-position: 100% 0; opacity: 0; }
    15%, 85% { opacity: 0.5; }
    100% { background-position: 0 0; opacity: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    ${Statistic}:hover &::after, ${Statistic}:focus &::after { animation: none; }
  }
`;

const ProfessionalFootprint = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 20.5rem;
`;

const FootprintMetrics = styled.div`
  position: relative;
  display: grid;
  flex: 1 0 auto;
  grid-template-rows: repeat(3, minmax(max-content, 1fr));
  min-height: 10.5rem;
  margin-bottom: 0.75rem;
  padding-left: 1.5rem;

  &::before {
    position: absolute;
    top: 16.6667%;
    bottom: 16.6667%;
    left: 0.5rem;
    width: 1px;
    background: var(--neural-line);
    content: '';
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    row-gap: 0.75rem;
    margin-bottom: 2.5rem;

    &::before {
      top: calc(16.6667% - 0.25rem);
      bottom: calc(16.6667% - 0.25rem);
    }
  }
`;

const FootprintMetric = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: clamp(0.65rem, 1.5vw, 1.1rem);
  min-width: 0;

  &::before {
    position: absolute;
    top: 50%;
    left: -1rem;
    width: 6px;
    height: 6px;
    aspect-ratio: 1;
    flex-shrink: 0;
    border: 1px solid var(--neural-accent);
    border-radius: 50%;
    background: var(--neural-background);
    content: '';
    transform: translate(-50%, -50%);
  }
`;

const FootprintValue = styled.span`
  flex: 0 0 5.8rem;
  color: var(--neural-accent);
  font: 500 clamp(1.7rem, 2.4vw, 2.2rem)/1 ${({ theme }) => theme.fonts.primary};
  letter-spacing: -0.06em;

`;

const FootprintText = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.caption};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  line-height: 1.35;
`;

const FootprintLabel = styled.span`
  color: ${({ theme }) => theme.colors.text};
`;

const FootprintNote = styled.span`
  margin-top: 0.15rem;
  color: ${({ theme }) => theme.colors.textLight};
  font: ${({ theme }) => theme.fontSizes.caption}/1.4 ${({ theme }) => theme.fonts.mono};

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.72rem;
  }
`;

const IndustryOverview = styled.div`
  flex: 0 0 auto;
  margin-top: auto;
  padding-top: 0.7rem;
  border-top: 1px solid var(--neural-line);

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    padding-top: 2.5rem;
  }
`;

const IndustryList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    padding: 0.2rem 0.4rem;
    border: 1px solid var(--neural-line);
    border-radius: 3px;
    color: ${({ theme }) => theme.colors.text};
    font-size: ${({ theme }) => theme.fontSizes.xs};
    line-height: 1.35;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    gap: 0.1rem;
    li { font-size: 0.7rem; }
  }
`;

const SnapshotOverview = styled.div`
  flex: 0 0 auto;
  padding-top: 0.7rem;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    padding-top: 2.5rem;
  }
`;

const SnapshotList = styled(IndustryList)`
  li:last-child { color: ${({ theme }) => theme.colors.textLight}; }
  li:last-child ${CompactLearning} > span { color: var(--neural-accent); }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    li:last-child strong {
      color: var(--neural-accent);
      font-weight: ${({ theme }) => theme.fontWeights.normal};
    }
  }
`;
