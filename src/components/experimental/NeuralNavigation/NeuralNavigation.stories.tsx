import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { NeuralNavigation } from './NeuralNavigation';
import { defaultNodes, NeuralContact } from './nodes';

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
  decorators: [(Story) => <MemoryRouter initialEntries={['/']}><main><Story /></main></MemoryRouter>],
  argTypes: {
    nodes: { control: false, description: 'Ordered navigation nodes; each supplies an ID, label, description and content, and may provide a route.' },
    selectedId: { control: false, description: 'Controlled selection ID. Omit it for local selection; null clears the selection.' },
    onReturnToNetwork: { control: false, description: 'Optional callback for returning from a selected node to the network.' },
    controls: { control: false, description: 'Optional header controls supplied by the parent.' },
    application: { control: 'boolean', description: 'Enables application-mode header and route-link behavior.' },
    showHome: { control: 'boolean', description: 'Shows the Home content when no node is selected.' },
  },
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'The active portfolio network and selected-panel shell. Home is shown at the root route in the application; the standalone Home stories cover its visualizations.' } },
  },
} satisfies Meta<typeof NeuralNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <NeuralNavigation {...args} nodes={storyNodes} />,
};

export const ExtendedNetwork: Story = {
  render: (args) => (
    <NeuralNavigation {...args} nodes={[
      ...storyNodes,
      { id: 'utils', label: 'Utils', description: 'Useful little tools.', content: 'A place for practical experiments.' },
      { id: 'games', label: 'Games', description: 'Playful experiments.', content: 'A space for interactive ideas.' },
    ]} />
  ),
};
