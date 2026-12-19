import styled from 'styled-components';

export const SectionNumber = styled.span`
  font: ${({ theme }) => theme.fontSizes.xs}/1.4 ${({ theme }) => theme.fonts.mono};

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    font-size: 0.65rem;
  }
`;

export const Copy = styled.p`
  margin: 0 0 ${({ theme }) => theme.spacing[3]};
  color: ${({ theme }) => theme.colors.textLight};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  line-height: 1.7;
  overflow-wrap: anywhere;
`;
