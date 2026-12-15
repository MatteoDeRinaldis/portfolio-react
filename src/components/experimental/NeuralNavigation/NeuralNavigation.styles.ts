import { motion } from 'motion/react';
import styled, { keyframes } from 'styled-components';

export const Prototype = styled.section`
  --neural-accent: #9bdad7;
  position: relative;
  overflow: hidden;
  min-height: 100vh;
  padding: clamp(1.25rem, 3vw, 3rem);
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.primary};
  box-sizing: border-box;

  *, *::before, *::after { box-sizing: border-box; }
`;

export const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.5rem;
  max-width: 1440px;
  margin: 0 auto;
`;

export const HeaderLabel = styled.p`
  margin: 0 0 0.75rem;
  color: var(--neural-accent);
  font: 0.65rem/1.4 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.14em;
  text-transform: uppercase;
`;

export const HeaderTitle = styled.h1`
  margin: 0;
  font-size: clamp(1.75rem, 3vw, 2.75rem);
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  letter-spacing: -0.06em;
  line-height: 1.1;

  span { color: var(--neural-accent); }
`;

export const Status = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-top: 0.25rem;
  color: ${({ theme }) => theme.colors.textLight};
  font: 0.65rem/1.4 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;

  span {
    width: 0.4rem;
    height: 0.4rem;
    border-radius: 50%;
    background: var(--neural-accent);
    box-shadow: 0 0 0.7rem var(--neural-accent);
  }

  @media (max-width: 480px) { font-size: 0; }
`;

export const Stage = styled.div<{ $nodeCount: number; $showContent: boolean }>`
  position: relative;
  isolation: isolate;
  max-width: 1440px;
  min-height: ${({ $nodeCount }) => Math.max(580, $nodeCount * 90 + 160)}px;
  margin: 1rem auto 0;
  background-image:
    radial-gradient(ellipse at 12% 50%, rgba(89, 153, 149, 0.13), transparent 49%),
    linear-gradient(rgba(155, 218, 215, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(155, 218, 215, 0.035) 1px, transparent 1px);
  background-size: auto, 40px 40px, 40px 40px;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    min-height: ${({ $nodeCount, $showContent }) => ($showContent ? 0 : Math.max(480, $nodeCount * 80 + 120))}px;
  }
`;

export const Network = styled.div<{ $showContent: boolean }>`
  position: absolute;
  inset: 0;
  overflow: hidden;
  container-type: inline-size;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    display: ${({ $showContent }) => ($showContent ? 'none' : 'block')};
  }
`;

export const PortraitFrame = styled.div`
  position: absolute;
  z-index: 2;
  top: 50%;
  left: -12%;
  width: 48%;
  aspect-ratio: 1;
  padding: 0.6rem;
  border: 1px solid rgba(155, 218, 215, 0.35);
  border-radius: 50%;
  background: #0c1112;
  transform: translateY(-50%);

  &::after {
    position: absolute;
    inset: -0.6rem;
    border: 1px dashed rgba(155, 218, 215, 0.16);
    border-radius: 50%;
    content: '';
    pointer-events: none;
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

export const Trace = styled.svg`
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;

export const Connection = styled(motion.line)<{ $active: boolean }>`
  fill: none;
  stroke: ${({ $active }) => ($active ? 'var(--neural-accent)' : 'rgba(155, 218, 215, 0.24)')};
  stroke-width: ${({ $active }) => ($active ? 1.5 : 1)};
  transition: stroke 220ms ease, stroke-width 220ms ease;

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const NodeZone = styled.div`
  position: absolute;
  z-index: 3;
  width: 23%;
  height: 48px;
  transform: translate(-5px, -50%);

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    width: 57.25%;
  }
`;

export const Node = styled.button<{ $active: boolean }>`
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
    background: ${({ $active }) => ($active ? 'var(--neural-accent)' : '#0c1112')};
    box-shadow: ${({ $active }) => ($active ? '0 0 14px rgba(155, 218, 215, 0.8)' : 'none')};
    content: '';
    transform: translateY(-50%);
    transition: background-color 220ms ease, box-shadow 220ms ease;
  }

  svg {
    flex: none;
    color: var(--neural-accent);
    opacity: ${({ $active }) => ($active ? 1 : 0.4)};
    transition: opacity 220ms ease, transform 220ms ease;
    transform: ${({ $active }) => ($active ? 'translate(2px, -2px)' : 'none')};
  }

  &:focus-visible {
    outline: 1px solid var(--neural-accent);
    outline-offset: 3px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    gap: 0.35rem;
  }

  @media (prefers-reduced-motion: reduce) {
    &, &::before, svg { transition: none; }
  }
`;

export const NodeIndex = styled.span`
  flex: none;
  color: var(--neural-accent);
  font: 0.62rem/1 ${({ theme }) => theme.fonts.mono};

  @media (max-width: 1024px) { display: none; }
`;

export const NodeLabel = styled.span<{ $active: boolean; $dimmed: boolean }>`
  display: inline-flex;
  align-items: center;
  flex: 0 1 auto;
  gap: 0.35rem;
  min-width: 0;
  color: ${({ theme, $active }) => ($active ? theme.colors.text : theme.colors.textLight)};
  font-size: clamp(0.95rem, 1.5vw, 1.25rem);
  font-weight: ${({ theme, $active }) => ($active ? theme.fontWeights.bold : theme.fontWeights.normal)};
  transform: scale(${({ $active, $dimmed }) => ($active ? 1.08 : $dimmed ? 0.9 : 0.96)});
  transform-origin: left center;
  transition: color 220ms ease, transform 220ms ease;

  span {
    display: block;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) { transition: none; }
`;

export const DiagramCaption = styled.div`
  position: absolute;
  inset: auto 0 1rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  color: ${({ theme }) => theme.colors.textLight};
  font: 0.58rem/1.4 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.1em;
`;

const reveal = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const Panel = styled.aside`
  position: absolute;
  z-index: 4;
  top: 50%;
  left: 68%;
  width: 28%;
  max-height: calc(100% - 3rem);
  overflow-y: auto;
  transform: translateY(-50%);

  &[hidden] { display: none; }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) {
    position: relative;
    top: auto;
    left: auto;
    width: 100%;
    min-height: 60vh;
    max-height: none;
    padding: 1.5rem 0 3rem;
    transform: none;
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

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) { display: inline-flex; }
`;

export const PanelContent = styled.div`
  animation: ${reveal} 260ms ease both;

  @media (max-width: ${({ theme }) => theme.breakpoints.mobile}) { padding-top: 4rem; }
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;

export const PanelIndex = styled.p`
  margin: 0 0 1.25rem;
  color: var(--neural-accent);
  font: 0.65rem/1.4 ${({ theme }) => theme.fonts.mono};
  letter-spacing: 0.12em;
  text-transform: uppercase;
`;

export const PanelTitle = styled.h2`
  max-width: 14ch;
  margin: 0 0 1.25rem;
  font-size: clamp(1.8rem, 3vw, 3.25rem);
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  letter-spacing: -0.05em;
  line-height: 1.1;

  &:focus { outline: none; }
`;

export const PanelIntro = styled.div`
  max-width: 38ch;
  color: ${({ theme }) => theme.colors.textLight};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  line-height: 1.75;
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
