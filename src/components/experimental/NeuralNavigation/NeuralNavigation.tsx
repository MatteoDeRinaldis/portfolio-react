import { Component, Suspense, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import type { IconType } from 'react-icons';
import {
  FiArrowDown,
  FiArrowLeft,
  FiArrowUp,
  FiArrowUpRight,
  FiAward,
  FiBarChart2,
  FiBox,
  FiBriefcase,
  FiCode,
  FiCreditCard,
  FiCrosshair,
  FiEdit3,
  FiFileText,
  FiGlobe,
  FiGrid,
  FiHome,
  FiLayers,
  FiMail,
  FiMapPin,
  FiMessageSquare,
  FiMic,
  FiMonitor,
  FiPieChart,
  FiRadio,
  FiRefreshCw,
  FiTarget,
  FiTool,
  FiUsers,
} from 'react-icons/fi';
import { SiReact } from 'react-icons/si';
import { Link } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import profileImage from '../../../assets/img/MDR_Wireframe_Profile.webp';
import { getLocalizedPersonalProjects, getLocalizedProfessionalExperiences } from '../../../data/cv';
import { engineerTechnologies, frontendTechnologies } from '../../../data/technologyLogos';
import { useTranslation } from '../../../i18n';
import { darkTheme, type Theme } from '../../../styles/theme';
import LogoLoop from '../../react-bits/LogoLoop';
import { aboutIcons } from './aboutIcons';
import { NeuralHome } from './NeuralHome';
import { defaultNodes, type NeuralNode } from './nodes';
import {
  BackButton,
  Connection,
  Header,
  HeaderLabel,
  HeaderTitle,
  HomeScrollCue,
  LanguageButton,
  LanguageControls,
  Network,
  Node,
  NodeIndex,
  NodeLabel,
  NodeZone,
  Panel,
  PanelContent,
  PanelFrame,
  PanelHeading,
  PanelIndex,
  PanelIntro,
  PanelLink,
  PanelTitle,
  Portrait,
  PortraitFrame,
  PortraitLink,
  Prototype,
  ScrollTopButton,
  SelectedContentLayout,
  Stage,
  Status,
  TechnologyTrack,
  Trace,
} from './NeuralNavigation.styles';

type Props = {
  nodes?: readonly NeuralNode[];
  selectedId?: string | null;
  onReturnToNetwork?: () => void;
  theme?: Theme;
  controls?: ReactNode;
  application?: boolean;
  showHome?: boolean;
};

class NeuralSectionErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error('Neural section failed to load:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const mobileNetworkScale = 2.7;
const tabletNetworkScale = 3.35;

const projectIcons: Record<string, IconType> = {
  Sisal: FiTarget,
  Gimac: FiGrid,
  Bip: FiBriefcase,
  Accenture: FiLayers,
  Fabrick: FiCreditCard,
  Bugnion: FiAward,
  Roche: FiBarChart2,
  'Faber System': FiBox,
  Gitto: FiFileText,
  Enigaseluce: FiEdit3,
  Fimelato: FiMonitor,
  'Java Junior Developer': FiTool,
  Kakebo: FiPieChart,
  'SOS - Safe Outdoor Signal': FiRadio,
  Bugshot: FiCrosshair,
  'BioHug Podcast': FiMic,
};

const technologyLogos = [...frontendTechnologies, ...engineerTechnologies].map(({ name, Icon, documentationUrl }) => {
  const TechnologyIcon = Icon;
  return {
    node: <TechnologyIcon aria-hidden="true" />,
    title: name,
    href: documentationUrl,
  };
});

export const NeuralNavigation = ({
  nodes = defaultNodes,
  selectedId: routeSelectedId,
  onReturnToNetwork,
  theme = darkTheme,
  controls,
  application = false,
  showHome = false,
}: Props) => {
  const { language, setLanguage, t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const aboutLogos = useMemo(() => aboutIcons.map(({ key, Icon }) => ({
    node: <Icon aria-hidden="true" />,
    title: t(`aboutVisuals.${key}`),
    focusable: true,
    tabIndex: -1,
  })), [t]);
  const projectLogos = useMemo(() => {
    const projects = [
      ...getLocalizedProfessionalExperiences(language).flatMap(({ projects }) => projects),
      ...getLocalizedPersonalProjects(language),
    ];
    return projects.map(({ client }) => {
      const Icon = projectIcons[client];
      if (!Icon) throw new Error(`Missing project icon: ${client}`);
      return {
        node: <Icon aria-hidden="true" />,
        title: client,
        focusable: true,
        tabIndex: -1,
      };
    });
  }, [language]);
  const contactLogos = useMemo(() => [
    { Icon: FiMail, title: t('contact.emailLabel') },
    { Icon: FiMessageSquare, title: t('contact.messageLabel') },
    { Icon: FiMapPin, title: t('contact.basedInValue') },
    { Icon: FiHome, title: t('contact.remoteWork') },
    { Icon: FiRefreshCw, title: t('contact.hybridWork') },
    { Icon: FiBriefcase, title: t('contact.onSiteWork') },
    { Icon: FiGlobe, title: t('contact.languagesValue') },
    { Icon: FiCode, title: t('contact.focusValue') },
    { Icon: SiReact, title: 'React' },
    { Icon: FiUsers, title: t('contact.cardTitle') },
  ].map(({ Icon, title }) => ({
    node: <Icon aria-hidden="true" />,
    title,
    focusable: true,
    tabIndex: -1,
  })), [t]);
  const [localSelectedId, setSelectedId] = useState<string | null>(null);
  const selectedId = routeSelectedId === undefined ? localSelectedId : routeSelectedId;
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [homeActiveId, setHomeActiveId] = useState<string | null>(null);
  const compactQuery = `(max-width: ${theme.breakpoints.compact})`;
  const [isCompact, setIsCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia(compactQuery).matches);
  const [isAtTop, setIsAtTop] = useState(() => typeof window === 'undefined' || window.scrollY <= 0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const panelId = useId();
  const panelTitleRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const nodeRefs = useRef(new Map<string, HTMLElement>());
  const returnFocusRef = useRef<string | null>(null);
  const previousSelectedId = useRef(selectedId);
  const homeFocusTargetRef = useRef<HTMLDivElement>(null);

  const expandedId = isCompact ? null : focusedId ?? selectedId;
  const positionedNodes = nodes.map((node, index) => {
    const fraction = (index + 1) / (nodes.length + 1);
    const baseX = 19.5 + 3 * Math.sin(Math.PI * fraction);
    const shift = expandedId === node.id ? 3 : 0;
    const translatedLabel = node.labelKey ? t(node.labelKey) : '';
    const label = node.labelKey ? translatedLabel.charAt(0).toUpperCase() + translatedLabel.slice(1) : node.label;
    return { ...node, label, index, baseX, shift, x: baseX + shift, y: fraction * 100 };
  });
  const selected = positionedNodes.find((node) => node.id === selectedId);
  const railLogos = selected?.id === 'about' ? aboutLogos
    : selected?.id === 'projects' ? projectLogos
    : selected?.id === 'skills' ? technologyLogos
      : selected?.id === 'contact' ? contactLogos : null;
  const activeId = hoveredId ?? focusedId ?? (showHome && !selected ? homeActiveId : null) ?? selected?.id;

  useEffect(() => {
    const media = window.matchMedia(compactQuery);
    const updateCompact = () => setIsCompact(media.matches);
    updateCompact();
    media.addEventListener('change', updateCompact);
    return () => media.removeEventListener('change', updateCompact);
  }, [compactQuery]);

  useEffect(() => {
    if (!isCompact || (!showHome && selectedId !== 'about' && selectedId !== 'contact')) return undefined;

    const updateScrollPosition = () => {
      setIsAtTop(window.scrollY <= 0);
      setShowScrollTop(window.scrollY > 300);
    };
    updateScrollPosition();
    window.addEventListener('scroll', updateScrollPosition, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollPosition);
  }, [isCompact, showHome, selectedId]);

  useEffect(() => {
    const selectionChanged = previousSelectedId.current !== selectedId;
    previousSelectedId.current = selectedId;
    setHomeActiveId(null);
    if (panelRef.current) panelRef.current.scrollTop = 0;
    if (returnFocusRef.current !== null) {
      nodeRefs.current.get(returnFocusRef.current)?.focus();
      returnFocusRef.current = null;
    } else if (selectionChanged && selected) {
      panelTitleRef.current?.focus();
    }
  }, [selectedId, selected?.id, showHome, compactQuery]);

  const showNetwork = () => {
    returnFocusRef.current = selectedId;
    setHoveredId(null);
    if (onReturnToNetwork) onReturnToNetwork();
    else setSelectedId(null);
  };

  return (
    <ThemeProvider theme={theme}>
      <Prototype $application={application}>
        <Header $application={application}>
          <div>
            <HeaderLabel $application={application}>{application ? 'Senior Frontend Engineer' : 'Interactive portfolio / concept 01'}</HeaderLabel>
            <HeaderTitle>
              {application ? (
                <Link to="/">
                  Matteo De Rinaldis{!showHome && <FiArrowUpRight aria-hidden="true" />}
                </Link>
              ) : <>Neural navigation<span>.</span></>}
            </HeaderTitle>
          </div>
          {controls ?? <Status><span /> System online</Status>}
        </Header>

        <Stage $nodeCount={nodes.length} $showContent={Boolean(selected)} $application={application} $showHome={showHome}>
          <Network as="nav" $showContent={Boolean(selected)} $showHome={showHome} aria-label={language === 'it' ? 'Sezioni del portfolio' : 'Explore portfolio sections'}>
            <Trace $home={showHome && !selected} $mobileScale={mobileNetworkScale} $tabletScale={tabletNetworkScale} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {positionedNodes.map((node) => (
                <Connection
                  key={node.id}
                  x1={0}
                  y1={50}
                  y2={node.y}
                  initial={false}
                  animate={{ x2: node.x }}
                  transition={{ duration: reduceMotion || isCompact ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
                  $active={activeId === node.id}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </Trace>

            <PortraitFrame $application={application} $home={showHome && !selected}>
              {application ? (
                <PortraitLink to="/" aria-label={language === 'it' ? 'Vai alla home' : 'Go to home'}>
                  <Portrait src={profileImage} alt="Portrait of Matteo De Rinaldis" />
                </PortraitLink>
              ) : (
                <Portrait src={profileImage} alt="Portrait of Matteo De Rinaldis" />
              )}
            </PortraitFrame>

            {positionedNodes.map((node) => {
              const label = (
                <>
                  <NodeIndex>{String(node.index + 1).padStart(2, '0')} /</NodeIndex>
                  <NodeLabel
                    $active={activeId === node.id}
                    $home={showHome && !selected}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== 'touch' && window.matchMedia('(hover: hover)').matches) {
                        setHoveredId(node.id);
                      }
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType !== 'touch') {
                        setHoveredId((current) => current === node.id ? null : current);
                      }
                    }}
                  >
                    <span>{node.label}</span>
                    <FiArrowUpRight aria-hidden="true" />
                  </NodeLabel>
                </>
              );
              const common = {
                ref: (element: HTMLElement | null) => {
                  if (element) nodeRefs.current.set(node.id, element);
                  else nodeRefs.current.delete(node.id);
                },
                style: { left: `${node.shift + 1.25}cqw` },
                $active: activeId === node.id,
                $home: showHome && !selected,
                'aria-controls': selected ? panelId : undefined,
                onFocus: (event: React.FocusEvent<HTMLElement>) => {
                  if (event.currentTarget.matches(':focus-visible')) {
                    setHoveredId(null);
                    setFocusedId(node.id);
                  }
                },
                onBlur: () => setFocusedId(null),
                onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
                  if (event.pointerType === 'touch') setHoveredId(null);
                },
              };
              return (
              <NodeZone
                key={node.id}
                $home={showHome && !selected}
                $left={node.baseX - 1.25}
                $mobileLeft={node.x * mobileNetworkScale - node.shift - 1.25}
                $tabletLeft={node.x * tabletNetworkScale - node.shift - 1.25}
                style={{ top: `${node.y}%` }}
              >
                {application && node.route ? (
                  <Node
                    {...common}
                    as={Link}
                    to={node.route}
                    aria-current={selected?.id === node.id ? 'page' : undefined}
                    onClick={() => {
                      if (selected?.id === node.id) panelTitleRef.current?.focus();
                    }}
                    onKeyDown={(event) => {
                      if (event.key === ' ') {
                        event.preventDefault();
                        event.currentTarget.click();
                      }
                    }}
                  >
                    {label}
                  </Node>
                ) : (
                  <Node
                    {...common}
                    type="button"
                    aria-pressed={selected?.id === node.id}
                    onClick={() => {
                      if (selected?.id === node.id) panelTitleRef.current?.focus();
                      else setSelectedId(node.id);
                    }}
                  >
                    {label}
                  </Node>
                )}
              </NodeZone>
            );})}
          </Network>

          {isCompact && showHome && !selected && isAtTop && (
            <HomeScrollCue
              type="button"
              aria-label={t('identity.scrollDown')}
              onClick={(event) => {
                if (event.detail === 0) homeFocusTargetRef.current?.focus({ preventScroll: true });
                window.scrollBy({
                  top: window.innerHeight * 0.7,
                  behavior: reduceMotion ? 'auto' : 'smooth',
                });
              }}
            >
              <FiArrowDown aria-hidden="true" />
            </HomeScrollCue>
          )}

          {showHome && !selected && (
            <SelectedContentLayout>
              <TechnologyTrack aria-hidden="true" />
              <PanelFrame $home>
                <Panel as="div" $application={application} $home>
                  <NeuralHome onActiveSectionChange={setHomeActiveId} focusTargetRef={homeFocusTargetRef} />
                </Panel>
              </PanelFrame>
            </SelectedContentLayout>
          )}

          {selected && (
            <SelectedContentLayout>
              <TechnologyTrack>
                {railLogos && (
                  <LogoLoop
                    logos={railLogos}
                    direction="up"
                    layout="line"
                    labels="hover"
                    muted={0.5}
                    logoHeight={32}
                    width="3rem"
                    gap={28}
                    speed={50}
                    fadeOut
                    className={selected.id === 'about' || selected.id === 'projects' || selected.id === 'contact' ? 'logoloop--details' : undefined}
                    ariaLabel={selected.id === 'about'
                      ? t('aboutVisuals.label')
                      : selected.id === 'projects' ? t('projects.projectRail')
                      : selected.id === 'contact' ? t('navigation.contact')
                        : language === 'it' ? 'Tecnologie' : 'Technologies'}
                  />
                )}
              </TechnologyTrack>

              <PanelFrame>
                <Panel
                  ref={panelRef}
                  $application={application}
                  id={panelId}
                  aria-live={selected.wideContent ? 'off' : 'polite'}
                  aria-label={selected.wideContent ? selected.label : undefined}
                  tabIndex={selected.wideContent ? 0 : -1}
                >
                  <BackButton type="button" onClick={showNetwork}>
                    <FiArrowLeft aria-hidden="true" /> {language === 'it' ? 'Torna alla rete' : 'Back to network'}
                  </BackButton>
                  <PanelContent key={selected.id}>
                    <PanelHeading>
                      <PanelIndex>{String(selected.index + 1).padStart(2, '0')} / {selected.label}</PanelIndex>
                      <PanelTitle ref={panelTitleRef} tabIndex={-1}>
                        {selected.descriptionKey ? t(selected.descriptionKey) : selected.description}
                      </PanelTitle>
                    </PanelHeading>
                    {selected.wideContent && !application && (
                      <LanguageControls role="group" aria-label="Language / Lingua">
                        <span aria-hidden="true">LANG /</span>
                        <LanguageButton type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</LanguageButton>
                        <LanguageButton type="button" lang="it" aria-pressed={language === 'it'} onClick={() => setLanguage('it')}>IT</LanguageButton>
                      </LanguageControls>
                    )}
                    <PanelIntro $wide={Boolean(selected.wideContent)}>
                      <NeuralSectionErrorBoundary fallback={(
                        <div role="alert" style={{ minHeight: '18rem' }}>
                          <p>{language === 'it' ? 'Impossibile caricare questa sezione.' : 'Unable to load this section.'}</p>
                          <PanelLink as="button" type="button" onClick={() => window.location.reload()}>
                            {language === 'it' ? 'Ricarica' : 'Reload'}
                          </PanelLink>
                        </div>
                      )}>
                        <Suspense fallback={(
                          <div role="status" style={{ minHeight: '18rem' }}>
                            {language === 'it' ? 'Caricamento…' : 'Loading…'}
                          </div>
                        )}>
                          {selected.content}
                        </Suspense>
                      </NeuralSectionErrorBoundary>
                    </PanelIntro>
                    {selected.route && !application && (
                      <PanelLink href={selected.route}>
                        Explore {selected.label} <FiArrowUpRight aria-hidden="true" />
                      </PanelLink>
                    )}
                  </PanelContent>
                </Panel>
              </PanelFrame>
            </SelectedContentLayout>
          )}
        </Stage>
        {isCompact && (showHome || selectedId === 'about' || selectedId === 'contact') && (
          <ScrollTopButton
            $visible={showScrollTop}
            type="button"
            aria-label={t('common.backToTop')}
            aria-hidden={!showScrollTop}
            tabIndex={showScrollTop ? 0 : -1}
            onClick={(event) => {
              event.currentTarget.blur();
              window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
            }}
          >
            <FiArrowUp aria-hidden="true" />
          </ScrollTopButton>
        )}
      </Prototype>
    </ThemeProvider>
  );
};
