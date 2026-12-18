import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useReducedMotion } from 'motion/react';
import styled, { css, useTheme } from 'styled-components';
import { useTranslation } from '../../../i18n';

type Props = {
  items: ReactNode[];
  label: string;
  draggable?: boolean;
  uniformCards?: boolean;
  twoCards?: boolean;
  flippableCards?: boolean;
  cardHeight?: number;
  cardBackground?: string;
  controlsContent?: ReactNode;
  emptyState?: ReactNode;
  resetKey?: string;
};

type ScrollMetrics = {
  progress: number;
  canScrollBack: boolean;
  canScrollForward: boolean;
};

export const HorizontalCardCarousel = ({
  items, label, draggable = false, uniformCards = false, twoCards = false, flippableCards = false,
  cardHeight, cardBackground, controlsContent, emptyState, resetKey,
}: Props) => {
  const { language, t } = useTranslation();
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; scrollLeft: number } | null>(null);
  const compactQuery = useMemo(
    () => typeof window === 'undefined' ? null : window.matchMedia(`(max-width: ${theme.breakpoints.compact})`),
    [theme.breakpoints.compact],
  );
  const [isDragging, setIsDragging] = useState(false);
  const [metrics, setMetrics] = useState<ScrollMetrics>({
    progress: 0,
    canScrollBack: false,
    canScrollForward: false,
  });

  const updateMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const progress = maxScroll > 0 ? (track.scrollLeft / maxScroll) * 100 : 100;
    if (compactQuery?.matches) {
      progressRef.current?.style.setProperty('--mobile-progress', `${Math.max(0, Math.min(100, progress))}%`);
    }
    const nextMetrics = {
      progress: Math.round(progress),
      canScrollBack: track.scrollLeft > 1,
      canScrollForward: track.scrollLeft < maxScroll - 1,
    };

    setMetrics((current) => (
      current.progress === nextMetrics.progress
      && current.canScrollBack === nextMetrics.canScrollBack
      && current.canScrollForward === nextMetrics.canScrollForward
        ? current
        : nextMetrics
    ));
  }, [compactQuery]);

  useEffect(() => {
    updateMetrics();
    window.addEventListener('resize', updateMetrics);
    return () => window.removeEventListener('resize', updateMetrics);
  }, [updateMetrics]);

  useLayoutEffect(() => {
    if (resetKey === undefined || !trackRef.current) return;
    trackRef.current.scrollTo({ left: 0, behavior: 'instant' });
    updateMetrics();
  }, [resetKey, updateMetrics]);

  const scrollByCard = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.firstElementChild;
    const cardWidth = firstCard?.getBoundingClientRect().width ?? track.clientWidth;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (cardWidth + gap),
      top: 0,
      behavior: reduceMotion ? 'instant' : 'smooth',
    });
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggable || event.pointerType !== 'mouse' || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest('a, button, input, textarea, select, [contenteditable="true"]')) return;

    const track = event.currentTarget;
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, scrollLeft: track.scrollLeft };
    track.setPointerCapture(event.pointerId);
    track.style.scrollSnapType = 'none';
    setIsDragging(true);
    event.preventDefault();
  };

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.currentTarget.scrollLeft = drag.scrollLeft - (event.clientX - drag.startX);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    event.currentTarget.style.removeProperty('scroll-snap-type');
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  if (items.length === 0 && !controlsContent) return null;

  const hasOverflow = items.length > 0 && (metrics.canScrollBack || metrics.canScrollForward);

  return (
    <CarouselRegion
      role="region"
      aria-label={label}
      aria-roledescription={language === 'it' ? 'carosello' : 'carousel'}
    >
      <CarouselControls>
        {controlsContent}
        {items.length > 0 && (
          <CarouselButtons role="group" aria-label={t('common.navigation', { title: label })}>
            <CarouselButton
              type="button"
              aria-label={t('common.previous')}
              disabled={!metrics.canScrollBack}
              onClick={() => scrollByCard(-1)}
            >
              <FiChevronLeft aria-hidden="true" />
            </CarouselButton>
            <CarouselButton
              type="button"
              aria-label={t('common.next')}
              disabled={!metrics.canScrollForward}
              onClick={() => scrollByCard(1)}
            >
              <FiChevronRight aria-hidden="true" />
            </CarouselButton>
          </CarouselButtons>
        )}
      </CarouselControls>
      {items.length > 0 ? (
        <CarouselTrack
          ref={trackRef}
          $draggable={draggable}
          $uniformCards={uniformCards}
          $dragging={isDragging}
          $twoCards={twoCards}
          role="list"
          aria-label={label}
          tabIndex={0}
          onScroll={updateMetrics}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
        >
          {items.map((item, index) => (
            <CarouselCard $background={cardBackground} $twoCards={twoCards} $flippable={flippableCards} $height={cardHeight} key={index} role="listitem" data-carousel-card>
              {item}
            </CarouselCard>
          ))}
        </CarouselTrack>
      ) : emptyState}
      {hasOverflow && (
        <ScrollIndicator
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={metrics.progress}
        >
          <ScrollProgress ref={progressRef} $progress={metrics.progress} />
        </ScrollIndicator>
      )}
    </CarouselRegion>
  );
};

const CarouselRegion = styled.div`
  min-width: 0;
  container-type: inline-size;
`;

const CarouselControls = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing[2]};
  margin-bottom: ${({ theme }) => theme.spacing[3]};
`;

const CarouselButtons = styled.div`
  display: flex;
  flex: none;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const CarouselButton = styled.button`
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface};
  color: var(--neural-accent);
  cursor: pointer;
  transition: border-color 180ms ease, background-color 180ms ease, color 180ms ease;

  svg { width: 1rem; height: 1rem; }

  &:hover:not(:disabled) {
    border-color: var(--neural-accent);
    background: rgba(155, 218, 215, 0.08);
  }

  &:focus-visible {
    outline: 1px solid var(--neural-accent);
    outline-offset: 3px;
  }

  &:disabled {
    opacity: 0.35;
    cursor: default;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const CarouselTrack = styled.div<{ $draggable: boolean; $uniformCards: boolean; $dragging: boolean; $twoCards: boolean }>`
  display: flex;
  align-items: ${({ $uniformCards }) => $uniformCards ? 'stretch' : 'flex-start'};
  gap: 1rem;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 0;
  scroll-padding-inline-start: ${({ $twoCards }) => $twoCards ? '1px' : '0'};
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-color: rgba(155, 218, 215, 0.5) transparent;
  scrollbar-width: thin;

  ${({ $draggable }) => $draggable && css`
    cursor: grab;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  `}

  ${({ $dragging }) => $dragging && css`
    cursor: grabbing;
    user-select: none;
  `}

  &:focus-visible {
    outline: 1px solid var(--neural-accent);
    outline-offset: 2px;
  }
`;

export const carouselCardSurface = css<{ $background?: string }>`
  padding: ${({ theme }) => theme.spacing[4]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${({ theme, $background }) => $background ?? theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  transition: border-color 180ms ease, box-shadow 180ms ease;

  &:hover {
    border-color: rgba(155, 218, 215, 0.6);
    box-shadow: 0 0 1rem rgba(155, 218, 215, 0.08);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const CarouselCard = styled.div<{ $background?: string; $twoCards: boolean; $flippable: boolean; $height?: number }>`
  flex: 0 0 ${({ $twoCards }) => $twoCards ? 'calc(50% - 0.5rem - 1px)' : 'calc(50% - 0.5rem)'};
  min-width: 0;
  height: ${({ $height }) => $height === undefined ? 'auto' : `${$height}px`};
  scroll-snap-align: start;
  overflow-wrap: anywhere;

  ${({ $flippable }) => $flippable ? css`display: flex;` : carouselCardSurface}

  @container (min-width: 860px) {
    flex-basis: ${({ $twoCards }) => $twoCards ? 'calc(50% - 0.5rem - 1px)' : 'calc(33.333% - 0.667rem)'};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    flex-basis: ${({ $twoCards }) => $twoCards ? 'calc(50% - 0.5rem - 1px)' : 'calc(50% - 0.5rem)'};
  }

  @container (max-width: 480px) {
    flex-basis: ${({ $twoCards }) => $twoCards ? 'calc(100% - 2px)' : '100%'};
  }
`;

const ScrollIndicator = styled.div`
  height: 2px;
  margin-top: ${({ theme }) => theme.spacing[2]};
  overflow: hidden;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.border};
`;

const ScrollProgress = styled.div<{ $progress: number }>`
  width: ${({ $progress }) => `${$progress}%`};
  height: 100%;
  border-radius: inherit;
  background: var(--neural-accent);
  transition: width 120ms linear;

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    width: var(--mobile-progress, ${({ $progress }) => `${$progress}%`});
    transition: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
