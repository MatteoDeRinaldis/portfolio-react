import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { ThemeProvider } from 'styled-components';
import { Projects } from './Projects';
import { getLocalizedPersonalProjects, getLocalizedProfessionalExperiences, getLocalizedSkillCategories } from '../data/cv';
import { LanguageProvider, useTranslation } from '../i18n';
import { darkTheme, lightTheme } from '../styles/theme';

// The assertions cover DOM and ARIA behavior, not animation scheduling.
vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>();
  const { createElement, forwardRef } = await import('react');
  const motionProps = new Set([
    'initial', 'animate', 'exit', 'variants', 'transition', 'custom', 'layout',
    'whileHover', 'whileFocus', 'whileTap', 'onAnimationComplete',
  ]);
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
  return { ...actual, motion };
});

vi.mock('../components/react-bits/TargetCursor', () => ({ TargetCursor: () => null }));
vi.mock('../components/react-bits/GradualBlur', () => ({ default: () => null }));
vi.mock('../components/ContactStarBorder', () => ({ ContactStarBorder: () => null }));
vi.mock('../components/react-bits/Carousel', () => ({ default: () => null }));
vi.mock('../components/common/MobileProjectCard', () => ({ MobileProjectCard: () => null }));
vi.mock('../components/react-bits/ChromaGrid', () => ({
  ChromaGrid: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const originalScrollIntoView = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollIntoView');

const LanguageSwitch = () => {
  const { setLanguage } = useTranslation();
  return <button onClick={() => setLanguage('it')}>Italiano</button>;
};

const renderProjects = (mobile: boolean) => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: mobile && query.includes('orientation: portrait'),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    disconnect() {}
  });
  Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, writable: true, value: vi.fn() });

  render(
    <ThemeProvider theme={mobile ? darkTheme : lightTheme}>
      <LanguageProvider>
        <LanguageSwitch />
        <Projects />
      </LanguageProvider>
    </ThemeProvider>,
  );
};

afterEach(() => {
  if (originalScrollIntoView) Object.defineProperty(Element.prototype, 'scrollIntoView', originalScrollIntoView);
  else Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  vi.unstubAllGlobals();
});

const getPersonalAccordion = (name: string) => {
  const heading = screen.getByText(name, { selector: 'h3' });
  const section = heading.closest('article');
  expect(section).not.toBeNull();
  const accordion = within(section!).getByRole('button', { name, expanded: true });
  const matchingButtons = screen.getAllByRole('button', { expanded: true }).filter((button) => button.textContent?.includes(name));
  expect(matchingButtons).toHaveLength(1);
  expect(matchingButtons[0]).toBe(accordion);
  return accordion;
};

test.each(['en', 'it'] as const)('personal badges match the skills catalog in %s', (language) => {
  const projects = getLocalizedPersonalProjects(language);
  const skills = new Set(getLocalizedSkillCategories(language).flatMap((category) => category.items));

  expect(projects.map(({ client, technologies }) => [client, technologies])).toEqual([
    ['Kakebo', ['React Native', 'Expo', 'TypeScript']],
    ['SOS - Safe Outdoor Signal', ['React Native', 'Expo', 'TypeScript']],
    ['Bugshot', ['React Native', 'Expo', 'TypeScript']],
    ['BioHug Podcast', ['React', 'JavaScript', 'Supabase']],
  ]);
  projects.flatMap((project) => project.technologies).forEach((technology) => {
    expect(skills.has(technology)).toBe(true);
  });
});

test.each([false, true])('personal projects share one accessible accordion (mobile: %s)', (mobile) => {
  renderProjects(mobile);

  const accordion = getPersonalAccordion('Personal Projects');
  const panel = document.getElementById(accordion.getAttribute('aria-controls')!);
  expect(panel).not.toBeNull();
  for (const project of getLocalizedPersonalProjects('en')) {
    const heading = within(panel!).getByText(project.client, { selector: 'h4' });
    expect(heading).toBeInTheDocument();
    const card = heading.closest('section');
    expect(card).not.toBeNull();
    expect(within(card!).getByText(project.description, { selector: 'p' })).toBeInTheDocument();
    expect(within(card!).getByRole('list', { name: `${project.client} technologies` })).toHaveTextContent(project.technologies.join(''));
  }
  expect(within(panel!).queryByRole('button')).not.toBeInTheDocument();

  fireEvent.keyDown(accordion, { key: 'Enter' });
  expect(accordion).toHaveAttribute('aria-expanded', 'false');
  expect(panel).toHaveAttribute('aria-hidden', 'true');
  fireEvent.click(accordion);
  expect(accordion).toHaveAttribute('aria-expanded', 'true');

  fireEvent.click(screen.getByRole('button', { name: 'Italiano' }));
  const italianAccordion = getPersonalAccordion('Progetti personali');
  const italianPanel = document.getElementById(italianAccordion.getAttribute('aria-controls')!);
  expect(italianPanel).not.toBeNull();
  for (const project of getLocalizedPersonalProjects('it')) {
    expect(within(italianPanel!).getByText(project.description, { selector: 'p' })).toBeInTheDocument();
  }
});

test('the professional sidebar navigates to personal projects', () => {
  renderProjects(false);

  expect(screen.getAllByRole('complementary')).toHaveLength(1);
  const sidebar = screen.getByRole('complementary', { name: 'Professional experiences' });
  const links = within(sidebar).getAllByRole('button');
  expect(links.map((link) => link.textContent)).toEqual([
    ...getLocalizedProfessionalExperiences('en').map((experience) => experience.company),
    'Personal Projects',
  ]);

  const personalLink = within(sidebar).getByRole('button', { name: 'Personal Projects' });
  const accordion = getPersonalAccordion('Personal Projects');
  fireEvent.click(personalLink);
  expect(personalLink).toHaveAttribute('aria-current', 'location');
  expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });

  fireEvent.click(accordion);
  expect(accordion).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(personalLink);
  expect(accordion).toHaveAttribute('aria-expanded', 'true');
  expect(personalLink).toHaveAttribute('aria-current', 'location');

  fireEvent.click(screen.getByRole('button', { name: 'Italiano' }));
  const italianSidebar = screen.getByRole('complementary', { name: 'Esperienze professionali' });
  expect(within(italianSidebar).getByRole('button', { name: 'Progetti personali' })).toHaveAttribute('aria-current', 'location');
});
