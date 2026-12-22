import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { getLocalizedPersonalProjects, getLocalizedProfessionalExperiences, getLocalizedSkillCategories } from '../../../data/cv';
import { Copy, SectionNumber } from './NeuralContent.styles';
import { carouselCardSurface, HorizontalCardCarousel } from './HorizontalCardCarousel';
import { neuralCardBackground, NeuralCardBadge, NeuralCardBadgeList, NeuralCardHeading, Prototype } from './NeuralNavigation.styles';

const skills = getLocalizedSkillCategories('en');
const personalProjects = getLocalizedPersonalProjects('en');
const experience = getLocalizedProfessionalExperiences('en')[0];

const skillItems = skills.map((category, index) => (
  <div key={category.icon} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
    <NeuralCardHeading>
      <SectionNumber aria-hidden="true">{String(index + 1).padStart(2, '0')} / </SectionNumber>
      {category.title}
    </NeuralCardHeading>
    <NeuralCardBadgeList aria-label={category.title} role="list">
      {category.items.map((skill) => <NeuralCardBadge key={skill}>{skill}</NeuralCardBadge>)}
    </NeuralCardBadgeList>
  </div>
));

const personalItems = personalProjects.map((project) => (
  <article key={project.client}>
    <NeuralCardHeading as="h4">{project.client}</NeuralCardHeading>
    <Copy>{project.description}</Copy>
    <NeuralCardBadgeList aria-label={`${project.client}: technologies`} role="list">
      {project.technologies.map((technology) => <NeuralCardBadge key={technology}>{technology}</NeuralCardBadge>)}
    </NeuralCardBadgeList>
  </article>
));

const ProjectSurface = styled.article<{ $background?: string }>`
  ${carouselCardSurface}
  flex: 1;
  min-width: 0;
`;

const professionalItems = experience.projects.slice(0, 3).map((project) => (
  <ProjectSurface key={project.client} $background={neuralCardBackground}>
    <NeuralCardHeading as="h4">{project.client}</NeuralCardHeading>
    <Copy>{project.description}</Copy>
  </ProjectSurface>
));

const carousel = (canvasElement: HTMLElement, label = 'Technical skills') => {
  const region = within(canvasElement).getByRole('region', { name: label });
  const canvas = within(region);
  return {
    canvas,
    track: canvas.getByRole('list', { name: label }),
    previous: canvas.getByRole('button', { name: 'Previous item' }),
    next: canvas.getByRole('button', { name: 'Next item' }),
  };
};

const expectAtStart = (track: HTMLElement, previous: HTMLElement, next: HTMLElement) => waitFor(() => {
  expect(track.scrollLeft).toBeLessThanOrEqual(1);
  expect(previous).toBeDisabled();
  expect(next).toBeEnabled();
});

const expectAtEnd = (track: HTMLElement, previous: HTMLElement, next: HTMLElement) => waitFor(() => {
  expect(Math.abs(track.scrollWidth - track.clientWidth - track.scrollLeft)).toBeLessThanOrEqual(1);
  expect(previous).toBeEnabled();
  expect(next).toBeDisabled();
});

const meta = {
  title: 'Experimental/HorizontalCardCarousel',
  component: HorizontalCardCarousel,
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'Scrollable card list used by Skills and Projects, with parent-supplied content and optional navigation controls.' } },
  },
  decorators: [
    (Story) => (
      <Prototype $application>
        <div style={{ boxSizing: 'border-box', width: '100%', maxWidth: '52rem', marginInline: 'auto', padding: '2rem' }}>
          <Story />
        </div>
      </Prototype>
    ),
  ],
  args: {
    label: 'Technical skills',
    items: skillItems.slice(0, 4),
    draggable: false,
    uniformCards: false,
    twoCards: false,
    flippableCards: false,
  },
  argTypes: {
    label: { control: 'text', description: 'Accessible label for the carousel region, track and progress indicator.' },
    items: { control: false, description: 'Ordered React content rendered as list items.' },
    draggable: { control: 'boolean', description: 'Enables mouse dragging; touch scrolling remains available.' },
    uniformCards: { control: 'boolean', description: 'Stretches cards to the same row height.' },
    twoCards: { control: 'boolean', description: 'Uses the two-card layout and its scroll alignment.' },
    flippableCards: { control: 'boolean', description: 'Lets supplied card content own its surface instead of applying the carousel surface.' },
    cardHeight: { control: { type: 'number', min: 120, step: 10 }, description: 'Optional fixed card height in pixels.' },
    cardBackground: { control: 'color', description: 'Optional card surface color.' },
    controlsContent: { control: false, description: 'Parent-supplied controls shown alongside carousel navigation.' },
    emptyState: { control: false, description: 'Content shown when items are empty and controlsContent is present.' },
    resetKey: { control: 'text', description: 'Changing this value resets scroll to the start.' },
  },
} satisfies Meta<typeof HorizontalCardCarousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OverflowingSkills: Story = {
  args: {
    items: skillItems,
    draggable: true,
    uniformCards: true,
    cardBackground: neuralCardBackground,
    resetKey: 'all-skills',
  },
  parameters: {
    docs: { description: { story: 'Uses the skills configuration from the Neural Interface. Scroll by mouse drag, touch, or the navigation controls. Change resetKey to return to the start.' } },
  },
  play: async ({ canvasElement }) => {
    const { canvas, track, previous, next } = carousel(canvasElement);
    await waitFor(() => expect(track.scrollWidth).toBeGreaterThan(track.clientWidth));
    await expect(track.querySelectorAll(':scope > [role="listitem"]')).toHaveLength(8);
    await expectAtStart(track, previous, next);
    const progress = canvas.getByRole('progressbar', { name: 'Technical skills', hidden: true });
    const progressVisible = window.getComputedStyle(progress).display !== 'none';
    await expect(progress).toHaveAttribute('aria-valuemin', '0');
    await expect(progress).toHaveAttribute('aria-valuemax', '100');
    if (progressVisible) {
      await expect(progress).toBeVisible();
      await expect(progress).toHaveAttribute('aria-valuenow', '0');
    } else {
      await expect(progress).not.toBeVisible();
    }

    await userEvent.click(next);
    await waitFor(() => {
      const secondCard = track.children[1];
      expect(Math.abs(secondCard.getBoundingClientRect().left - track.getBoundingClientRect().left)).toBeLessThanOrEqual(2);
      expect(previous).toBeEnabled();
    });
    await expect(track.scrollLeft).toBeGreaterThan(1);
    if (progressVisible) await waitFor(() => expect(Number(progress.getAttribute('aria-valuenow'))).toBeGreaterThan(0));

    await userEvent.click(previous);
    await expectAtStart(track, previous, next);
    if (progressVisible) await waitFor(() => expect(progress).toHaveAttribute('aria-valuenow', '0'));
  },
};

export const NarrowOverflow: Story = {
  args: { draggable: true },
  render: (args) => (
    <div style={{ maxWidth: '22rem' }}>
      <HorizontalCardCarousel {...args} />
    </div>
  ),
  parameters: {
    docs: { description: { story: 'One card is visible at a time. The item navigation segments are shown when the viewport is below the wide breakpoint (1280px).' } },
  },
  play: async ({ canvasElement }) => {
    const { canvas, track, previous, next } = carousel(canvasElement);
    await waitFor(() => expect(track.scrollWidth).toBeGreaterThan(track.clientWidth));
    await expectAtStart(track, previous, next);
    const total = track.children.length;
    const first = canvas.getByRole('button', { name: `Go to item 1 of ${total}`, hidden: true });
    const last = canvas.getByRole('button', { name: `Go to item ${total} of ${total}`, hidden: true });
    await expect(first).toHaveAttribute('aria-controls', track.id);
    await expect(first).toHaveAttribute('aria-current', 'true');

    if (window.matchMedia('(min-width: 1280px)').matches) {
      await expect(first).not.toBeVisible();
      await expect(last).not.toBeVisible();
      track.scrollTo({ left: track.scrollWidth, behavior: 'instant' });
      await expectAtEnd(track, previous, next);
      await expect(last).toHaveAttribute('aria-current', 'true');
      track.scrollTo({ left: 0, behavior: 'instant' });
      await expectAtStart(track, previous, next);
    } else {
      await expect(last).toBeVisible();
      await userEvent.click(last);
      await expectAtEnd(track, previous, next);
      await expect(last).toHaveAttribute('aria-current', 'true');
      await expect(first).not.toHaveAttribute('aria-current');

      await userEvent.click(first);
      await expectAtStart(track, previous, next);
      await expect(first).toHaveAttribute('aria-current', 'true');
      await expect(last).not.toHaveAttribute('aria-current');
    }
  },
};

export const PersonalProjects: Story = {
  args: {
    label: 'Personal Projects',
    items: personalItems,
    draggable: true,
    uniformCards: true,
    cardBackground: neuralCardBackground,
  },
};

export const ProfessionalProjects: Story = {
  args: {
    label: experience.company,
    items: professionalItems,
    draggable: true,
    uniformCards: true,
    twoCards: true,
    flippableCards: true,
    cardHeight: 300,
    controlsContent: <span>{experience.location} / {experience.period}</span>,
  },
  parameters: {
    docs: { description: { story: 'Uses the professional layout and project data. flippableCards lets supplied content own its surface; flipping between descriptions and technologies belongs to the parent-provided card, not the carousel.' } },
  },
};

export const SingleCard: Story = {
  args: { items: skillItems.slice(0, 1) },
  parameters: {
    docs: { description: { story: 'With no overflow, both arrow controls are disabled and no progress indicator is shown.' } },
  },
  play: async ({ canvasElement }) => {
    const { canvas, track, previous, next } = carousel(canvasElement);
    await expect(track.querySelectorAll(':scope > [role="listitem"]')).toHaveLength(1);
    await expect(Math.abs(track.scrollWidth - track.clientWidth)).toBeLessThanOrEqual(1);
    await expect(previous).toBeDisabled();
    await expect(next).toBeDisabled();
    await expect(canvas.queryByRole('progressbar', { hidden: true })).not.toBeInTheDocument();
    const item = canvas.getByRole('button', { name: 'Go to item 1 of 1', hidden: true });
    await expect(item).toHaveAttribute('aria-current', 'true');
  },
};

export const EmptyState: Story = {
  args: {
    items: [],
    controlsContent: <input type="search" aria-label="Search skills" value="not-a-skill" readOnly />,
    emptyState: <p role="status">No matching skills found.</p>,
  },
  parameters: {
    docs: { description: { story: 'Represents a filtered skills result. The parent supplies the search controls and empty message; the carousel has no items or item navigation.' } },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('searchbox', { name: 'Search skills' })).toHaveValue('not-a-skill');
    await expect(canvas.getByRole('status')).toHaveTextContent('No matching skills found.');
    await expect(canvas.queryByRole('list')).not.toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: 'Previous item' })).not.toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: 'Next item' })).not.toBeInTheDocument();
  },
};

export const NoItemsOrControls: Story = {
  args: { items: [], emptyState: <p role="status">No matching skills found.</p> },
  parameters: {
    docs: { description: { story: 'Without items or controlsContent the carousel renders nothing, even if an emptyState is supplied.' } },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('region', { name: 'Technical skills' })).not.toBeInTheDocument();
    await expect(canvas.queryByRole('status')).not.toBeInTheDocument();
  },
};
