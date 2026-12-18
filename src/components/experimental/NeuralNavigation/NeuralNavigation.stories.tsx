import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeuralNavigation } from './NeuralNavigation';
import { NeuralContact } from './NeuralContent';
import { defaultNodes } from './nodes';

const mockContactRequest: typeof fetch = async () => new Response(
  JSON.stringify({ success: true }),
  { status: 200, headers: { 'Content-Type': 'application/json' } },
);

const storyNodes = defaultNodes.map((node) => ({
  ...node,
  route: undefined,
  content: node.id === 'contact' ? <NeuralContact request={mockContactRequest} /> : node.content,
}));

const meta = {
  title: 'Experimental/NeuralNavigation',
  component: NeuralNavigation,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof NeuralNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <NeuralNavigation nodes={storyNodes} />,
};

export const ExtendedNetwork: Story = {
  render: () => (
    <NeuralNavigation nodes={[
      ...storyNodes,
      { id: 'utils', label: 'Utils', description: 'Useful little tools.', content: 'A place for practical experiments.' },
      { id: 'games', label: 'Games', description: 'Playful experiments.', content: 'A space for interactive ideas.' },
    ]} />
  ),
};
