import styled from 'styled-components';
import { motion } from 'motion/react';

export const PrivacyPageWrapper = styled.div`
  width: 100%;
  min-width: 0;
`;

export const PrivacyPageContent = styled(motion.article)`
  width: min(100%, 880px);
  margin: 0 auto;
  color: ${({ theme }) => theme.colors.textLight};
  font-family: ${({ theme }) => theme.fonts.primary};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  line-height: 1.75;
  text-align: justify;
  overflow-wrap: anywhere;

  p {
    margin: 0 0 ${({ theme }) => theme.spacing[4]};
  }

  strong {
    color: ${({ theme }) => theme.colors.text};
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
  }

  a {
    color: ${({ theme }) => `var(--modal-accent, ${theme.colors.primary})`};
    text-decoration: underline;
    text-decoration-color: ${({ theme }) => `var(--modal-accent-line, ${theme.colors.border})`};
    text-underline-offset: 0.2em;

    &:hover { color: ${({ theme }) => theme.colors.secondary}; }

    strong { color: inherit; }
  }

  code {
    color: ${({ theme }) => theme.colors.text};
    font-family: ${({ theme }) => theme.fonts.mono};
    font-size: 0.95em;
  }
`;

export const PrivacySection = styled.section`
  margin-top: ${({ theme }) => theme.spacing[8]};

  h3 {
    margin: 0 0 ${({ theme }) => theme.spacing[4]};
    color: ${({ theme }) => theme.colors.text};
    font-size: ${({ theme }) => theme.fontSizes.xl};
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
  }
`;

export const PrivacySubsection = styled.div`
  margin-top: ${({ theme }) => theme.spacing[6]};

  h4 {
    margin: 0 0 ${({ theme }) => theme.spacing[3]};
    color: ${({ theme }) => `var(--modal-accent, ${theme.colors.primary})`};
    font-size: ${({ theme }) => theme.fontSizes.lg};
    font-weight: ${({ theme }) => theme.fontWeights.semibold};
  }
`;

export const PrivacyList = styled.ul`
  margin: 0 0 ${({ theme }) => theme.spacing[4]};
  padding-left: ${({ theme }) => theme.spacing[6]};

  li {
    margin-bottom: ${({ theme }) => theme.spacing[2]};
  }

  li::marker {
    color: ${({ theme }) => `var(--modal-accent, ${theme.colors.textLight})`};
  }
`;

export const PrivacyContact = styled.p`
  padding-left: ${({ theme }) => theme.spacing[4]};
  border-left: 2px solid ${({ theme }) => `var(--modal-accent-line, ${theme.colors.border})`};

  a {
    color: ${({ theme }) => `var(--modal-accent, ${theme.colors.primary})`};
  }
`;
