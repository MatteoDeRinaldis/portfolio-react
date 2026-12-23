import styled from 'styled-components';

export const PageWrapper = styled.div.attrs({
  className: 'page-wrapper',
})`
  margin: 0;
  padding-top: ${({ theme }) => theme.spacing[8]};
  padding-bottom: calc(${({ theme }) => theme.spacing[8]} + 4.5rem);
  padding-left: ${({ theme }) => theme.spacing[32]};
  padding-right: ${({ theme }) => theme.spacing[32]};

  @media ${({ theme }) => theme.breakpoints.mobilePortrait} {
    padding-top: ${({ theme }) => theme.spacing[4]};
    padding-right: ${({ theme }) => theme.spacing[4]};
    padding-bottom: calc(${({ theme }) => theme.spacing[4]} + 9rem);
    padding-left: ${({ theme }) => theme.spacing[4]};
  }
`;
