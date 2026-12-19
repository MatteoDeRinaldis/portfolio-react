import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';
import { neuralColors } from '../../../styles/theme';

export const neuralContentPaddingRight = '4.5rem';

export const Prototype = styled.section<{ $application?: boolean }>`
  --neural-accent: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkAccent : neuralColors.lightAccent};
  --neural-line: ${({ theme }) => theme.mode === 'dark' ? 'rgba(155, 218, 215, 0.24)' : 'rgba(23, 96, 95, 0.4)'};
  --neural-background: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkBackground : theme.colors.background};
  --neural-footer-height: ${({ $application }) => $application ? 'var(--footer-height, 5rem)' : '0px'};
  --neural-content-start: calc(25.35% + 180px + 3rem + 90px);
  --neural-content-padding-right: ${neuralContentPaddingRight};
  --neural-content-max-height: min(calc(100% + 6rem), max(14rem, calc(100dvh - 10rem - var(--neural-footer-height))));
  position: relative;
  overflow: hidden;
  flex: ${({ $application }) => $application ? '1' : 'initial'};
  min-height: ${({ $application }) => $application ? '0' : '100vh'};
  padding: ${({ $application }) => $application ? '0' : 'clamp(1.25rem, 3vw, 3rem)'};
  background-color: var(--neural-background);
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.primary};
  box-sizing: border-box;

  *, *::before, *::after { box-sizing: border-box; }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    ${({ $application }) => $application && css`
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(max-content, 1fr);
      min-height: min-content;
    `}
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.wide}) {
    --neural-content-start: calc(43.5% + 20px);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    --neural-content-max-height: max(14rem, calc(100dvh - 10rem - var(--neural-footer-height)));
  }
`;

export const Header = styled.header<{ $application?: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.5rem;
  max-width: ${({ $application }) => $application ? 'none' : '1440px'};
  margin: 0 auto;
  padding: ${({ $application }) => $application ? '1.25rem clamp(1rem, 2vw, 2rem) 0' : '0'};

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    ${({ $application }) => $application && css`
      grid-area: 1 / 1;
      align-self: start;
      position: relative;
      z-index: 5;
      width: 100%;
      pointer-events: none;

      > * { pointer-events: auto; }
    `}
  }
`;

export const HeaderLabel = styled.p<{ $application?: boolean }>`
  margin: 0 0 0.75rem;
  color: var(--neural-accent);
  font: ${({ $application }) => $application ? '600 clamp(1rem, 2.2vw, 1.65rem)' : '0.65rem'}/1.4 ${({ theme, $application }) => $application ? theme.fonts.primary : theme.fonts.mono};
  letter-spacing: ${({ $application }) => $application ? '0.04em' : '0.14em'};
  text-transform: uppercase;
  overflow-wrap: anywhere;
`;

export const HeaderTitle = styled.h1`
  margin: 0;
  font-size: clamp(1.75rem, 3vw, 2.75rem);
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  letter-spacing: -0.05em;
  line-height: 1.1;

  a { color: inherit; text-decoration: none; }
  a:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: 4px; }
  a svg {
    display: inline-block;
    width: 0.75em;
    height: 0.75em;
    margin-left: 0.35rem;
    color: var(--neural-accent);
    opacity: 0.4;
    vertical-align: middle;
    transition: opacity 220ms ease, transform 220ms ease;
  }
  a:hover svg, a:focus-visible svg { opacity: 1; transform: translate(2px, -2px); }
  @media (prefers-reduced-motion: reduce) { a svg { transition: none; } }
  span { color: var(--neural-accent); }
`;

export const Status = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-top: 0.25rem;
  color: ${({ theme }) => theme.colors.textLight};
  font: ${({ theme }) => theme.fontSizes.xs}/1.4 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.65rem;
  }

  span {
    width: 0.4rem;
    height: 0.4rem;
    border-radius: 50%;
    background: var(--neural-accent);
    box-shadow: 0 0 0.7rem var(--neural-accent);
  }

  @media (max-width: 480px) { font-size: 0; }
`;

const scrollCuePulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
`;

export const HomeScrollCue = styled.button`
  display: none;

  @media (max-width: 480px) {
    position: absolute;
    z-index: 10;
    top: calc(432px + var(--neural-home-network-offset));
    left: 50%;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 1px solid var(--neural-line);
    border-radius: 50%;
    background: var(--neural-background);
    color: var(--neural-accent);
    cursor: pointer;
    transform: translateX(-50%);

    svg {
      width: 1.25rem;
      height: 1.25rem;
      animation: ${scrollCuePulse} 1.8s ease-in-out infinite;
    }

    &:focus-visible { outline: 2px solid var(--neural-accent); outline-offset: 3px; }
    @media (prefers-reduced-motion: reduce) { svg { animation: none; } }
  }
`;

export const scrollTopButtonStyles = css<{ $visible: boolean }>`
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--neural-line);
  border-radius: 50%;
  background: var(--neural-background);
  color: var(--neural-accent);
  cursor: pointer;
  opacity: ${({ $visible }) => $visible ? 1 : 0};
  visibility: ${({ $visible }) => $visible ? 'visible' : 'hidden'};
  pointer-events: ${({ $visible }) => $visible ? 'auto' : 'none'};
  transition: opacity 220ms ease, visibility 0s linear ${({ $visible }) => $visible ? '0s' : '220ms'};

  svg { width: 1.25rem; height: 1.25rem; }
  &:focus-visible { outline: 2px solid var(--neural-accent); outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const ScrollTopButton = styled.button<{ $visible: boolean }>`
  display: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    ${scrollTopButtonStyles}
    position: fixed;
    z-index: 10;
    right: 1rem;
    bottom: calc(var(--neural-footer-height) + 0.75rem);
  }
`;

export const Stage = styled.div<{ $nodeCount: number; $showContent: boolean; $application?: boolean; $showHome?: boolean }>`
  --neural-content-height-reduction: ${({ $application }) => $application ? 'calc(clamp(1.925rem, 3.3vw, 3.025rem) - 1.3rem)' : '0px'};
  position: relative;
  isolation: isolate;
  max-width: ${({ $application }) => $application ? 'none' : '1440px'};
  min-height: ${({ $nodeCount, $application }) => $application
    ? `clamp(${$nodeCount * 60 + 100}px, calc(100dvh - 11rem - var(--neural-footer-height)), ${Math.max(580, $nodeCount * 90 + 160)}px)`
    : `${Math.max(580, $nodeCount * 90 + 160)}px`};
  margin: 1rem auto 1.5rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    --neural-content-max-height: calc(100% - 3rem);
    --neural-content-height-reduction: 0px;

    ${({ $application }) => $application && css`
      grid-area: 1 / 1;
      align-self: center;
      width: 100%;
      margin: 0;
    `}
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    --neural-home-network-offset: max(-24px, calc(min(35.75vw, 214.5px) - 240px + 0.6rem));
    display: ${({ $showHome }) => ($showHome ? 'flow-root' : 'block')};
    min-height: ${({ $nodeCount, $showContent }) => ($showContent ? 0 : Math.max(480, $nodeCount * 80 + 120))}px;
  }
`;

export const Network = styled.div<{ $showContent: boolean; $showHome?: boolean }>`
  position: absolute;
  inset: 0;
  overflow: hidden;
  container-type: inline-size;

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    display: ${({ $showContent }) => ($showContent ? 'none' : 'block')};
    height: ${({ $showHome }) => ($showHome ? '480px' : 'auto')};
    ${({ $showHome, theme }) => $showHome && css`
      --neural-line: ${theme.mode === 'dark' ? 'rgba(155, 218, 215, 0.4)' : 'rgba(23, 96, 95, 0.55)'};
      transform: translateY(var(--neural-home-network-offset));
    `}
  }

  @media (min-width: 769px) and (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    ${({ $showHome }) => $showHome && css`
      width: min(100%, 720px);
      margin-inline: auto;
    `}
  }
`;

export const PortraitFrame = styled.div<{ $application?: boolean; $home?: boolean }>`
  position: absolute;
  z-index: 2;
  top: 50%;
  left: 0;
  width: ${({ $application }) => $application
    ? 'min(36%, 420px, max(240px, calc(100dvh - 12rem - var(--neural-footer-height))))'
    : '36%'};
  aspect-ratio: 1;
  padding: 0.6rem;
  border: 1px solid rgba(155, 218, 215, 0.35);
  border-radius: 50%;
  background: ${({ theme }) => theme.mode === 'dark' ? neuralColors.darkSurface : theme.colors.background};
  transform: translate(-30%, -50%);

  &::after {
    position: absolute;
    inset: -0.6rem;
    border: 1px dashed rgba(155, 218, 215, 0.16);
    border-radius: 50%;
    content: '';
    pointer-events: none;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    ${({ $home }) => $home && css`width: min(71.5%, 429px);`}
  }

  @media (min-width: 769px) and (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    ${({ $home }) => $home && css`
      left: 0.6rem;
      transform: translate(0, -50%);
    `}
  }
`;

export const Portrait = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  filter: grayscale(1) brightness(0.7) contrast(1.08);
`;

export const PortraitLink = styled(Link)`
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--neural-accent);
    outline-offset: 3px;
  }
`;

export const Trace = styled.svg<{ $home?: boolean; $mobileScale: number; $tabletScale: number }>`
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    ${({ $home, $mobileScale }) => $home && css`width: ${$mobileScale * 100}%;`}
  }

  @media (min-width: 769px) and (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    ${({ $home, $tabletScale }) => $home && css`
      width: ${$tabletScale * 100}%;
      clip-path: inset(0 0 0 0.6rem);
    `}
  }
`;

export const Connection = styled(motion.line)<{ $active: boolean }>`
  fill: none;
  stroke: ${({ $active }) => ($active ? 'var(--neural-accent)' : 'var(--neural-line)')};
  stroke-width: ${({ $active }) => ($active ? 1.5 : 1)};
  transition: stroke 220ms ease, stroke-width 220ms ease;

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const NodeZone = styled.div<{ $home?: boolean; $left: number; $mobileLeft: number; $tabletLeft: number }>`
  position: absolute;
  z-index: 3;
  left: ${({ $left }) => $left}%;
  width: 22%;
  height: 48px;
  transform: translate(-5px, -50%);

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    width: 66%;
    ${({ $home, $mobileLeft }) => $home && css`
      left: ${$mobileLeft}%;
      width: calc(100% - ${$mobileLeft}%);
      transform: translate(-7px, -50%);
    `}
  }

  @media (min-width: 769px) and (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    ${({ $home, $tabletLeft }) => $home && css`
      left: ${$tabletLeft}%;
      width: calc(100% - ${$tabletLeft}%);
    `}
  }
`;

export const Node = styled.button<{ $active: boolean; $home?: boolean }>`
  position: absolute;
  top: 0;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: max-content;
  max-width: calc(100% - 5.25cqw);
  min-height: 48px;
  padding: 0.4rem 0.25rem 0.4rem 1.25rem;
  border: 0;
  background: none;
  color: ${({ theme, $active }) => ($active ? theme.colors.text : theme.colors.textLight)};
  text-align: left;
  cursor: pointer;
  transition: left 260ms cubic-bezier(0.22, 1, 0.36, 1), color 220ms ease;

  &::before {
    position: absolute;
    left: 0;
    top: 50%;
    width: 10px;
    height: 10px;
    border: 1px solid var(--neural-accent);
    border-radius: 50%;
    background: ${({ $active }) => ($active ? 'var(--neural-accent)' : 'var(--neural-background)')};
    box-shadow: ${({ $active }) => ($active ? '0 0 14px rgba(155, 218, 215, 0.8)' : 'none')};
    content: '';
    transform: translateY(-50%);
    transition: background-color 220ms ease, box-shadow 220ms ease;
  }

  svg {
    flex: none;
    width: 0.75em;
    height: 0.75em;
    color: var(--neural-accent);
    opacity: ${({ $active }) => ($active ? 1 : 0.4)};
    transition: opacity 220ms ease, transform 220ms ease;
    transform: ${({ $active }) => ($active ? 'translate(2px, -2px)' : 'none')};
  }

  &:focus-visible {
    outline: 1px solid var(--neural-accent);
    outline-offset: 3px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    gap: 0.35rem;
    ${({ $home }) => $home && css`
      &::before { width: 14px; height: 14px; }
    `}
  }

  @media (prefers-reduced-motion: reduce) {
    &, &::before, svg { transition: none; }
  }
`;

export const NodeIndex = styled.span`
  flex: none;
  color: var(--neural-accent);
  font: 0.62rem/1 ${({ theme }) => theme.fonts.mono};

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) { display: none; }
`;

export const NodeLabel = styled.span<{ $active: boolean; $home?: boolean }>`
  display: inline-flex;
  align-items: center;
  flex: 0 1 auto;
  gap: 0.35rem;
  min-width: 0;
  color: ${({ theme, $active }) => ($active ? theme.colors.text : theme.colors.textLight)};
  font-size: clamp(0.85rem, 1.15vw, 1.05rem);
  font-weight: ${({ theme, $active }) => ($active ? theme.fontWeights.bold : theme.fontWeights.normal)};
  transform: scale(${({ $active }) => ($active ? 1.08 : 1)});
  transform-origin: left center;
  transition: color 220ms ease, transform 220ms ease;

  span {
    display: block;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    ${({ $home }) => $home && css`font-size: 1rem;`}
  }

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

const reveal = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

export const panelReveal = css`
  animation: ${reveal} 260ms ease both;

  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

export const SelectedContentLayout = styled.div`
  position: absolute;
  z-index: 4;
  top: 50%;
  /* Keep the technology rail just past the longest expanded navigation label. */
  left: calc(var(--neural-content-start) - 3rem - 90px);
  right: 0;
  display: flex;
  align-items: stretch;
  gap: 90px;
  height: calc(var(--neural-content-max-height) - var(--neural-content-height-reduction));
  max-height: calc(var(--neural-content-max-height) - var(--neural-content-height-reduction));
  transform: translateY(-50%);

  @media (max-width: ${({ theme }) => theme.breakpoints.wide}) {
    position: static;
    display: contents;
  }
`;

export const TechnologyTrack = styled.div`
  position: relative;
  z-index: 1;
  flex: 0 0 3rem;
  width: 3rem;
  color: ${({ theme }) => theme.colors.primary};
  font-size: 1.75rem;
  pointer-events: none;

  .logoloop--vertical {
    box-sizing: content-box;
    height: 100%;
    padding: 0 6rem 0 0;
    pointer-events: auto;
  }

  .logoloop--details .logoloop__tip {
    width: max-content;
    max-width: 5rem;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.wide}) {
    display: none;
  }
`;

export const PanelFrame = styled.div<{ $home?: boolean }>`
  position: relative;
  z-index: 0;
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  max-height: 100%;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    height: auto;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.wide}) {
    position: absolute;
    z-index: 4;
    top: 50%;
    left: var(--neural-content-start);
    width: calc(100% - var(--neural-content-start));
    height: calc(var(--neural-content-max-height) - var(--neural-content-height-reduction));
    max-height: calc(var(--neural-content-max-height) - var(--neural-content-height-reduction));
    transform: translateY(-50%);
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    position: relative;
    top: auto;
    left: auto;
    width: 100%;
    height: auto;
    max-height: none;
    margin-top: ${({ $home }) => $home ? '480px' : '0'};
    transform: none;
  }
`;

export const Panel = styled.aside<{ $application?: boolean; $home?: boolean }>`
  flex: 1 1 0;
  min-height: 0;
  padding-right: var(--neural-content-padding-right);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-color: rgba(155, 218, 215, 0.5) transparent;
  scrollbar-width: thin;
  overflow-wrap: anywhere;

  &:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: -1px; }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    flex: 0 0 auto;
    overflow-y: visible;
    overscroll-behavior: auto;
    padding: ${({ $application, $home }) => $home
      ? '1.5rem 1rem 3rem'
      : $application ? '0 1rem 3rem' : '0 0 3rem'};
  }

  @media (min-width: 769px) and (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    padding-inline: ${({ $application, $home }) => $application || $home ? 'clamp(1rem, 2vw, 2rem)' : '0'};
  }
`;

export const BackButton = styled.button`
  display: none;
  align-items: center;
  gap: 0.6rem;
  min-height: 48px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--neural-accent);
  font: 0.75rem/1.4 ${({ theme }) => theme.fonts.mono};
  cursor: pointer;

  &:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: 4px; }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    width: 100%;
    background: var(--neural-background);
  }
`;

export const PanelContent = styled.div`
  ${panelReveal}

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) { padding-top: 1rem; }
`;

export const PanelIndex = styled.p`
  margin: 0 0 1.25rem;
  color: var(--neural-accent);
  font: ${({ theme }) => theme.fontSizes.xs}/1.4 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.12em;
  text-transform: uppercase;
`;

export const PanelHeading = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  padding-top: 0.25rem;
  background: var(--neural-background);

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    top: 48px;
  }
`;

export const PanelTitle = styled.h2`
  font-size: clamp(1.8rem, 3vw, 3.25rem);
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  letter-spacing: -0.05em;
  line-height: 1.1;
  padding-bottom: 15px;

  &:focus { outline: none; }
`;

export const neuralCardBackground = neuralColors.darkSurface;

export const NeuralSectionHeading = styled.h3`
  margin: 0 0 0.75rem;
  padding-bottom: ${({ theme }) => theme.spacing[3]};
  border-bottom: 1px solid rgba(155, 218, 215, 0.3);
  color: var(--neural-accent);
  font-size: ${({ theme }) => theme.fontSizes.base};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  line-height: 1.4;
  overflow-wrap: anywhere;
`;

export const NeuralCardHeading = styled(NeuralSectionHeading)`
  margin-bottom: ${({ theme }) => theme.spacing[2]};
  padding-bottom: ${({ theme }) => theme.spacing[2]};
`;

export const NeuralCardBadgeList = styled.ul`
  display: grid;
  flex: 0 0 auto;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: minmax(2.5rem, 1fr);
  gap: ${({ theme }) => theme.spacing[2]};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const NeuralCardBadge = styled.li<{ $matched?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  max-width: 100%;
  margin: 0;
  padding: ${({ theme }) => `${theme.spacing[1]} ${theme.spacing[2]}`};
  border: 1px solid ${({ $matched }) => $matched ? 'rgba(155, 218, 215, 0.7)' : 'rgba(155, 218, 215, 0.3)'};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ $matched }) => $matched ? 'rgba(155, 218, 215, 0.08)' : 'transparent'};
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  line-height: 1.3;
  text-align: center;
  overflow-wrap: anywhere;
`;

export const PanelIntro = styled.div<{ $wide: boolean }>`
  max-width: ${({ $wide }) => ($wide ? 'none' : '38ch')};
  color: ${({ theme }) => theme.colors.textLight};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  line-height: 1.75;
`;

export const LanguageControls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  color: ${({ theme }) => theme.colors.textLight};
  font: 0.65rem/1.4 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.08em;
`;

export const LanguageButton = styled.button`
  min-width: 2.75rem;
  min-height: 2.75rem;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.textLight};
  font: inherit;
  cursor: pointer;

  &[aria-pressed='true'] {
    color: var(--neural-accent);
    font-weight: ${({ theme }) => theme.fontWeights.bold};
  }

  &:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: 2px; }
`;

export const PanelLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 48px;
  margin-top: 1.5rem;
  color: var(--neural-accent);
  font-size: ${({ theme }) => theme.fontSizes.sm};
  text-decoration: none;

  &:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: 4px; }
`;
