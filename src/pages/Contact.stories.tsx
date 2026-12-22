import { useEffect, useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import styled from 'styled-components';
import { PageWrapper } from '../components/PageLayout';
import { Prototype } from '../components/experimental/NeuralNavigation/NeuralNavigation.styles';
import { ContactFormSection } from '../components/ContactForm/ContactFormSection';

const StoryFrame = styled(PageWrapper)`
  position: relative;
  overflow-x: clip;
  overflow-y: visible;

  @media ${({ theme }) => theme.breakpoints.mobilePortrait} {
    padding-top: 5rem;
    padding-bottom: calc(12rem + env(safe-area-inset-bottom, 0px));
  }
`;

const StoryGrid = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[8]};
  margin-top: ${({ theme }) => theme.spacing[8]};
  align-items: start;

  @media (max-width: ${({ theme }) => theme.breakpoints.desktop}) {
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing[6]};
  }
`;

const sample = {
  name: 'Alex Example',
  email: 'alex@example.com',
  message: 'Hello! I would like to discuss a fictional project.',
};

const response = (status: number) => new Response(JSON.stringify({ success: true }), {
  status,
  headers: { 'Content-Type': 'application/json' },
});

const successRequest = fn<typeof fetch>(async () => response(200));
const serverErrorRequest = fn<typeof fetch>(async () => response(503));
const networkErrorRequest = fn<typeof fetch>(async () => { throw new TypeError('Simulated connection failure'); });

const PendingForm = (props: ComponentProps<typeof ContactFormSection>) => {
  const [pending] = useState(() => {
    let release: (() => void) | undefined;
    const request: typeof fetch = () => new Promise<Response>((resolve) => {
      release = () => resolve(response(503));
    });
    return { request, release: () => release?.() };
  });

  // Keep the loading state visible until this story unmounts, then release its request.
  useEffect(() => pending.release, [pending]);
  return <ContactFormSection {...props} request={pending.request} />;
};

const fields = (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);
  return {
    name: canvas.getByLabelText<HTMLInputElement>('Name'),
    email: canvas.getByLabelText<HTMLInputElement>('Email'),
    message: canvas.getByLabelText<HTMLTextAreaElement>('Message'),
  };
};

// The form retains a module-level draft, so reset it through field changes between stories.
const clearFields = async (canvasElement: HTMLElement) => {
  for (const field of Object.values(fields(canvasElement))) {
    if (field.value) await userEvent.clear(field);
  }
};

const fillFields = async (canvasElement: HTMLElement) => {
  const inputs = fields(canvasElement);
  await userEvent.type(inputs.name, sample.name);
  await userEvent.type(inputs.email, sample.email);
  await userEvent.type(inputs.message, sample.message);
};

const submit = (canvasElement: HTMLElement) =>
  userEvent.click(within(canvasElement).getByRole('button', { name: 'Send message' }));

const meta = {
  title: 'Pages/Contact',
  component: ContactFormSection,
  parameters: {
    layout: 'fullscreen',
    docs: { description: { component: 'Shared contact form with required-field validation and submission feedback. These stories mock requests through the existing request prop.' } },
  },
  decorators: [
    (Story) => (
      <Prototype $application>
        <StoryFrame as="main">
          <StoryGrid>
            <Story />
          </StoryGrid>
        </StoryFrame>
      </Prototype>
    ),
  ],
  args: { inlineFeedback: false, request: successRequest },
  argTypes: {
    request: { control: false, description: 'Optional fetch-compatible submission function; stories use local mocks.' },
    inlineFeedback: { control: 'boolean', description: 'Uses inline feedback and reserves space for field errors.' },
    feedbackRoot: { control: false, description: 'Optional DOM ref used as the portal target for non-inline feedback.' },
    feedbackAlignRef: { control: false, description: 'Optional element ref used to align inline feedback.' },
  },
  render: (args, { id }) => <ContactFormSection {...args} key={id} />,
} satisfies Meta<typeof ContactFormSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await clearFields(canvasElement);
    const inputs = fields(canvasElement);
    await expect(inputs.name).toHaveValue('');
    await expect(inputs.email).toHaveValue('');
    await expect(inputs.message).toHaveValue('');
  },
};

export const ValidationErrors: Story = {
  play: async ({ canvasElement }) => {
    successRequest.mockClear();
    await clearFields(canvasElement);
    const inputs = fields(canvasElement);
    await userEvent.type(inputs.email, 'invalid-email');
    await submit(canvasElement);

    await expect(await within(canvasElement).findByRole('alert')).toHaveTextContent('Please complete all required fields before sending.');
    await expect(inputs.name).toHaveFocus();
    await expect(within(canvasElement).getByText('Please enter your name.')).toBeVisible();
    await expect(within(canvasElement).getByText('Please enter a valid email address.')).toBeVisible();
    await expect(within(canvasElement).getByText('Please write a message.')).toBeVisible();
    await expect(inputs.name).toHaveAttribute('aria-invalid', 'true');
    await expect(inputs.email).toHaveAttribute('aria-describedby', 'contact-email-error');
    await expect(inputs.message).toHaveAttribute('aria-invalid', 'true');
    await expect(successRequest).not.toHaveBeenCalled();

    await userEvent.type(inputs.name, sample.name);
    await userEvent.clear(inputs.email);
    await userEvent.type(inputs.email, sample.email);
    await userEvent.type(inputs.message, sample.message);
    await waitFor(() => {
      expect(inputs.name).toHaveAttribute('aria-invalid', 'false');
      expect(inputs.email).toHaveAttribute('aria-invalid', 'false');
      expect(inputs.message).toHaveAttribute('aria-invalid', 'false');
      expect(within(canvasElement).queryByRole('alert')).not.toBeInTheDocument();
    });
    await expect(successRequest).not.toHaveBeenCalled();
  },
};

export const FilledForm: Story = {
  play: async ({ canvasElement }) => {
    await clearFields(canvasElement);
    await fillFields(canvasElement);
    const inputs = fields(canvasElement);
    await expect(inputs.name).toHaveValue(sample.name);
    await expect(inputs.email).toHaveValue(sample.email);
    await expect(inputs.message).toHaveValue(sample.message);
    await expect(within(canvasElement).getByRole('button', { name: 'Send message' })).toBeEnabled();
  },
};

export const Submitting: Story = {
  render: (args, { id }) => <PendingForm {...args} key={id} />,
  play: async ({ canvasElement }) => {
    await clearFields(canvasElement);
    await fillFields(canvasElement);
    await submit(canvasElement);

    const inputs = fields(canvasElement);
    await expect(await within(canvasElement).findByRole('button', { name: 'Sending…' })).toBeDisabled();
    await expect(inputs.name.closest('form')).toHaveAttribute('aria-busy', 'true');
    await expect(inputs.name).toBeDisabled();
    await expect(inputs.email).toBeDisabled();
    await expect(inputs.message).toBeDisabled();
  },
};

export const Success: Story = {
  play: async ({ canvasElement }) => {
    successRequest.mockClear();
    await clearFields(canvasElement);
    await fillFields(canvasElement);
    await submit(canvasElement);

    const feedback = await within(canvasElement).findByRole('status');
    await expect(feedback).toHaveTextContent('Message sent successfully. Thank you for getting in touch!');
    await expect(successRequest).toHaveBeenCalledTimes(1);
    const [url, options] = successRequest.mock.calls[0];
    await expect(url).toBe('https://api.web3forms.com/submit');
    await expect(options).toEqual(expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    }));
    await expect(JSON.parse(String(options?.body))).toEqual(expect.objectContaining({ ...sample, botcheck: false }));
    const inputs = fields(canvasElement);
    await expect(inputs.name).toHaveValue('');
    await expect(inputs.email).toHaveValue('');
    await expect(inputs.message).toHaveValue('');
  },
};

export const ServerError: Story = {
  args: { request: serverErrorRequest },
  parameters: {
    docs: { description: { story: 'The first request fails and keeps the draft; retrying submits the same values successfully.' } },
  },
  play: async ({ canvasElement }) => {
    serverErrorRequest.mockReset();
    serverErrorRequest.mockImplementation(async () => response(503));
    await clearFields(canvasElement);
    await fillFields(canvasElement);
    await submit(canvasElement);

    const feedback = await within(canvasElement).findByRole('alert');
    await expect(feedback).toHaveTextContent('Your message could not be sent. Please try again shortly.');
    await expect(serverErrorRequest).toHaveBeenCalledTimes(1);
    const inputs = fields(canvasElement);
    await expect(inputs.name).toHaveValue(sample.name);
    await expect(inputs.email).toHaveValue(sample.email);
    await expect(inputs.message).toHaveValue(sample.message);
    await expect(within(canvasElement).getByRole('button', { name: 'Send message' })).toBeEnabled();

    serverErrorRequest.mockImplementationOnce(async () => response(200));
    await submit(canvasElement);

    await expect(await within(canvasElement).findByRole('status')).toHaveTextContent('Message sent successfully. Thank you for getting in touch!');
    await expect(serverErrorRequest).toHaveBeenCalledTimes(2);
    const [first, retry] = serverErrorRequest.mock.calls;
    await expect(retry[1]?.body).toBe(first[1]?.body);
    await expect(inputs.name).toHaveValue('');
    await expect(inputs.email).toHaveValue('');
    await expect(inputs.message).toHaveValue('');
    await expect(inputs.name.closest('form')).toHaveAttribute('aria-busy', 'false');
    await expect(within(canvasElement).getByRole('button', { name: 'Send message' })).toBeEnabled();
  },
};

export const NetworkError: Story = {
  args: { request: networkErrorRequest },
  play: async ({ canvasElement }) => {
    networkErrorRequest.mockClear();
    await clearFields(canvasElement);
    await fillFields(canvasElement);
    await submit(canvasElement);

    const feedback = await within(canvasElement).findByRole('alert');
    await expect(feedback).toHaveTextContent('Your message could not be sent. Please try again shortly.');
    await expect(networkErrorRequest).toHaveBeenCalledTimes(1);
    const inputs = fields(canvasElement);
    await expect(inputs.name).toHaveValue(sample.name);
    await expect(inputs.email).toHaveValue(sample.email);
    await expect(inputs.message).toHaveValue(sample.message);
    await expect(within(canvasElement).getByRole('button', { name: 'Send message' })).toBeEnabled();
  },
};
