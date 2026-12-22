import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import { expect, userEvent, within } from 'storybook/test';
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

const StoryFrame = styled.div`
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

export const Default: Story = {};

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
  render: (args) => <RailPreview><LogoLoop {...args} /></RailPreview>,
  parameters: {
    docs: { description: { story: 'Uses the Neural Interface rail configuration and existing TechnologyTrack styling. The story gives the rail a visible height so it can be previewed below the application’s wide breakpoint.' } },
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
