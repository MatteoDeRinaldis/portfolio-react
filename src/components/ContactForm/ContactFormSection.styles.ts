import styled, { css } from 'styled-components';
import { SwipeToast } from '../SwipeToast';

export const ContactFeedbackToast = styled(SwipeToast)<{ $right: number | null }>`
  .swipe-toast__card {
    border: 1px solid ${({ theme }) => theme.colors.border};
  }

  &[data-inline='true'] {
    position: fixed;
    right: ${({ $right }) => $right === null ? '1.5rem' : `${$right}px`};
    bottom: calc(var(--footer-height, 5rem) + 1rem + env(safe-area-inset-bottom, 0px));
    z-index: var(--st-z);
    width: fit-content;
    max-width: min(var(--st-w), max(0px, calc(100% - ${({ $right }) => $right === null ? '1.5rem' : `${$right}px`} - 1rem)));
  }

  &.swipe-toast.contact-toast[data-inline='false'] {
    --st-offset: ${({ theme }) => theme.spacing[6]};
    bottom: calc(${({ theme }) => theme.spacing[6]} + 4.5rem);
    font-size: ${({ theme }) => theme.fontSizes.sm};
    width: fit-content;
    max-width: min(var(--st-w), calc(100vw - 2 * var(--st-offset)));
  }

  @media ${({ theme }) => theme.breakpoints.mobilePortrait} {
    &.swipe-toast.contact-toast[data-inline='false'] {
      --st-offset: ${({ theme }) => theme.spacing[4]};
      top: calc(var(--header-height, 5rem) + ${({ theme }) => theme.spacing[4]});
      bottom: auto;
    }

    &.swipe-toast.contact-toast[data-inline='false'] .swipe-toast__lift {
      transform: translateY(0);
    }

    &.swipe-toast.contact-toast[data-inline='false'][data-mounted='false'] .swipe-toast__lift,
    &.swipe-toast.contact-toast[data-inline='false'][data-phase='closing'] .swipe-toast__lift,
    &.swipe-toast.contact-toast[data-inline='false'][data-phase='gone'] .swipe-toast__lift {
      transform: translateY(-100%);
    }
  }
`;

export const ContactForm = styled.form`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[4]};
  width: 50%;

  @media ${({ theme }) => theme.breakpoints.mobilePortrait} {
    width: 100%;
  }
`;

export const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing[4]};

  @media ${({ theme }) => theme.breakpoints.mobilePortrait} {
    grid-template-columns: 1fr;
  }
`;

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing[2]};
`;

export const Label = styled.label`
  color: var(--neural-accent);
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  letter-spacing: 0.04em;
`;

export const FieldError = styled.span<{ $hidden?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  visibility: ${({ $hidden }) => $hidden ? 'hidden' : 'visible'};

  svg {
    flex: 0 0 auto;
    width: 1em;
    height: 1em;
  }
`;

const inputStyles = css`
  width: 100%;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => theme.colors.textLight};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  background: #11181a;
  color: ${({ theme }) => theme.colors.text};
  font: inherit;
  transition: border-color ${({ theme }) => theme.transitions.base}, box-shadow ${({ theme }) => theme.transitions.base};

  &::placeholder {
    color: ${({ theme }) => theme.colors.textLight};
    opacity: 1;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.wide}) {
    &::placeholder { opacity: 0.8; }
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    outline: none;
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.border};
  }
`;

export const Input = styled.input`
  ${inputStyles}
`;

export const Message = styled.textarea`
  ${inputStyles}
  min-height: 140px;
  max-height: 140px;
  resize: vertical;
`;

export const SubmitButton = styled.button`
  position: relative;
  isolation: isolate;
  align-self: flex-end;
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[4]}`};
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.background};
  font: inherit;
  line-height: 1.4;
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  cursor: pointer;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 0;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.colors.border};
    pointer-events: none;
  }

  > span {
    position: relative;
    z-index: 2;
  }

  &:disabled {
    cursor: wait;
    opacity: 0.65;
  }

  transition: background-color ${({ theme }) => theme.transitions.base}, color ${({ theme }) => theme.transitions.base}, box-shadow ${({ theme }) => theme.transitions.base};

  &:hover {
    background: #11181a;
    color: ${({ theme }) => theme.colors.primary};
    box-shadow: ${({ theme }) => theme.shadows.md};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 3px;
  }
`;

