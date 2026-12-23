import { useInsertionEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { engineerTechnologies, frontendTechnologies } from '../../data/technologyLogos';
import en from '../../i18n/translations/en.json';
import { aboutIcons } from '../experimental/NeuralNavigation/aboutIcons';
import { TechnologyTrack } from '../experimental/NeuralNavigation/NeuralNavigation.styles';
import LogoLoop, { type LogoItem } from './LogoLoop';

const technologies = [...frontendTechnologies, ...engineerTechnologies];
const technologyItems: LogoItem[] = technologies.map(({ name, Icon }) => ({
  node: <Icon aria-hidden="true" />,
  title: name,
}));

const aboutLabels: Record<string, string> = en.aboutVisuals;
const decorativeItems: LogoItem[] = aboutIcons.map(({ key, Icon }) => ({
  node: <Icon aria-hidden="true" />,
  title: aboutLabels[key],
  focusable: true,
  tabIndex: -1,
}));

const linkTechnologies = frontendTechnologies.filter(({ name }) => ['React', 'TypeScript', 'Storybook'].includes(name));
const anchorId = (name: string) => `logo-${name.toLowerCase()}`;
const linkItems: LogoItem[] = linkTechnologies.map(({ name, Icon }) => ({
  node: <Icon aria-hidden="true" />,
  title: name,
  href: `#${anchorId(name)}`,
  ...(name === 'React' && { tabIndex: 0 }),
}));

const StoryFrame = styled.main`
  box-sizing: border-box;
  width: 100%;
  max-width: 48rem;
  margin-inline: auto;
  padding: 2rem;
  color: ${({ theme }) => theme.colors.primary};
`;

const RailPreview = styled(TechnologyTrack)`
  && {
    display: block;
    height: 18rem;
  }
`;

const waitForIntro = async (canvasElement: HTMLElement) => {
  const list = within(canvasElement).getByRole('list');
  const items = within(list).getAllByRole('listitem');
  await waitFor(() => {
    for (const item of items) expect(getComputedStyle(item).opacity).toBe('1');
  }, { timeout: 2500 });
};

const expectVerticalFade = (region: HTMLElement, span: number) => {
  const mask = region.style.maskImage;
  expect(mask).toMatch(/^linear-gradient\(/i);
  expect(mask).toMatch(/^linear-gradient\(\s*(?:(?:to\s+bottom|180(?:\.0+)?deg|0\.50*turn|200(?:\.0+)?grad)\s*,|(?:rgba?\(|hsla?\(|color\(|transparent|#[\da-f]+))/i);
  const stops = [...mask.matchAll(/((?:rgba?|hsla?|color)\([^)]+\)|transparent)\s+([\d.]+)%/gi)].map(([, color, position]) => {
    const parts = color === 'transparent' ? [] : color.slice(color.indexOf('(') + 1, -1).split(/[,\s/]+/).filter(Boolean);
    const alpha = color.includes('/') ? Number(parts[parts.length - 1]) : color.startsWith('color(') ? 1 : parts.length === 4 ? Number(parts[3]) : parts.length ? 1 : 0;
    return { position: Number(position), alpha };
  });
  expect(stops.length).toBeGreaterThan(10);
  for (const [position, alpha] of [[0, 0], [span / 2, 0.5], [span, 1], [100 - span, 1], [100 - span / 2, 0.5], [100, 0]]) {
    expect(stops.some(stop => Math.abs(stop.position - position) < 0.01 && Math.abs(stop.alpha - alpha) < 0.001)).toBe(true);
  }
};

const rect = (x: number, y: number, width: number, height: number): DOMRect => ({
  x, y, width, height, top: y, left: x, right: x + width, bottom: y + height,
  toJSON: () => ({ x, y, width, height }),
});

const restoreProperty = (target: object, key: string, descriptor?: PropertyDescriptor) => {
  if (descriptor) Object.defineProperty(target, key, descriptor);
  else Reflect.deleteProperty(target, key);
};

const GeometryFrame = (args: ComponentProps<typeof LogoLoop>) => {
  const ref = useRef<HTMLDivElement>(null);
  const [revision, setRevision] = useState(0);
  const logos = useMemo(() => [...args.logos], [args.logos, revision]);
  const vertical = args.direction === 'up' || args.direction === 'down';

  useInsertionEffect(() => {
    const original = window.IntersectionObserver;
    if (!original) return;
    const descriptor = Object.getOwnPropertyDescriptor(window, 'IntersectionObserver');
    window.IntersectionObserver = class implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = '0px';
      readonly thresholds = [0.1];
      constructor(private callback: IntersectionObserverCallback) {}
      observe(target: Element) {
        const entry = { target, isIntersecting: true, isVisible: true, intersectionRatio: 1, boundingClientRect: rect(0, 0, 1, 1), intersectionRect: rect(0, 0, 1, 1), rootBounds: null, time: performance.now() };
        this.callback([entry], this);
      }
      unobserve() {}
      disconnect() {}
      takeRecords() { return []; }
    };
    return () => { restoreProperty(window, 'IntersectionObserver', descriptor); };
  }, []);

  useLayoutEffect(() => {
    const frame = ref.current;
    const root = frame?.querySelector<HTMLElement>('.logoloop');
    if (!frame || !root || root.offsetWidth) return;

    const size = vertical ? 48 : 72;
    const gap = Number.parseFloat(root.style.getPropertyValue('--logoloop-gap')) || 0;
    const period = (size + gap) * args.logos.length;
    const width = vertical ? 96 : 640;
    const height = vertical ? 288 : 80;
    const offsets = { offsetWidth: width, offsetHeight: height, clientWidth: width, clientHeight: height };
    const descriptors = Object.keys(offsets).map(key => [key, Object.getOwnPropertyDescriptor(root, key)] as const);
    for (const [key, value] of Object.entries(offsets)) {
      Object.defineProperty(root, key, { configurable: true, get: () => value });
    }
    const original = HTMLElement.prototype.getBoundingClientRect;
    const rectDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'getBoundingClientRect');
    const measured = function (this: HTMLElement) {
      if (this.closest('[data-logo-measurement]') === frame) {
        if (this === root) return rect(0, 0, width, height);
        if (this.classList.contains('logoloop__track')) return rect(0, 0, width, height);
        if (this.classList.contains('logoloop__list')) {
          const copy = Array.from(this.parentElement?.children ?? []).indexOf(this);
          return vertical ? rect(0, copy * period, width, period) : rect(copy * period, 0, period, height);
        }
        if (this.classList.contains('logoloop__item')) {
          const list = this.parentElement;
          const index = Array.from(list?.children ?? []).indexOf(this);
          const copy = list ? Array.from(list.parentElement?.children ?? []).indexOf(list) : 0;
          const start = copy * period + index * (size + gap);
          return vertical ? rect(0, start, width, size) : rect(start, 0, size, height);
        }
      }
      return original.call(this);
    };
    HTMLElement.prototype.getBoundingClientRect = measured;
    setRevision(value => value + 1);
    return () => {
      if (HTMLElement.prototype.getBoundingClientRect === measured) restoreProperty(HTMLElement.prototype, 'getBoundingClientRect', rectDescriptor);
      for (const [key, descriptor] of descriptors) restoreProperty(root, key, descriptor);
    };
  }, [args.logos, vertical]);

  return (
    <div ref={ref} data-logo-measurement="" style={vertical ? { height: '18rem' } : undefined}>
      <LogoLoop {...args} logos={logos} />
    </div>
  );
};

const trackFor = (canvasElement: HTMLElement) => {
  const track = canvasElement.querySelector<HTMLElement>('.logoloop__track');
  if (!track) throw new Error('LogoLoop track not found');
  return track;
};

const position = (track: HTMLElement, vertical = false) => {
  const match = track.style.transform.match(/^translate3d\(([-\d.]+)px,\s*([-\d.]+)px,\s*0px\)$/);
  if (!match) throw new Error(`LogoLoop track transform not ready: ${track.style.transform}`);
  return Number(match[vertical ? 2 : 1]);
};

const loopPeriod = (track: HTMLElement, vertical = false) => {
  const lists = track.querySelectorAll<HTMLElement>('.logoloop__list');
  const root = track.parentElement;
  if (lists.length < 2 || !root) throw new Error('LogoLoop copies not available for movement measurement');
  const first = lists[0].getBoundingClientRect();
  const second = lists[1].getBoundingClientRect();
  const scale = root.offsetWidth ? root.getBoundingClientRect().width / root.offsetWidth || 1 : 1;
  const period = ((vertical ? second.top - first.top : second.left - first.left) / scale);
  if (period <= 6) throw new Error(`LogoLoop period is too small: ${period}`);
  return period;
};

const waitForTrack = (track: HTMLElement) => waitFor(() => expect(track.style.transform).toMatch(/^translate3d\(/));

const waitForTravel = async (track: HTMLElement, sign: number, vertical = false) => {
  await waitForTrack(track);
  let previous = position(track, vertical);
  let period = loopPeriod(track, vertical);
  let distance = 0;
  let samples = 0;
  await waitFor(async () => {
    const current = await new Promise<number>(resolve => requestAnimationFrame(() => resolve(position(track, vertical))));
    const nextPeriod = loopPeriod(track, vertical);
    if (Math.abs(nextPeriod - period) > 0.01) {
      distance = 0;
      samples = 0;
    } else {
      const raw = current - previous;
      // The track wraps once per copy; retain the direction of the shortest delta.
      const delta = raw - Math.round(raw / period) * period;
      const directional = delta * sign;
      if (directional < 0) {
        distance = 0;
        samples = 0;
      } else if (directional > 0) {
        distance += directional;
        samples++;
      }
    }
    previous = current;
    period = nextPeriod;
    expect(samples).toBeGreaterThanOrEqual(2);
    expect(distance).toBeGreaterThan(3);
  }, { timeout: 2500 });
};

const waitForStill = async (track: HTMLElement, vertical = false) => {
  await waitForTrack(track);
  let previous: number | undefined;
  let samples = 0;
  await waitFor(() => {
    const current = position(track, vertical);
    samples = current === previous ? samples + 1 : 0;
    previous = current;
    expect(samples).toBeGreaterThanOrEqual(3);
  }, { timeout: 2500 });
};

const mediaQuery = (media: string, matches = false) => Object.assign(new EventTarget(), {
  media,
  matches,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
}) satisfies MediaQueryList;

const reducedMotion = mediaQuery('(prefers-reduced-motion: reduce)', true);

const ReducedMotionFrame = (args: ComponentProps<typeof LogoLoop>) => {
  useInsertionEffect(() => {
    const original = window.matchMedia;
    const descriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');
    reducedMotion.matches = true;
    window.matchMedia = media => media === reducedMotion.media ? reducedMotion : original?.call(window, media) ?? mediaQuery(media);
    return () => { restoreProperty(window, 'matchMedia', descriptor); };
  }, []);
  return <GeometryFrame {...args} />;
};

const imageSource = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="#9bdad7"/></svg>')}`;
const imageItems: LogoItem[] = [
  { src: imageSource, srcSet: `${imageSource} 1x, ${imageSource} 2x`, sizes: '48px', width: 48, height: 48, alt: 'Image logo', title: 'Image title' },
  { src: imageSource, title: 'Fallback logo', focusable: true },
];

const customItems: LogoItem[] = [
  { node: <span aria-hidden="true">A</span>, title: 'Alpha', ariaLabel: 'Accessible alpha', focusable: true, hoverColor: '#9bdad7' },
  { node: <span aria-hidden="true">B</span>, title: 'Beta', ariaLabel: 'Custom Beta', href: '#custom-beta' },
];

const meta = {
  title: 'React Bits/LogoLoop',
  component: LogoLoop,
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'Reusable looping logo rail with supported layouts, labels and focus behavior; the Neural Interface uses it for section visuals and technology links.' } },
  },
  decorators: [(Story) => <StoryFrame><Story /></StoryFrame>],
  args: {
    logos: technologyItems.slice(0, 6),
    ariaLabel: 'Portfolio technologies',
    labels: 'inline',
  },
  argTypes: {
    logos: { control: false, description: 'Items with a node or image source, optional title/link, and focusability overrides.' },
    ariaLabel: { control: 'text', description: 'Accessible name for the loop region.' },
    speed: { control: 'number', description: 'Animation speed in pixels per second.' },
    direction: { control: 'inline-radio', options: ['left', 'right', 'up', 'down'], description: 'Horizontal or vertical travel direction.' },
    width: { control: 'text', description: 'CSS width; accepts a number of pixels or a CSS length.' },
    logoHeight: { control: 'number', description: 'Logo height in pixels.' },
    gap: { control: 'number', description: 'Gap between items in pixels.' },
    hoverSpeed: { control: 'number', description: 'Optional hover speed; takes precedence over pauseOnHover.' },
    pauseOnHover: { control: 'boolean', description: 'Pauses on hover unless hoverSpeed is provided or this is false.' },
    fadeOut: { control: 'boolean', description: 'Applies the edge fade mask.' },
    fadeOutWidth: { control: { type: 'number', min: 0, max: 0.5, step: 0.01 }, description: 'Fade span as a fraction of the loop length.' },
    scaleOnHover: { control: 'boolean', description: 'Scales items on hover.' },
    layout: { control: 'inline-radio', options: ['line', 'wave', 'arc', 'orbit'], description: 'Geometry used to position the loop.' },
    bend: { control: { type: 'number', min: -1, max: 1, step: 0.1 }, description: 'Signed bend used by wave, arc and orbit layouts.' },
    focus: { control: { type: 'number', min: 0, max: 1, step: 0.1 }, description: 'Center-focus magnification.' },
    magnify: { control: { type: 'number', min: 0, max: 1, step: 0.1 }, description: 'Pointer magnification strength.' },
    tiltX: { control: { type: 'number', min: -60, max: 60, step: 5 }, description: 'Tilt around the X axis in degrees.' },
    tiltY: { control: { type: 'number', min: -60, max: 60, step: 5 }, description: 'Tilt around the Y axis in degrees.' },
    step: { control: 'boolean', description: 'Moves between items in steps rather than continuously.' },
    muted: { control: { type: 'number', min: 0, max: 1, step: 0.1 }, description: 'Grayscale and dimming strength; hovered or focused items are restored.' },
    labels: { control: 'inline-radio', options: ['none', 'inline', 'below', 'hover'], description: 'How item titles are displayed.' },
    draggable: { control: 'boolean', description: 'Enables pointer dragging.' },
    scrollBoost: { control: 'number', description: 'Multiplier for page-scroll velocity when greater than zero.' },
    intro: { control: 'boolean', description: 'Enables the initial entrance animation when motion is allowed.' },
    renderItem: { control: false, description: 'Optional custom renderer for an item and its key.' },
    style: { control: false, description: 'Additional root styles; story fixtures use the existing theme.' },
    className: { control: false, description: 'Optional root CSS class, such as the Neural Interface rail detail class.' },
  },
} satisfies Meta<typeof LogoLoop>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { fadeOut: false },
  play: async ({ canvasElement }) => {
    await waitForIntro(canvasElement);
    const region = within(canvasElement).getByRole('region', { name: 'Portfolio technologies' });
    await expect(region.style.maskImage).toBe('');
    await expect(region).toHaveClass('logoloop--horizontal');
  },
};

export const DecorativeItems: Story = {
  args: {
    logos: decorativeItems,
    ariaLabel: en.aboutVisuals.label,
    labels: 'hover',
  },
  parameters: {
    docs: { description: { story: 'The About rail items are programmatically focusable but use tabIndex -1 to stay out of Tab navigation. Their accessible names are exposed only in the primary copy.' } },
  },
  play: async ({ canvasElement }) => {
    const items = within(canvasElement).getAllByRole('img');
    await expect(items).toHaveLength(decorativeItems.length);
    for (const [index, item] of items.entries()) {
      await expect(item).toHaveAccessibleName(aboutLabels[aboutIcons[index].key]);
      await expect(item).toHaveAttribute('tabindex', '-1');
    }
    items[0].focus();
    await expect(items[0]).toHaveFocus();
    await userEvent.tab();
    for (const item of items) await expect(item).not.toHaveFocus();
  },
};

export const InteractiveLinks: Story = {
  args: {
    logos: linkItems,
    ariaLabel: 'Technology links',
    fadeOut: false,
  },
  render: (args) => (
    <>
      <LogoLoop {...args} />
      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
        {linkTechnologies.map(({ name }) => <span key={name} id={anchorId(name)}>{name}</span>)}
      </div>
    </>
  ),
  parameters: {
    docs: { description: { story: 'These links point to local fixture targets and do not fetch external pages. Only primary-copy links are in the Tab order; React explicitly uses tabIndex 0.' } },
  },
  play: async ({ canvasElement }) => {
    await waitForIntro(canvasElement);
    const links = within(canvasElement).getAllByRole('link');
    await expect(links).toHaveLength(linkItems.length);
    for (const [index, link] of links.entries()) {
      const name = linkTechnologies[index].name;
      await expect(link).toHaveAccessibleName(name);
      await expect(link).toHaveAttribute('href', `#${anchorId(name)}`);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noreferrer noopener');
      await expect(link.tabIndex).toBe(0);
    }
    const copies = canvasElement.querySelectorAll('.logoloop__list[aria-hidden="true"] a');
    await expect(copies.length).toBeGreaterThan(0);
    for (const copy of copies) await expect(copy).toHaveAttribute('tabindex', '-1');

    links[0].focus();
    await expect(links[0]).toHaveFocus();
    await userEvent.tab();
    await expect(links[1]).toHaveFocus();
    await userEvent.tab();
    await expect(links[2]).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(links[1]).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(links[0]).toHaveFocus();
  },
};

export const CompactLayout: Story = {
  args: {
    logos: decorativeItems,
    ariaLabel: en.aboutVisuals.label,
    direction: 'up',
    layout: 'line',
    labels: 'hover',
    muted: 0.5,
    logoHeight: 32,
    width: '3rem',
    gap: 28,
    speed: 50,
    fadeOut: true,
    className: 'logoloop--details',
  },
  render: (args) => <RailPreview><GeometryFrame {...args} /></RailPreview>,
  parameters: {
    docs: { description: { story: 'Uses the Neural Interface rail configuration and existing TechnologyTrack styling. The story gives the rail a visible height so it can be previewed below the application’s wide breakpoint.' } },
  },
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: en.aboutVisuals.label });
    await expect(region).toHaveClass('logoloop--vertical');
    expectVerticalFade(region, 12);
    await waitForTravel(trackFor(canvasElement), -1, true);
  },
};

export const MultipleItems: Story = {
  args: {
    logos: technologyItems,
    ariaLabel: 'All portfolio technologies',
    gap: 32,
  },
  parameters: {
    docs: { description: { story: 'All 20 portfolio technologies demonstrate the repeated, horizontally overflowing loop with the existing drag and hover behavior.' } },
  },
};

export const VerticalScrollingAndFade: Story = {
  args: {
    logos: decorativeItems.slice(0, 3),
    ariaLabel: 'Downward decorative logos',
    direction: 'down',
    speed: 160,
    fadeOutWidth: 0.75,
    labels: 'hover',
    intro: false,
    width: '6rem',
  },
  render: (args) => <GeometryFrame {...args} />,
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: 'Downward decorative logos' });
    await expect(region).toHaveClass('logoloop--vertical');
    expectVerticalFade(region, 50);
    await expect(region).toHaveAttribute('data-labels', 'hover');
    const list = within(canvasElement).getByRole('list');
    const tips = list.querySelectorAll('.logoloop__tip');
    await expect(tips).toHaveLength(3);
    for (const tip of tips) await expect(tip).toHaveAttribute('aria-hidden', 'true');
    await expect(within(canvasElement).getAllByRole('img')).toHaveLength(3);
    await waitForTravel(trackFor(canvasElement), 1, true);
  },
};

export const AlternativeDirectionAndSpeed: Story = {
  args: { direction: 'right', speed: 240, intro: false, fadeOut: false },
  render: (args) => <GeometryFrame {...args} />,
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: 'Portfolio technologies' });
    await expect(region).toHaveClass('logoloop--horizontal');
    await waitForTravel(trackFor(canvasElement), 1);
  },
};

export const NegativeSpeed: Story = {
  args: { direction: 'left', speed: -160, intro: false, fadeOut: false },
  render: (args) => <GeometryFrame {...args} />,
  play: async ({ canvasElement }) => {
    await waitForTravel(trackFor(canvasElement), 1);
  },
};

export const HoverPauseAndResume: Story = {
  args: { speed: 160, pauseOnHover: true, intro: false, fadeOut: false },
  render: (args) => <GeometryFrame {...args} />,
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: 'Portfolio technologies' });
    const track = trackFor(canvasElement);
    await waitForTravel(track, -1);
    await userEvent.hover(region);
    await waitForStill(track);
    await userEvent.unhover(region);
    await waitForTravel(track, -1);
  },
};

export const HoverSpeedOverridesPause: Story = {
  args: { speed: 0, hoverSpeed: 120, pauseOnHover: true, intro: false, fadeOut: false },
  render: (args) => <GeometryFrame {...args} />,
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: 'Portfolio technologies' });
    const track = trackFor(canvasElement);
    await waitForStill(track);
    await userEvent.hover(region);
    await waitForTravel(track, -1);
    await userEvent.unhover(region);
    await waitForStill(track);
  },
};

export const HoverDoesNotPause: Story = {
  args: { speed: 160, pauseOnHover: false, intro: false, fadeOut: false },
  render: (args) => <GeometryFrame {...args} />,
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: 'Portfolio technologies' });
    const track = trackFor(canvasElement);
    await userEvent.hover(region);
    await waitForTravel(track, -1);
  },
};

export const CustomItemRendering: Story = {
  args: {
    logos: customItems,
    labels: 'none',
    fadeOut: false,
    renderItem: (item, key) => <span data-render-key={key} data-render-title={item.title}>Custom {item.title}</span>,
  },
  play: async ({ canvasElement }) => {
    await waitForIntro(canvasElement);
    const canvas = within(canvasElement);
    const list = canvas.getByRole('list');
    const items = within(list).getAllByRole('listitem');
    await expect(items).toHaveLength(2);
    await expect(within(list).getByRole('img', { name: 'Accessible alpha' })).toBeInTheDocument();
    const link = within(list).getByRole('link', { name: 'Custom Beta' });
    await expect(link).toHaveAttribute('href', '#custom-beta');
    await expect(link).toHaveTextContent(/^Custom Beta$/);
    await expect(canvas.getByRole('region', { name: 'Portfolio technologies' }).style.maskImage).toBe('');
    for (const [index, item] of items.entries()) {
      const rendered = item.querySelector<HTMLElement>('[data-render-key]');
      await expect(rendered).toHaveAttribute('data-render-title', customItems[index].title ?? '');
      await expect(rendered).toHaveTextContent(`Custom ${customItems[index].title}`);
      await expect(rendered?.getAttribute('data-render-key')).toMatch(new RegExp(`^\\d+-${index}$`));
      await expect(item.querySelector('.logoloop__label')).not.toBeInTheDocument();
    }
    await expect(items[0]).toHaveAttribute('data-color');
    await expect(items[0].style.getPropertyValue('--logoloop-item-color')).toBe('#9bdad7');
    const copies = canvasElement.querySelectorAll('.logoloop__list[aria-hidden="true"] [data-render-key]');
    await expect(copies.length).toBeGreaterThan(0);
    for (const copy of copies) await expect(copy).toHaveTextContent(/^Custom (Alpha|Beta)$/);
  },
};

export const ImageLogos: Story = {
  args: { logos: imageItems, fadeOut: false },
  play: async ({ canvasElement }) => {
    await waitForIntro(canvasElement);
    const canvas = within(canvasElement);
    const list = canvas.getByRole('list');
    const images = list.querySelectorAll('img');
    await expect(canvas.getByRole('region', { name: 'Portfolio technologies' }).style.maskImage).toBe('');
    await expect(images).toHaveLength(2);
    await expect(images[0]).toHaveAttribute('src', imageSource);
    await expect(images[0]).toHaveAttribute('srcset', `${imageSource} 1x, ${imageSource} 2x`);
    await expect(images[0]).toHaveAttribute('sizes', '48px');
    await expect(images[0]).toHaveAttribute('width', '48');
    await expect(images[0]).toHaveAttribute('height', '48');
    await expect(images[0]).toHaveAttribute('alt', 'Image logo');
    await expect(images[0]).toHaveAttribute('title', 'Image title');
    await expect(images[0]).toHaveAttribute('loading', 'lazy');
    await expect(images[0]).toHaveAttribute('decoding', 'async');
    await expect(images[0].parentElement?.querySelector('.logoloop__label')).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas.getByRole('img', { name: 'Image logo' })).toBeInTheDocument();
    await expect(images[1]).toHaveAttribute('alt', '');
    await expect(images[1]).toHaveAttribute('title', 'Fallback logo');
    await expect(canvas.getByRole('img', { name: 'Fallback logo' })).toHaveAttribute('tabindex', '0');
    await expect(images[1].parentElement?.querySelector('.logoloop__label')).not.toHaveAttribute('aria-hidden', 'true');
  },
};

export const UnnamedLink: Story = {
  args: { logos: [{ node: <span aria-hidden="true">?</span>, href: '#unnamed' }] },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'logo link' });
    await expect(link).toHaveAttribute('href', '#unnamed');
    await expect(link.tabIndex).toBe(0);
    await expect(link.querySelector('.logoloop__node')).toHaveAttribute('aria-hidden', 'true');
    const copies = canvasElement.querySelectorAll('.logoloop__list[aria-hidden="true"] a');
    await expect(copies.length).toBeGreaterThan(0);
    for (const copy of copies) await expect(copy).toHaveAttribute('tabindex', '-1');
  },
};

export const ReducedMotion: Story = {
  args: { speed: 160, intro: true, fadeOut: false },
  render: (args) => <ReducedMotionFrame {...args} />,
  play: async ({ canvasElement }) => {
    const region = within(canvasElement).getByRole('region', { name: 'Portfolio technologies' });
    const track = trackFor(canvasElement);
    await waitFor(() => expect(region).not.toHaveAttribute('data-intro'));
    await waitForStill(track);
    reducedMotion.matches = false;
    reducedMotion.dispatchEvent(new Event('change'));
    await waitForTravel(track, -1);
    reducedMotion.matches = true;
    reducedMotion.dispatchEvent(new Event('change'));
    await waitForStill(track);
    await expect(region).not.toHaveAttribute('data-intro');
  },
};

export const EmptyLoopAndZeroFade: Story = {
  args: { logos: [], ariaLabel: 'Empty logos', speed: 0, fadeOut: true, fadeOutWidth: 0, labels: 'none', draggable: false, intro: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole('region', { name: 'Empty logos' });
    const list = canvas.getByRole('list');
    await expect(region.style.maskImage).toBe('');
    await expect(region.style.getPropertyValue('-webkit-mask-image')).toBe('');
    await expect(region).not.toHaveAttribute('data-draggable');
    await expect(region).not.toHaveAttribute('data-intro');
    await expect(region).not.toHaveAttribute('data-labels');
    await expect(within(list).queryByRole('listitem')).not.toBeInTheDocument();
    await expect(canvasElement.querySelectorAll('.logoloop__item')).toHaveLength(0);
  },
};
