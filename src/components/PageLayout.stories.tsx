import type { Meta, StoryObj } from '@storybook/react-vite';
import { PageTitle } from './PageLayout';

const meta = {
  title: 'Layout/PageTitle',
  component: PageTitle,
  args: { children: 'Page title.' },
} satisfies Meta<typeof PageTitle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
