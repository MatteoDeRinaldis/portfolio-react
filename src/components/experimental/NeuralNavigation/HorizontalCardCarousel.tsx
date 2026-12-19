import { useCallback, useId, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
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
  activeIndex: number;
  progress: number;
  multipleVisible: boolean;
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
  const trackId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; scrollLeft: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [metrics, setMetrics] = useState<ScrollMetrics>({
    activeIndex: 0,
    progress: 0,
    multipleVisible: false,
    canScrollBack: false,
    canScrollForward: false,
  });

  const updateMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const scrollProgress = maxScroll > 0 ? Math.max(0, Math.min(100, track.scrollLeft / maxScroll * 100)) : 100;
    progressRef.current?.style.setProperty('--carousel-progress', `${scrollProgress}%`);
    const progress = Math.round(scrollProgress);
    const trackStart = track.getBoundingClientRect().left + (twoCards ? 1 : 0);
    const cardRects = Array.from(track.children, (card) => card.getBoundingClientRect());
    const multipleVisible = cardRects.length > 1 && cardRects[1].right - cardRects[0].left <= track.clientWidth + 1;
    let activeIndex = 0;
    let nearestDistance = Infinity;
    cardRects.forEach((card, index) => {
      const distance = Math.abs(card.left - trackStart);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        activeIndex = index;
      }
    });
    const canScrollBack = track.scrollLeft > 1;
    const canScrollForward = track.scrollLeft < maxScroll - 1;

    setMetrics((current) => {
      const nextMetrics = {
        activeIndex,
        progress: multipleVisible || window.matchMedia(`(min-width: ${theme.breakpoints.wide})`).matches ? progress : current.progress,
        multipleVisible,
        canScrollBack,
        canScrollForward,
      };
      return current.activeIndex === nextMetrics.activeIndex
        && current.progress === nextMetrics.progress
        && current.multipleVisible === nextMetrics.multipleVisible
        && current.canScrollBack === nextMetrics.canScrollBack
        && current.canScrollForward === nextMetrics.canScrollForward
        ? current
        : nextMetrics;
    });
  }, [theme.breakpoints.wide, twoCards]);

  useLayoutEffect(() => {
    updateMetrics();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateMetrics);
    if (trackRef.current) observer?.observe(trackRef.current);
    window.addEventListener('resize', updateMetrics);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateMetrics);
    };
  }, [items.length, updateMetrics]);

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

  const scrollToCard = (index: number) => {
    const track = trackRef.current;
    const card = track?.children.item(index);
    if (!track || !card) return;

    track.scrollTo({
      left: track.scrollLeft + card.getBoundingClientRect().left - track.getBoundingClientRect().left - (twoCards ? 1 : 0),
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
          id={trackId}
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
            <CarouselCard $background={cardBackground} $flippable={flippableCards} $height={cardHeight} key={index} role="listitem" data-carousel-card>
              {item}
            </CarouselCard>
          ))}
        </CarouselTrack>
      ) : emptyState}
      {items.length > 0 && !metrics.multipleVisible && (
        <ScrollIndicator role="group" aria-label={t('common.navigation', { title: label })}>
          {items.map((_, index) => (
            <ScrollSegment
              key={index}
              type="button"
              $active={index === metrics.activeIndex}
              aria-label={t('common.goToItem', { index: index + 1, total: items.length })}
              aria-controls={trackId}
              aria-current={index === metrics.activeIndex ? 'true' : undefined}
              onClick={() => scrollToCard(index)}
            />
          ))}
        </ScrollIndicator>
      )}
      {hasOverflow && (
        <ContinuousScrollIndicator
          $single={!metrics.multipleVisible}
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={metrics.progress}
        >
          <ContinuousScrollProgress ref={progressRef} $progress={metrics.progress} />
        </ContinuousScrollIndicator>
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
  --carousel-card-width: ${({ $twoCards }) => $twoCards ? 'calc(50% - 0.5rem - 1px)' : 'calc(50% - 0.5rem)'};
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

  @container (min-width: 860px) {
    --carousel-card-width: ${({ $twoCards }) => $twoCards ? 'calc(50% - 0.5rem - 1px)' : 'calc(33.333% - 0.667rem)'};
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    --carousel-card-width: ${({ $twoCards }) => $twoCards ? 'calc(50% - 0.5rem - 1px)' : 'calc(50% - 0.5rem)'};
  }

  @container (max-width: 480px) {
    --carousel-card-width: ${({ $twoCards }) => $twoCards ? 'calc(100% - 2px)' : '100%'};
  }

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

const CarouselCard = styled.div<{ $background?: string; $flippable: boolean; $height?: number }>`
  flex: 0 0 var(--carousel-card-width);
  min-width: 0;
  height: ${({ $height }) => $height === undefined ? 'auto' : `${$height}px`};
  scroll-snap-align: start;
  overflow-wrap: anywhere;

  ${({ $flippable }) => $flippable ? css`display: flex;` : carouselCardSurface}
`;

const ScrollIndicator = styled.div`
  display: flex;
  gap: 0.25rem;

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    display: none;
  }
`;

const ContinuousScrollIndicator = styled.div<{ $single: boolean }>`
  height: 2px;
  margin-top: ${({ theme }) => theme.spacing[2]};
  overflow: hidden;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.border};

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    display: ${({ $single }) => $single ? 'none' : 'block'};
  }
`;

const ContinuousScrollProgress = styled.div<{ $progress: number }>`
  width: ${({ $progress }) => `${$progress}%`};
  height: 100%;
  border-radius: inherit;
  background: var(--neural-accent);
  transition: width 120ms linear;

  @media (max-width: ${({ theme }) => theme.breakpoints.compact}) {
    width: var(--carousel-progress, ${({ $progress }) => `${$progress}%`});
    transition: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const ScrollSegment = styled.button<{ $active: boolean }>`
  display: flex;
  flex: 1 1 0;
  align-items: center;
  min-width: 0;
  height: 1.5rem;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;

  &::after {
    content: '';
    width: 100%;
    height: 2px;
    border-radius: 999px;
    background: ${({ theme, $active }) => $active ? 'var(--neural-accent)' : theme.colors.textLight};
    opacity: ${({ $active }) => $active ? 1 : 0.45};
  }

  &:focus-visible { outline: 1px solid var(--neural-accent); outline-offset: -1px; }
`;
