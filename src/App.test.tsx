import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from './App';

vi.mock('motion/react', async () => {
  const { createElement, forwardRef } = await import('react');
  const motionProps = new Set(['initial', 'animate', 'exit', 'transition']);
  const components = new Map<string, ReturnType<typeof forwardRef<HTMLElement, Record<string, unknown>>>>();
  const motion = new Proxy({}, {
    get: (_, tag: string) => {
      if (typeof tag !== 'string') return undefined;
      if (!components.has(tag)) {
        components.set(tag, forwardRef<HTMLElement, Record<string, unknown>>((props, ref) => {
          const domProps = Object.fromEntries(Object.entries(props).filter(([key]) => !motionProps.has(key)));
          return createElement(tag, { ...domProps, ref });
        }));
      }
      return components.get(tag);
    },
  });

  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    motion,
    useReducedMotion: () => true,
  };
});

vi.mock('./components/experimental/NeuralNavigation/NeuralNavigation', () => ({
  NeuralNavigation: ({ controls }: { controls?: React.ReactNode }) => <div>Neural navigation{controls}</div>,
}));

vi.mock('./components/Footer/CvPdfViewer', () => ({
  default: () => (
    <div id="cv-preview" role="document" aria-label="CV preview">
      <a href="#cv-preview">CV preview link</a>
    </div>
  ),
}));

type ModalKind = 'CV' | 'Privacy';

const modalNames = {
  CV: { name: 'CV', trigger: 'CV', close: 'Close CV viewer' },
  Privacy: { name: 'Privacy Policy', trigger: 'Privacy Policy', close: 'Close Privacy Policy' },
} as const;

const getTrigger = (kind: ModalKind) => kind === 'CV'
  ? screen.getByRole('button', { name: modalNames[kind].trigger })
  : screen.getByRole('link', { name: modalNames[kind].trigger });

const openModal = async (kind: ModalKind) => {
  const trigger = getTrigger(kind);
  trigger.focus();
  expect(trigger).toHaveFocus();
  await act(async () => { fireEvent.click(trigger); });

  const dialog = screen.getByRole('dialog', { name: modalNames[kind].name });
  const close = within(dialog).getByRole('button', { name: modalNames[kind].close });
  return { dialog, close, trigger };
};

const pressTab = (element: HTMLElement, shiftKey = false) =>
  fireEvent.keyDown(element, { key: 'Tab', shiftKey });

beforeEach(() => {
  window.history.replaceState({}, '', '/');
  vi.stubGlobal('scrollTo', vi.fn());
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    headers: { get: () => null },
  }));

  // jsdom has no layout; visible modal controls need a client rect for the focus trap.
  vi.spyOn(HTMLElement.prototype, 'getClientRects').mockImplementation(function (this: HTMLElement) {
    const rect = this.getBoundingClientRect();
    return Object.assign([rect], { item: (index: number) => index === 0 ? rect : null });
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('uses dark mode without exposing a theme switch', () => {
  render(<App />);

  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  expect(document.documentElement.style.colorScheme).toBe('dark');
  expect(document.documentElement).toHaveAttribute('lang', 'en');
  expect(screen.queryByRole('button', { name: /toggle theme/i })).not.toBeInTheDocument();
});

test('opening the CV modal focuses its close button', async () => {
  render(<App />);

  const { dialog, close } = await openModal('CV');

  expect(dialog).toHaveAttribute('aria-modal', 'true');
  expect(close).toHaveFocus();
});

test('closing the CV modal restores focus to its original trigger', async () => {
  render(<App />);

  const { close, trigger } = await openModal('CV');
  fireEvent.click(close);

  expect(screen.queryByRole('dialog', { name: 'CV' })).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

test.each(['CV', 'Privacy'] as const)('Escape closes the %s modal and restores trigger focus', async (kind) => {
  render(<App />);

  const { close, trigger } = await openModal(kind);
  fireEvent.keyDown(close, { key: 'Escape' });

  expect(screen.queryByRole('dialog', { name: modalNames[kind].name })).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

test('Tab and Shift+Tab wrap between the CV download button and viewer link', async () => {
  render(<App />);

  const { dialog, close, trigger } = await openModal('CV');
  const download = within(dialog).getByRole('button', { name: 'Download CV' });
  const previewLink = await within(dialog).findByRole('link', { name: 'CV preview link' });

  expect(close).toHaveFocus();
  download.focus();
  expect(pressTab(download, true)).toBe(false);
  expect(previewLink).toHaveFocus();
  expect(pressTab(previewLink)).toBe(false);
  expect(download).toHaveFocus();

  close.focus();
  trigger.focus();
  expect(close).toHaveFocus();
});

test('Tab and Shift+Tab wrap between the Privacy close button and final policy link', async () => {
  render(<App />);

  const { dialog, close, trigger } = await openModal('Privacy');
  const links = within(dialog).getAllByRole('link');
  const lastLink = links[links.length - 1];

  expect(close).toHaveFocus();
  expect(pressTab(close, true)).toBe(false);
  expect(lastLink).toHaveFocus();
  expect(pressTab(lastLink)).toBe(false);
  expect(close).toHaveFocus();

  trigger.focus();
  expect(close).toHaveFocus();
});

test('opening and closing Privacy focuses its close button and then the original trigger', async () => {
  render(<App />);

  const { dialog, close, trigger } = await openModal('Privacy');

  expect(dialog).toHaveAttribute('aria-modal', 'true');
  expect(close).toHaveFocus();
  expect(window.location.pathname).toBe('/privacy-policy');

  fireEvent.click(close);

  expect(screen.queryByRole('dialog', { name: 'Privacy Policy' })).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
  expect(window.location.pathname).toBe('/');
});

test.each(['CV', 'Privacy'] as const)('the %s modal makes background content inert and restores it on close', async (kind) => {
  render(<App />);

  const main = screen.getByRole('main');
  const footer = screen.getByRole('contentinfo');
  const background = main.parentElement;
  expect(background).toContainElement(footer);
  expect(background).not.toHaveAttribute('inert');

  const { dialog, close } = await openModal(kind);

  expect(background).toHaveAttribute('inert');
  expect(main.closest('[inert]')).toBe(background);
  expect(footer.closest('[inert]')).toBe(background);
  expect(dialog.closest('[inert]')).toBeNull();

  fireEvent.click(close);

  expect(background).not.toHaveAttribute('inert');
  expect(main.closest('[inert]')).toBeNull();
  expect(footer.closest('[inert]')).toBeNull();
});
