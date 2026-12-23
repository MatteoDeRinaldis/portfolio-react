import styled, { css } from 'styled-components';

export const PdfModal = styled.div`
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing[6]};
  background-color: rgba(0, 0, 0, 0.48);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);

  @media ${({ theme }) => theme.breakpoints.mobilePortrait} {
    padding: ${({ theme }) => theme.spacing[3]};
  }
`;

export const PdfModalContent = styled.div<{ $isGlass?: boolean }>`
  display: flex;
  flex-direction: column;
  width: min(100%, 920px);
  max-height: calc(100dvh - 3rem);
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  background-color: ${({ theme, $isGlass }) => ($isGlass
    ? 'rgba(8, 8, 8, 0.72)'
    : theme.colors.surface)};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.primary};

  ${({ $isGlass }) => $isGlass && css`
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  `}

  @supports not (height: 100dvh) {
    max-height: calc(100vh - 3rem);
  }
`;

export const PdfModalHeader = styled.div<{ $compact?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme, $compact }) => `calc(${theme.spacing[4]} * ${$compact ? 0.75 : 1})`};
  flex: 0 0 auto;
  padding: ${({ theme, $compact }) => $compact
    ? `calc(${theme.spacing[4]} * 0.75) calc(${theme.spacing[6]} * 0.75)`
    : `${theme.spacing[4]} ${theme.spacing[6]}`};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};

  > div {
    display: flex;
    align-items: center;
    gap: ${({ theme, $compact }) => `calc(${theme.spacing[2]} * ${$compact ? 0.75 : 1})`};
  }

  @media ${({ theme }) => theme.breakpoints.mobilePortrait} {
    padding: ${({ theme, $compact }) => $compact
      ? `calc(${theme.spacing[3]} * 0.75) calc(${theme.spacing[4]} * 0.75)`
      : `${theme.spacing[3]} ${theme.spacing[4]}`};
  }
`;

export const PdfModalTitle = styled.h2<{ $compact?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme, $compact }) => `calc(${theme.spacing[2]} * ${$compact ? 0.75 : 1})`};
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.primary};
  font-size: ${({ theme, $compact }) => $compact
    ? `calc(${theme.fontSizes.lg} * 0.75)`
    : theme.fontSizes.lg};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  line-height: 1.3;

  svg {
    flex: 0 0 auto;
    color: ${({ theme }) => theme.colors.primary};
    font-size: 1.2em;
  }
`;

export const PdfDownloadButton = styled.a<{ $compact?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ $compact }) => $compact ? '2.0625rem' : '2.75rem'};
  height: ${({ $compact }) => $compact ? '2.0625rem' : '2.75rem'};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textLight};
  cursor: pointer;
  transition:
    background-color ${({ theme }) => theme.transitions.base},
    border-color ${({ theme }) => theme.transitions.base},
    color ${({ theme }) => theme.transitions.base};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 4px;
  }

  &:disabled {
    opacity: 0.55;
    cursor: wait;
  }

  svg {
    width: ${({ $compact }) => $compact ? '0.8625rem' : '1.15rem'};
    height: ${({ $compact }) => $compact ? '0.8625rem' : '1.15rem'};
  }
`;

export const PdfCloseButton = styled.button<{ $compact?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ $compact }) => $compact ? '2.0625rem' : '2.75rem'};
  height: ${({ $compact }) => $compact ? '2.0625rem' : '2.75rem'};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textLight};
  cursor: pointer;
  transition:
    background-color ${({ theme }) => theme.transitions.base},
    border-color ${({ theme }) => theme.transitions.base},
    color ${({ theme }) => theme.transitions.base};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 4px;
  }

  svg {
    width: ${({ $compact }) => $compact ? '0.8625rem' : '1.15rem'};
    height: ${({ $compact }) => $compact ? '0.8625rem' : '1.15rem'};
  }
`;

export const PdfModalFooter = styled.footer`
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => `${theme.spacing[3]} ${theme.spacing[6]}`};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.textLight};
  font-family: ${({ theme }) => theme.fonts.primary};
  font-size: ${({ theme }) => theme.fontSizes.xs};

  time {
    color: ${({ theme }) => theme.colors.text};
    font-weight: ${({ theme }) => theme.fontWeights.medium};
  }

  @media ${({ theme }) => theme.breakpoints.mobilePortrait} {
    padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[4]}`};
  }
`;

export const PdfDocument = styled('div')`
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: ${({ theme }) => theme.spacing[6]};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.textLight};
  font-family: ${({ theme }) => theme.fonts.primary};
  font-size: ${({ theme }) => theme.fontSizes.sm};

  @media ${({ theme }) => theme.breakpoints.mobilePortrait} {
    padding: ${({ theme }) => theme.spacing[4]};
  }

  .react-pdf__Page {
    width: fit-content;
    max-width: 100%;
    margin: 0 auto ${({ theme }) => theme.spacing[6]};
    box-shadow: ${({ theme }) => theme.shadows.md};

    &:last-child {
      margin-bottom: 0;
    }
  }

  .react-pdf__Page__canvas {
    display: block;
    max-width: 100%;
    height: auto !important;
  }
`;
