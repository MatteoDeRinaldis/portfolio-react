import React, { FC, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ThemeProvider } from 'styled-components';
import { BrowserRouter, Link, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { FiArrowUp, FiDownload, FiFileText, FiLock, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import styled from 'styled-components';
import { version } from '../package.json';
import { LanguageProvider, useTranslation, type Language } from './i18n';
import { GlobalStyle } from './styles/GlobalStyle';
import { darkTheme, lightTheme, neuralColors, type Theme } from './styles/theme';
import { NeuralNavigation } from './components/experimental/NeuralNavigation/NeuralNavigation';
import { neuralContentPaddingRight, scrollTopButtonStyles } from './components/experimental/NeuralNavigation/NeuralNavigation.styles';
import { defaultNodes } from './components/experimental/NeuralNavigation/nodes';
import { EXTERNAL_LINKS } from './constants/externalLinks';
import {
  PdfCloseButton,
  PdfDocument,
  PdfDownloadButton,
  PdfModal,
  PdfModalContent,
  PdfModalFooter,
  PdfModalHeader,
  PdfModalTitle,
} from './components/Footer/Footer.styles';
import { PrivacyPolicy, privacyPolicyLastUpdated } from './pages/PrivacyPolicy';
import { Seo } from './seo/Seo';
import { normalizePath } from './seo/seoConfig';
import { downloadCv } from './utils/downloadCv';

const CvPdfViewer = lazy(() => import('./components/Footer/CvPdfViewer'));

const focusableSelector = 'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]';

const getModalFocusables = (dialog: HTMLElement) => Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector))
  .filter((element) => element.tabIndex >= 0
    && !element.matches(':disabled')
    && !element.closest('[hidden], [inert], [aria-hidden="true"]')
    && element.getClientRects().length > 0
    && getComputedStyle(element).visibility !== 'hidden');

const AppLayout = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  min-width: 0;
  overflow-x: clip;
  background-color: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkBackground : theme.colors.background};

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    padding-bottom: var(--footer-height, 5rem);
  }
`;

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

type ThemeMode = Theme['mode'];

const interfaceConfig: { fixedLanguage?: Language; fixedTheme?: ThemeMode } = {
  fixedLanguage: 'en',
  fixedTheme: 'dark',
};

const Controls = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  color: ${({ theme }) => theme.colors.textLight};
`;

const ControlButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  min-height: 2.75rem;
  color: ${({ theme }) => theme.colors.textLight};
  font: 0.7rem/1 ${({ theme }) => theme.fonts.mono};

  &[aria-pressed='true'] {
    color: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkAccent : neuralColors.lightAccent};
    font-weight: ${({ theme }) => theme.fontWeights.bold};
  }

  &:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
  svg { width: 1.15rem; height: 1.15rem; }
`;

const LegalFooter = styled.footer`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem 1rem;
  padding: 1rem clamp(1rem, 2vw, 2rem);
  color: ${({ theme }) => theme.colors.textLight};
  font: ${({ theme }) => theme.fontSizes.xs}/1.5 ${({ theme }) => theme.fonts.mono};
  border-top: 1px solid ${({ theme }) => theme.colors.border};

  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.25rem;
  }

  a, button { color: inherit; font: inherit; }
  a:hover, button:hover { color: ${({ theme }) => theme.colors.text}; }
  a:focus-visible, button:focus-visible { outline: 1px solid ${neuralColors.darkAccent}; outline-offset: 3px; }
  button:disabled { opacity: 0.6; cursor: wait; }
  [role='alert'] { flex-basis: 100%; color: ${({ theme }) => theme.colors.error}; }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    position: fixed;
    z-index: 20;
    right: 0;
    bottom: 0;
    left: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.5rem;
    padding: 0.75rem 1rem calc(0.75rem + env(safe-area-inset-bottom, 0px));
    background-color: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkBackground : theme.colors.background};

    .legal-copy { display: contents; }
    .copyright { grid-column: 1 / -1; }
    .legal-separator { display: none; }
    nav { justify-content: flex-end; gap: 0.75rem; }
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    .copyright-details { display: none; }
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    padding-right: ${neuralContentPaddingRight};
  }

  @media (min-width: 769px) and (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    padding-inline: clamp(1rem, 2vw, 2rem);
  }
`;

const CvDownloadError = styled.p`
  margin: 0;
  padding: 0 ${({ theme }) => theme.spacing[6]} ${({ theme }) => theme.spacing[4]};
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

class CvViewerErrorBoundary extends React.Component<{ children: React.ReactNode; fallback: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error('CV viewer failed to load:', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const NeuralModalContent = styled(PdfModalContent)`
  --modal-accent: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkAccent : neuralColors.lightAccent};
  --modal-accent-line: ${({ theme }) => theme.mode === 'dark' ? 'rgba(155, 218, 215, 0.24)' : 'rgba(23, 96, 95, 0.35)'};
  border-color: var(--modal-accent-line);
  background: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkBackground : theme.colors.surface};

  ${PdfModalHeader}, ${PdfModalFooter} {
    border-color: var(--modal-accent-line);
    background: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkBackground : theme.colors.surface};
  }

  ${PdfModalTitle} svg, ${PdfModalFooter} time { color: var(--modal-accent); }

  ${PdfDownloadButton}, ${PdfCloseButton} {
    border-color: var(--modal-accent-line);
    background: transparent;
    color: ${({ theme }) => theme.colors.text};

    &:hover {
      border-color: var(--modal-accent);
      background: ${({ theme }) => theme.mode === 'dark' ? 'rgba(155, 218, 215, 0.08)' : 'rgba(23, 96, 95, 0.06)'};
      color: var(--modal-accent);
    }

    &:focus-visible { outline-color: var(--modal-accent); }
  }

  ${PdfDocument} {
    background: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkSurface : theme.colors.background};
    scrollbar-color: var(--modal-accent-line) transparent;
  }
`;

const PrivacyDocumentArea = styled.div`
  position: relative;
  display: flex;
  flex: 1 1 auto;
  min-height: 0;

  ${PdfDocument} { min-width: 0; }
`;

const PrivacyScrollTopButton = styled.button<{ $visible: boolean }>`
  --neural-accent: var(--modal-accent);
  --neural-line: var(--modal-accent-line);
  --neural-background: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkBackground : theme.colors.background};
  ${scrollTopButtonStyles}
  position: absolute;
  right: 1rem;
  bottom: 1rem;
`;

const LEGACY_THEME_STORAGE_KEYS = ['theme', 'portfolio-theme', 'portfolio-theme-mode'];

const cleanupLegacyThemeStorage = () => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    LEGACY_THEME_STORAGE_KEYS.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage access failures while cleaning legacy values.
  }
};

const ScrollToTop: FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
};

const InterfaceControls: FC<{ themeMode: ThemeMode; onToggleTheme: () => void }> = ({ themeMode, onToggleTheme }) => {
  const { language, setLanguage } = useTranslation();

  return (
    <Controls>
      {!interfaceConfig.fixedLanguage && (
        <div role="group" aria-label="Language / Lingua">
          <ControlButton type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</ControlButton>
          <ControlButton type="button" lang="it" aria-pressed={language === 'it'} onClick={() => setLanguage('it')}>IT</ControlButton>
        </div>
      )}
      {!interfaceConfig.fixedTheme && (
        <ControlButton
          type="button"
          aria-label={language === 'it' ? 'Cambia tema' : 'Toggle theme'}
          aria-pressed={themeMode === 'light'}
          onClick={onToggleTheme}
        >
          {themeMode === 'dark' ? <FiMoon aria-hidden="true" /> : <FiSun aria-hidden="true" />}
        </ControlButton>
      )}
    </Controls>
  );
};

const NeuralRoute: FC<{ theme: Theme; themeMode: ThemeMode; onToggleTheme: () => void }> = ({ theme, themeMode, onToggleTheme }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const selected = defaultNodes.find((node) => node.route === normalizePath(pathname).toLowerCase());

  return (
    <NeuralNavigation
      application
      theme={theme}
      showHome={normalizePath(pathname).toLowerCase() === '/'}
      selectedId={selected?.id ?? null}
      onReturnToNetwork={() => navigate('/')}
      controls={<InterfaceControls themeMode={themeMode} onToggleTheme={onToggleTheme} />}
    />
  );
};

const AppContent: FC = () => {
  const { language, t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();
  const isPrivacyOpen = normalizePath(location.pathname).toLowerCase() === '/privacy-policy';
  const privacyBackgroundLocation = location.state?.backgroundLocation;
  const routeLocation = privacyBackgroundLocation ?? location;
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => 'dark');
  const [isDownloadingCv, setIsDownloadingCv] = useState(false);
  const [cvDownloadError, setCvDownloadError] = useState(false);
  const [isCvOpen, setIsCvOpen] = useState(false);
  const [showPrivacyScrollTop, setShowPrivacyScrollTop] = useState(false);
  const [cvLastModified, setCvLastModified] = useState<string | null>();
  const footerRef = useRef<HTMLElement>(null);
  const privacyDocumentRef = useRef<HTMLDivElement>(null);
  const cvTriggerRef = useRef<HTMLButtonElement>(null);
  const privacyTriggerRef = useRef<HTMLAnchorElement>(null);
  const cvDialogRef = useRef<HTMLDivElement>(null);
  const privacyDialogRef = useRef<HTMLDivElement>(null);
  const cvCloseRef = useRef<HTMLButtonElement>(null);
  const privacyCloseRef = useRef<HTMLButtonElement>(null);
  const activeModalRef = useRef<{ dialog: HTMLElement; trigger: HTMLElement | null } | null>(null);
  const effectiveThemeMode = interfaceConfig.fixedTheme ?? themeMode;

  useEffect(() => {
    if (!isPrivacyOpen) setShowPrivacyScrollTop(false);
  }, [isPrivacyOpen]);

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer) return undefined;

    const updateFooterHeight = () => {
      document.documentElement.style.setProperty('--mobile-footer-height', `${footer.getBoundingClientRect().height}px`);
    };

    updateFooterHeight();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateFooterHeight);
    observer?.observe(footer);
    window.addEventListener('resize', updateFooterHeight);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateFooterHeight);
      document.documentElement.style.removeProperty('--mobile-footer-height');
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = effectiveThemeMode;
    document.documentElement.style.colorScheme = effectiveThemeMode;
    cleanupLegacyThemeStorage();
  }, [effectiveThemeMode]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useLayoutEffect(() => {
    const dialog = isPrivacyOpen ? privacyDialogRef.current : isCvOpen ? cvDialogRef.current : null;
    if (!dialog) {
      const trigger = activeModalRef.current?.trigger;
      activeModalRef.current = null;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
      return;
    }

    const trigger = isPrivacyOpen ? privacyTriggerRef.current : cvTriggerRef.current;
    const closeButton = isPrivacyOpen ? privacyCloseRef.current : cvCloseRef.current;
    activeModalRef.current = { dialog, trigger };
    dialog.inert = false;
    (closeButton ?? dialog).focus({ preventScroll: true });

    const focusInside = (event: FocusEvent) => {
      if (event.target instanceof Node && !dialog.contains(event.target)) (closeButton ?? dialog).focus({ preventScroll: true });
    };

    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusables = getModalFocusables(dialog);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement;

      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
      } else if (!dialog.contains(current) || current === dialog) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('focusin', focusInside);
    document.addEventListener('keydown', trapFocus, true);
    return () => {
      document.removeEventListener('focusin', focusInside);
      document.removeEventListener('keydown', trapFocus, true);
      if (dialog.isConnected) dialog.inert = true;
    };
  }, [isCvOpen, isPrivacyOpen]);

  useEffect(() => {
    if (!isCvOpen && !isPrivacyOpen) return undefined;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (isPrivacyOpen) navigate(privacyBackgroundLocation ?? '/');
      else if (isCvOpen) setIsCvOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isCvOpen, isPrivacyOpen, navigate, privacyBackgroundLocation]);

  useEffect(() => {
    if (!isCvOpen) return undefined;

    const controller = new AbortController();
    setCvLastModified(undefined);

    const loadCvLastModified = async () => {
      try {
        const response = await fetch(EXTERNAL_LINKS.cv, {
          method: 'HEAD',
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Failed to retrieve CV metadata (${response.status})`);
        }

        const lastModified = response.headers.get('Last-Modified');
        if (!lastModified) {
          setCvLastModified(null);
          return;
        }

        const date = new Date(lastModified);
        if (Number.isNaN(date.getTime())) {
          throw new Error('Supabase returned an invalid CV Last-Modified date');
        }

        setCvLastModified(date.toISOString());
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('CV last-modified lookup failed:', error);
        setCvLastModified(null);
      }
    };

    void loadCvLastModified();
    return () => controller.abort();
  }, [isCvOpen]);

  const toggleThemeMode = () => {
    setThemeMode((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'));
  };

  const handleDownloadCv = async () => {
    setCvDownloadError(false);
    setIsDownloadingCv(true);
    try {
      await downloadCv();
    } catch (error) {
      console.error('CV download failed:', error);
      setCvDownloadError(true);
    } finally {
      setIsDownloadingCv(false);
    }
  };

  const activeTheme = effectiveThemeMode === 'light' ? lightTheme : darkTheme;
  const neuralInterface = <NeuralRoute theme={activeTheme} themeMode={effectiveThemeMode} onToggleTheme={toggleThemeMode} />;

  useEffect(() => {
    const isProduction =
      import.meta.env.PROD &&
      window.location.hostname === 'matteoderinaldis.com';

    if (!isProduction) {
      return undefined;
    }

    const script = document.createElement('script');

    script.type = 'module';
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon = JSON.stringify({
      token: '8b5a899ac5d3414c8ca018fec6d46c70',
    });

    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  return (
    <ThemeProvider theme={activeTheme}>
        <ScrollToTop />
        <Seo />
        <GlobalStyle $fullViewport />
        <AppLayout inert={isCvOpen || isPrivacyOpen}>
          <MainContent>
            <Routes location={routeLocation}>
              <Route path="/" element={neuralInterface} />
              <Route path="/projects" element={neuralInterface} />
              <Route path="/about" element={neuralInterface} />
              <Route path="/skills" element={neuralInterface} />
              <Route path="/contact" element={neuralInterface} />
              <Route path="/privacy-policy" element={neuralInterface} />
            </Routes>
          </MainContent>
          <LegalFooter ref={footerRef}>
            <span className="legal-copy">
              <span className="copyright">
                © 2026 Matteo De Rinaldis{' '}
                <span className="copyright-details">· {t('common.allRightsReserved')}{' '}</span>
                · v{version}
              </span>
              <span className="legal-separator"> |{' '}</span>
              <Link ref={privacyTriggerRef} to="/privacy-policy" state={{ backgroundLocation: location }}>{t('common.privacyPolicy')}</Link>
            </span>
            <nav aria-label="Legal and social links">
              <a href="https://github.com/MatteoDeRinaldis" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="https://linkedin.com/in/matteo-de-rinaldis" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <button
                ref={cvTriggerRef}
                type="button"
                onClick={() => {
                  setCvDownloadError(false);
                  setIsCvOpen(true);
                }}
              >
                {t('common.cv')}
              </button>
            </nav>
          </LegalFooter>
        </AppLayout>
        <AnimatePresence>
          {isCvOpen && (
            <PdfModal
              ref={cvDialogRef}
              as={motion.div}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cv-modal-title"
              tabIndex={-1}
              onClick={(event) => {
                if (event.target === event.currentTarget) setIsCvOpen(false);
              }}
            >
              <NeuralModalContent
                as={motion.div}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 8 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <PdfModalHeader $compact>
                  <PdfModalTitle id="cv-modal-title" $compact>
                    <FiFileText aria-hidden="true" />
                    {t('common.cvTitle')}
                  </PdfModalTitle>
                  <div>
                    <PdfDownloadButton
                      as="button"
                      $compact
                      type="button"
                      onClick={handleDownloadCv}
                      disabled={isDownloadingCv}
                      aria-label={t('common.downloadCv')}
                    >
                      <FiDownload aria-hidden="true" />
                    </PdfDownloadButton>
                    <PdfCloseButton
                      ref={cvCloseRef}
                      $compact
                      type="button"
                      onClick={() => setIsCvOpen(false)}
                      aria-label={t('common.closeCv')}
                    >
                      <FiX aria-hidden="true" />
                    </PdfCloseButton>
                  </div>
                </PdfModalHeader>
                {cvDownloadError && <CvDownloadError role="alert">{t('common.errorCv')}</CvDownloadError>}
                <PdfDocument>
                  <CvViewerErrorBoundary fallback={<span role="alert">{t('common.errorCv')}</span>}>
                    <Suspense fallback={<span role="status">{t('common.loadingCv')}</span>}>
                      <CvPdfViewer />
                    </Suspense>
                  </CvViewerErrorBoundary>
                </PdfDocument>
                <PdfModalFooter>
                  <span>{t('common.cvLastUpdated')}:</span>
                  {cvLastModified
                    ? (
                      <time dateTime={cvLastModified}>
                        {new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(new Date(cvLastModified))}
                      </time>
                    )
                    : (
                      <span>
                        {cvLastModified === undefined
                          ? t('common.cvUpdateDateLoading')
                          : t('common.cvUpdateDateUnavailable')}
                      </span>
                    )}
                </PdfModalFooter>
              </NeuralModalContent>
            </PdfModal>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {isPrivacyOpen && (
            <PdfModal
              ref={privacyDialogRef}
              as={motion.div}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="privacy-modal-title"
              tabIndex={-1}
              onClick={(event) => {
                if (event.target === event.currentTarget) navigate(privacyBackgroundLocation ?? '/');
              }}
            >
              <NeuralModalContent
                as={motion.div}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 8 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <PdfModalHeader $compact>
                  <PdfModalTitle id="privacy-modal-title" $compact>
                    <FiLock aria-hidden="true" />
                    {t('common.privacyPolicy')}
                  </PdfModalTitle>
                  <div>
                    <PdfCloseButton
                      ref={privacyCloseRef}
                      $compact
                      type="button"
                      onClick={() => navigate(privacyBackgroundLocation ?? '/')}
                      aria-label={t('common.closePrivacyPolicy')}
                    >
                      <FiX aria-hidden="true" />
                    </PdfCloseButton>
                  </div>
                </PdfModalHeader>
                <PrivacyDocumentArea>
                  <PdfDocument
                    ref={privacyDocumentRef}
                    onScroll={(event) => setShowPrivacyScrollTop(event.currentTarget.scrollTop > 300)}
                  >
                    <PrivacyPolicy />
                  </PdfDocument>
                  <PrivacyScrollTopButton
                    $visible={showPrivacyScrollTop}
                    type="button"
                    aria-label={t('common.backToTop')}
                    aria-hidden={!showPrivacyScrollTop}
                    tabIndex={showPrivacyScrollTop ? 0 : -1}
                    onClick={(event) => {
                      event.currentTarget.blur();
                      privacyDocumentRef.current?.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
                    }}
                  >
                    <FiArrowUp aria-hidden="true" />
                  </PrivacyScrollTopButton>
                </PrivacyDocumentArea>
                <PdfModalFooter>
                  <span>{t('common.cvLastUpdated')}:</span>
                  <time dateTime={privacyPolicyLastUpdated}>
                    {new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(
                      new Date(`${privacyPolicyLastUpdated}T00:00:00Z`),
                    )}
                  </time>
                </PdfModalFooter>
              </NeuralModalContent>
            </PdfModal>
          )}
        </AnimatePresence>
    </ThemeProvider>
  );
};

const App: FC = () => (
  <LanguageProvider fixedLanguage={interfaceConfig.fixedLanguage}>
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  </LanguageProvider>
);

export default App;
