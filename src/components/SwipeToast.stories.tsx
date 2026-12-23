import { useLayoutEffect, useRef, useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import styled from 'styled-components';
import { SwipeToast } from './SwipeToast';

const closeButtonCallback = fn();
const actionCallback = fn();
const actionCloseCallback = fn();
const escapeCallback = fn();
const programmaticCallback = fn();
const swipeCallback = fn();
const rescueCallback = fn();
const automaticCallback = fn();
const hoverCallback = fn();
const nonDismissibleCallback = fn();

const VisibilityButton = styled.button`
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
  border: 1px solid ${({ theme }) => theme.colors.secondary};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  cursor: pointer;

  & + & {
    margin-left: ${({ theme }) => theme.spacing[2]};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 2px;
  }
`;

const toast = (card: HTMLElement) => {
  const root = card.closest<HTMLElement>('.swipe-toast');
  if (!root) throw new Error('SwipeToast root not found');
  return root;
};

const translation = (card: HTMLElement) => {
  const match = card.style.transform.match(/^translateY\(([-\d.]+)px\)$/);
  if (match) return Number(match[1]);
  if (card.style.transform === 'none' || card.style.transform === '') return 0;
  throw new Error(`Unexpected SwipeToast transform: ${card.style.transform}`);
};

const fuseElement = (card: HTMLElement) => {
  const fuse = card.querySelector<HTMLElement>('.swipe-toast__fuse');
  if (!fuse) throw new Error('SwipeToast fuse not found');
  return fuse;
};

const pointer = (
  target: HTMLElement,
  type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel',
  { id = 1, y = 0, button = 0 } = {},
) => {
  const event = new Event(type, { bubbles: true });
  Object.defineProperties(event, {
    button: { value: button },
    clientX: { value: 20 },
    clientY: { value: y },
    isPrimary: { value: true },
    pointerId: { value: id },
    pointerType: { value: 'mouse' },
  });
  fireEvent(target, event);
};

const createControlledFuse = () => {
  const animation: {
    playState: AnimationPlayState;
    onfinish: (() => void) | null;
    pause: () => void;
    play: () => void;
    cancel: () => void;
  } = {
    playState: 'running',
    onfinish: null,
    pause: fn(() => { animation.playState = 'paused'; }),
    play: fn(() => { animation.playState = 'running'; }),
    cancel: fn(() => { animation.playState = 'idle'; }),
  };
  const animate = fn<HTMLElement['animate']>(() => animation as Animation);
  return {
    animation,
    animate,
    reset: () => {
      animation.playState = 'running';
      animation.onfinish = null;
      animate.mockClear();
    },
  };
};

const automaticFuse = createControlledFuse();
const hoverFuse = createControlledFuse();

const ControlledFuse = ({
  fixture,
  ...args
}: ComponentProps<typeof SwipeToast> & { fixture: ReturnType<typeof createControlledFuse> }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const fuse = ref.current?.querySelector<HTMLElement>('.swipe-toast__fuse');
    if (!fuse) throw new Error('SwipeToast fuse not found');
    const descriptor = Object.getOwnPropertyDescriptor(fuse, 'animate');
    fixture.reset();
    Object.defineProperty(fuse, 'animate', { configurable: true, value: fixture.animate });
    return () => {
      if (descriptor) Object.defineProperty(fuse, 'animate', descriptor);
      else Reflect.deleteProperty(fuse, 'animate');
    };
  }, [fixture]);
  return <div ref={ref}><SwipeToast {...args} /></div>;
};

const ProgrammaticToast = (args: ComponentProps<typeof SwipeToast>) => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <VisibilityButton type="button" onClick={() => setOpen(false)}>Hide toast</VisibilityButton>
      <VisibilityButton type="button" onClick={() => setOpen(true)}>Show toast</VisibilityButton>
      <SwipeToast {...args} open={open} />
    </>
  );
};

const meta = {
  title: 'Components/SwipeToast',
  component: SwipeToast,
  parameters: { layout: 'centered' },
  args: { duration: 0 },
} satisfies Meta<typeof SwipeToast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole('status');
    const root = toast(card);
    await expect(card).toHaveTextContent('File archived');
    await waitFor(() => expect(card).toBeVisible());
    await expect(card).toHaveAttribute('aria-live', 'polite');
    await expect(card).toHaveAttribute('aria-atomic', 'true');
    await expect(card).toHaveAttribute('tabindex', '0');
    await expect(root).toHaveAttribute('data-phase', 'open');
    await expect(root).toHaveAttribute('data-inline', 'false');
    await expect(root).toHaveAttribute('data-dismissible', 'true');
    await expect(root).toHaveAttribute('data-fuse', 'none');
    await expect(fuseElement(card)).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    await expect(card.querySelector('.swipe-toast__desc')).not.toBeInTheDocument();
    await expect(card.querySelector('.swipe-toast__icon')).not.toBeInTheDocument();
  },
};

export const CloseButton: Story = {
  args: { title: 'Saved', description: 'Your changes are safe.', closeButton: true, slideMs: 0, onClose: closeButtonCallback },
  play: async ({ canvasElement }) => {
    closeButtonCallback.mockClear();
    const canvas = within(canvasElement);
    const card = canvas.getByRole('status');
    const root = toast(card);
    await expect(card).toHaveTextContent('Saved');
    await waitFor(() => expect(canvas.getByText('Your changes are safe.')).toBeVisible());
    const close = canvas.getByRole('button', { name: 'Close' });
    await expect(close.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await userEvent.click(close);
    await waitFor(() => expect(root).toHaveAttribute('data-phase', 'gone'));
    await expect(root).not.toHaveAttribute('data-instant');
    await expect(card).not.toBeVisible();
    await expect(closeButtonCallback.mock.calls).toEqual([['close']]);
  },
};

export const KeyboardAction: Story = {
  args: {
    title: 'Message deleted',
    actionLabel: 'Undo',
    closeButton: true,
    slideMs: 0,
    onAction: actionCallback,
    onClose: actionCloseCallback,
  },
  play: async ({ canvasElement }) => {
    actionCallback.mockClear();
    actionCloseCallback.mockClear();
    const canvas = within(canvasElement);
    const card = canvas.getByRole('status');
    const root = toast(card);
    card.focus();
    await expect(card).toHaveFocus();
    await userEvent.tab();
    const action = canvas.getByRole('button', { name: 'Undo' });
    await expect(action).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(action).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(actionCallback).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(root).toHaveAttribute('data-phase', 'gone'));
    await expect(root).toHaveAttribute('data-instant');
    await expect(actionCloseCallback.mock.calls).toEqual([['action']]);
  },
};

export const EscapeDismissal: Story = {
  args: { title: 'Press Escape to dismiss', slideMs: 0, onClose: escapeCallback },
  play: async ({ canvasElement }) => {
    escapeCallback.mockClear();
    const card = within(canvasElement).getByRole('status');
    const root = toast(card);
    card.focus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(root).toHaveAttribute('data-phase', 'gone'));
    await expect(root).toHaveAttribute('data-instant');
    await expect(escapeCallback.mock.calls).toEqual([['escape']]);
    await userEvent.keyboard('{Escape}');
    await expect(escapeCallback).toHaveBeenCalledTimes(1);
  },
};

export const ProgrammaticVisibility: Story = {
  args: { title: 'Controlled toast', inline: true, slideMs: 0, onClose: programmaticCallback },
  render: (args) => <ProgrammaticToast {...args} />,
  play: async ({ canvasElement }) => {
    programmaticCallback.mockClear();
    const canvas = within(canvasElement);
    const card = canvas.getByRole('status');
    const root = toast(card);
    await expect(root).toHaveAttribute('data-inline', 'true');
    const hide = canvas.getByRole('button', { name: 'Hide toast' });
    const show = canvas.getByRole('button', { name: 'Show toast' });
    for (const button of [hide, show]) {
      await expect(button).toHaveStyle({ color: 'rgb(243, 243, 243)', backgroundColor: 'rgb(23, 23, 23)' });
    }
    hide.focus();
    await userEvent.tab();
    await expect(show).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(hide).toHaveFocus();
    await userEvent.click(hide);
    await waitFor(() => expect(root).toHaveAttribute('data-phase', 'gone'));
    await waitFor(() => expect(programmaticCallback.mock.calls).toEqual([['programmatic']]));
    await expect(card).not.toBeVisible();
    await userEvent.click(show);
    await waitFor(() => expect(root).toHaveAttribute('data-phase', 'open'));
    await expect(card).toBeVisible();
    await expect(programmaticCallback).toHaveBeenCalledTimes(1);
  },
};

export const SwipeDismissal: Story = {
  args: { title: 'Swipe down to dismiss', swipeDistance: 40, onClose: swipeCallback },
  play: async ({ canvasElement }) => {
    swipeCallback.mockClear();
    const card = within(canvasElement).getByRole('status');
    const root = toast(card);
    pointer(card, 'pointerdown', { y: 10 });
    pointer(card, 'pointermove', { y: 12 });
    await expect(card).not.toHaveAttribute('data-swiping');
    pointer(card, 'pointermove', { y: 60 });
    await expect(card).toHaveAttribute('data-swiping');
    pointer(card, 'pointermove', { y: 107 });
    await waitFor(() => expect(card.style.transform).toBe('translateY(47px)'));
    pointer(card, 'pointerup', { id: 2, y: 107 });
    await expect(card).toHaveAttribute('data-swiping');
    pointer(card, 'pointerup', { y: 107 });
    await expect(card).not.toHaveAttribute('data-swiping');
    await waitFor(() => expect(root).toHaveAttribute('data-phase', 'gone'));
    await expect(card).not.toBeVisible();
    await expect(swipeCallback.mock.calls).toEqual([['swipe']]);
  },
};

export const SwipeRescue: Story = {
  args: { title: 'Try a short or upward swipe', swipeDistance: 40, settleBounce: 0, onClose: rescueCallback },
  play: async ({ canvasElement }) => {
    rescueCallback.mockClear();
    const card = within(canvasElement).getByRole('status');
    const root = toast(card);
    const resistedOffset = (-20 * 24 * 0.55) / (24 + 0.55 * 20);
    pointer(card, 'pointerdown', { y: 10, button: 2 });
    pointer(card, 'pointermove', { y: 100, button: 2 });
    await expect(card).not.toHaveAttribute('data-swiping');
    pointer(card, 'pointerdown', { y: 10 });
    pointer(card, 'pointermove', { y: 100 });
    pointer(card, 'pointermove', { y: 160 });
    pointer(card, 'pointermove', { y: 150 });
    pointer(card, 'pointermove', { y: 140 });
    pointer(card, 'pointermove', { y: 130 });
    pointer(card, 'pointermove', { y: 120 });
    await waitFor(() => expect(translation(card)).toBe(20));
    pointer(card, 'pointerup', { y: 120 });
    await expect(card).not.toHaveAttribute('data-swiping');
    await waitFor(() => expect(translation(card)).toBe(0));
    await expect(root).toHaveAttribute('data-phase', 'open');
    pointer(card, 'pointerdown', { y: 100 });
    pointer(card, 'pointermove', { y: 40 });
    await expect(card).toHaveAttribute('data-swiping');
    pointer(card, 'pointermove', { y: 20 });
    await waitFor(() => expect(translation(card)).toBeCloseTo(resistedOffset, 2));
    pointer(card, 'pointercancel', { y: 20 });
    await expect(card).not.toHaveAttribute('data-swiping');
    await waitFor(() => expect(translation(card)).toBe(0));
    await expect(root).toHaveAttribute('data-phase', 'open');
    await expect(rescueCallback).not.toHaveBeenCalled();
    pointer(card, 'pointerdown', { y: 100 });
    pointer(card, 'pointermove', { y: 40 });
    pointer(card, 'pointermove', { y: 20 });
    await waitFor(() => expect(translation(card)).toBeCloseTo(resistedOffset, 2));
    card.focus();
    await userEvent.keyboard('{Escape}');
    await expect(root).toHaveAttribute('data-phase', 'open');
    await expect(rescueCallback).not.toHaveBeenCalled();
    pointer(card, 'pointerup', { y: 20 });
    await waitFor(() => expect(rescueCallback.mock.calls).toEqual([['escape']]));
  },
};

export const AutomaticDismissal: Story = {
  args: { title: 'Automatically dismissed', duration: 5000, slideMs: 0, onClose: automaticCallback },
  render: (args) => <ControlledFuse {...args} fixture={automaticFuse} />,
  play: async ({ canvasElement }) => {
    automaticCallback.mockClear();
    const card = within(canvasElement).getByRole('status');
    const root = toast(card);
    await expect(root).toHaveAttribute('data-fuse', 'bottom');
    await expect(automaticFuse.animate.mock.calls).toEqual([[
      [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
      { duration: 5000, easing: 'linear', fill: 'forwards' },
    ]]);
    const hiddenDescriptor = Object.getOwnPropertyDescriptor(document, 'hidden');
    let hidden = false;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    try {
      await userEvent.hover(card);
      await expect(automaticFuse.animation.playState).toBe('paused');
      await userEvent.unhover(card);
      await expect(automaticFuse.animation.playState).toBe('running');
      card.focus();
      await expect(automaticFuse.animation.playState).toBe('paused');
      card.blur();
      await expect(automaticFuse.animation.playState).toBe('running');
      hidden = true;
      document.dispatchEvent(new Event('visibilitychange'));
      await expect(automaticFuse.animation.playState).toBe('paused');
      hidden = false;
      document.dispatchEvent(new Event('visibilitychange'));
      await expect(automaticFuse.animation.playState).toBe('running');
      await expect(automaticCallback).not.toHaveBeenCalled();
      automaticFuse.animation.onfinish?.();
      await waitFor(() => expect(root).toHaveAttribute('data-phase', 'gone'));
      await expect(automaticCallback.mock.calls).toEqual([['timeout']]);
    } finally {
      if (hiddenDescriptor) Object.defineProperty(document, 'hidden', hiddenDescriptor);
      else Reflect.deleteProperty(document, 'hidden');
      document.dispatchEvent(new Event('visibilitychange'));
    }
  },
};

export const HoverDoesNotPause: Story = {
  args: { title: 'Hover does not pause this toast', duration: 5000, fuse: 'none', pauseOnHover: false, slideMs: 0, onClose: hoverCallback },
  render: (args) => <ControlledFuse {...args} fixture={hoverFuse} />,
  play: async ({ canvasElement }) => {
    hoverCallback.mockClear();
    const card = within(canvasElement).getByRole('status');
    await expect(toast(card)).toHaveAttribute('data-fuse', 'none');
    await userEvent.hover(card);
    await expect(hoverFuse.animation.playState).toBe('running');
    await userEvent.unhover(card);
    await expect(hoverFuse.animation.playState).toBe('running');
    hoverFuse.animation.onfinish?.();
    await waitFor(() => expect(hoverCallback.mock.calls).toEqual([['timeout']]));
  },
};

export const NonDismissibleAlert: Story = {
  args: {
    title: 'Connection lost',
    description: 'Retry when you are back online.',
    icon: <svg aria-label="Warning icon"><title>Warning icon</title></svg>,
    role: 'alert',
    dismissible: false,
    closeButton: true,
    background: '#123456',
    color: '#ffffff',
    fuseColor: '#ff0000',
    width: 280,
    radius: 8,
    className: 'custom-toast',
    slideMs: 0,
    onClose: nonDismissibleCallback,
  },
  play: async ({ canvasElement }) => {
    nonDismissibleCallback.mockClear();
    const canvas = within(canvasElement);
    const card = canvas.getByRole('alert');
    const root = toast(card);
    await expect(card).toHaveAttribute('aria-live', 'assertive');
    await expect(card).toHaveAttribute('aria-atomic', 'true');
    await expect(root).toHaveClass('custom-toast');
    await expect(root).toHaveAttribute('data-dismissible', 'false');
    await expect(root.style.getPropertyValue('--st-bg')).toBe('#123456');
    await expect(root.style.getPropertyValue('--st-ink')).toBe('#ffffff');
    await expect(root.style.getPropertyValue('--st-fuse')).toBe('#ff0000');
    await expect(root.style.getPropertyValue('--st-w')).toBe('280px');
    await expect(root.style.getPropertyValue('--st-radius')).toBe('8px');
    await expect(card.querySelector('.swipe-toast__icon')).toHaveAttribute('aria-hidden', 'true');
    await expect(card.querySelector('svg title')).toHaveTextContent('Warning icon');
    await waitFor(() => expect(canvas.getByText('Retry when you are back online.')).toBeVisible());
    card.focus();
    await userEvent.keyboard('{Escape}');
    pointer(card, 'pointerdown', { y: 0 });
    pointer(card, 'pointermove', { y: 100 });
    pointer(card, 'pointerup', { y: 100 });
    await expect(card).not.toHaveAttribute('data-swiping');
    await expect(root).toHaveAttribute('data-phase', 'open');
    await expect(nonDismissibleCallback).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(nonDismissibleCallback.mock.calls).toEqual([['close']]));
  },
};

export const TopFuse: Story = {
  args: { title: 'A top progress indicator', duration: 60000, fuse: 'top', inline: true },
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getByRole('status');
    const root = toast(card);
    await expect(root).toHaveAttribute('data-fuse', 'top');
    await expect(root).toHaveAttribute('data-inline', 'true');
    await expect(fuseElement(card)).toHaveAttribute('aria-hidden', 'true');
  },
};
