import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { getPortfolioStatistics, professionalIndustryBreakdown } from '../../../data/cv';
import en from '../../../i18n/translations/en.json';
import { NeuralHome } from './NeuralHome';
import { Prototype } from './NeuralNavigation.styles';

const portfolio = getPortfolioStatistics('en');
const industryTotal = professionalIndustryBreakdown.reduce((total, { count }) => total + count, 0);

// Role queries ignore opacity; the overview and hover panels animate from zero.
const expectVisible = (getElement: () => HTMLElement | SVGElement) =>
  waitFor(() => expect(getElement()).toBeVisible());

const meta = {
  title: 'Experimental/NeuralHome',
  component: NeuralHome,
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'Home overview using portfolio statistics. Hover or focus a statistic to reveal its visualization; the initial state shows the professional footprint.' } },
  },
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/']}>
        <Prototype $application>
          <div style={{ boxSizing: 'border-box', width: '100%', maxWidth: '68rem', marginInline: 'auto', padding: '2rem' }}>
            <Story />
          </div>
        </Prototype>
      </MemoryRouter>
    ),
  ],
  argTypes: {
    onActiveSectionChange: { control: false, description: 'Receives the active section ID or null as hover and focus change.' },
    focusTargetRef: { control: false, description: 'Optional ref for the statistics group, used by the parent for focus management.' },
  },
  render: (args, { id }) => <NeuralHome {...args} key={id} />,
} satisfies Meta<typeof NeuralHome>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectVisible(() => canvas.getByRole('heading', { name: en.identity.introduction }));
    await expectVisible(() => canvas.getByRole('group', { name: en.identity.statistics }));
    await expectVisible(() => canvas.getByRole('region', { name: en.identity.professionalFootprint }));
    await expectVisible(() => canvas.getByRole('heading', { name: en.identity.industryOverview }));
  },
};

export const ProfessionalExperience: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole('link', { name: new RegExp(en.identity.experience) }));
    const visualization = await canvas.findByRole('region', { name: en.identity.experience });

    await expectVisible(() => within(visualization).getByRole('heading', { name: en.identity.engineeringMindset }));
    for (const entry of portfolio.employmentTimeline) {
      await expectVisible(() => within(visualization).getByRole('img', { name: `${entry.company}: ${entry.period}` }));
    }
  },
};

export const ProjectsAndIndustries: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole('link', { name: new RegExp(en.identity.workExperiments) }));
    const visualization = await canvas.findByRole('region', { name: en.identity.workExperiments });

    await expectVisible(() => within(visualization).getByText(en.identity.totalProjects));
    await expectVisible(() => within(visualization).getByText(en.identity.professionalProjects));
    const industries = within(visualization).getByRole('group', { name: en.identity.visualProfessionalIndustries });
    for (const { industry, count } of professionalIndustryBreakdown) {
      const percentage = (count / industryTotal).toLocaleString('en', { style: 'percent', maximumFractionDigits: 1 });
      await expect(within(industries).getByText(`${en.professionalIndustries[industry]}: ${percentage}`)).toBeInTheDocument();
      await expectVisible(() => within(visualization).getByText(en.professionalIndustries[industry], { selector: 'li > span' }));
    }
  },
};

export const SkillsVisualization: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: new RegExp(en.identity.techStack) });
    link.focus();
    await expect(link).toHaveFocus();
    const visualization = await canvas.findByRole('region', { name: en.identity.techStack });

    await expectVisible(() => within(visualization).getByText(en.identity.visualLearning));
    const skills = within(visualization).getByRole('group', { name: en.identity.skillsSnapshot });
    for (const category of portfolio.skillCategories) {
      await expect(within(skills).getByText(`${category.title}: ${category.items.length}`)).toBeInTheDocument();
      await expectVisible(() => within(visualization).getByText(category.title, { selector: 'li' }));
    }
  },
};

export const ContactCollaboration: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: new RegExp(en.identity.nextConnection) });
    await userEvent.hover(link);
    const visualization = await canvas.findByRole('region', { name: en.identity.nextConnection });

    await expectVisible(() => within(visualization).getByRole('img', { name: 'Portrait of Matteo De Rinaldis' }));
    await expectVisible(() => within(visualization).getByText(en.identity.visualOpportunities));
    await expectVisible(() => within(visualization).getByText(en.identity.visualRemoteHybrid));
    await expectVisible(() => within(visualization).getByText(en.identity.visualFrontendRoles));
  },
};
