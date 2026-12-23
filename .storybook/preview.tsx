import type { Preview } from '@storybook/react-vite';
import type { A11yParameters } from '@storybook/addon-a11y';
import { ThemeProvider } from 'styled-components';
import { LanguageProvider } from '../src/i18n';
import { GlobalStyle } from '../src/styles/GlobalStyle';
import { darkTheme } from '../src/styles/theme';
import '../src/styles/tailwind.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    a11y: {
      test: 'todo',
      config: {
        // Keep the addon's default-disabled landmark best practice in the diagnostic baseline.
        rules: [{ id: 'region', enabled: true }],
      },
      options: {
        runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa', 'best-practice'],
      },
    } satisfies A11yParameters,
  },
  decorators: [
    (Story) => (
      <ThemeProvider theme={darkTheme}>
        <LanguageProvider>
          <GlobalStyle />
          <Story />
        </LanguageProvider>
      </ThemeProvider>
    ),
  ],
};

export default preview;
