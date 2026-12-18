import type { Preview } from '@storybook/react-vite';
import { ThemeProvider } from 'styled-components';
import { LanguageProvider } from '../src/i18n';
import { GlobalStyle } from '../src/styles/GlobalStyle';
import { darkTheme, lightTheme } from '../src/styles/theme';
import '../src/styles/tailwind.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Application theme',
      toolbar: {
        title: 'Theme',
        items: ['dark', 'light'],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'dark' },
  decorators: [
    (Story, context) => (
      <ThemeProvider theme={context.globals.theme === 'light' ? lightTheme : darkTheme}>
        <LanguageProvider>
          <GlobalStyle />
          <Story />
        </LanguageProvider>
      </ThemeProvider>
    ),
  ],
};

export default preview;
