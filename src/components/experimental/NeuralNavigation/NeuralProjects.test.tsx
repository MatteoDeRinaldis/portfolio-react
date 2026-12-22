import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { ThemeProvider } from 'styled-components';
import { LanguageProvider } from '../../../i18n';
import { darkTheme } from '../../../styles/theme';
import { NeuralProjects } from './NeuralProjects';

vi.mock('./HorizontalCardCarousel', () => ({
  carouselCardSurface: '',
  HorizontalCardCarousel: ({ items }: { items: React.ReactNode[] }) => <div>{items.slice(0, 1)}</div>,
}));

test('professional and personal project cards use level-three headings beneath the panel title', () => {
  render(
    <ThemeProvider theme={darkTheme}>
      <LanguageProvider>
        <h2>Projects</h2>
        <NeuralProjects />
      </LanguageProvider>
    </ThemeProvider>,
  );

  expect(screen.getAllByText('Sisal', { selector: 'h3' })).toHaveLength(2);

  fireEvent.click(screen.getByText('Personal Projects', { selector: 'button' }));

  expect(screen.getByText('Kakebo', { selector: 'span' }).closest('h3')).toBeInTheDocument();
  const badges = screen.getAllByText('WIP', { selector: 'abbr' });
  expect(badges).toHaveLength(1);
  for (const badge of badges) {
    expect(badge).toHaveAttribute('title', 'Work in Progress');
    expect(badge).not.toHaveAttribute('aria-label');
  }
});
