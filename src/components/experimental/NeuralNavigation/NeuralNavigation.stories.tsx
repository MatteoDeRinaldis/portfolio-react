import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeuralNavigation } from './NeuralNavigation';
import { defaultNodes } from './nodes';

const meta = {
  title: 'Experimental/NeuralNavigation',
  component: NeuralNavigation,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof NeuralNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ExtendedNetwork: Story = {
  args: {
    nodes: [
      ...defaultNodes,
      { id: 'utils', label: 'Utils', description: 'Useful little tools.', content: 'A place for practical experiments.' },
      { id: 'games', label: 'Games', description: 'Playful experiments.', content: 'A space for interactive ideas.' },
    ],
  },
};
