import React, { ChangeEvent, FC, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { FiAlertCircle, FiAlertTriangle, FiCheckCircle, FiMail } from 'react-icons/fi';
import { useForm } from 'react-hook-form';
import type { FieldErrors } from 'react-hook-form';
import styled, { useTheme } from 'styled-components';
import { BorderGlow } from '../components/react-bits/BorderGlow';
import { SwipeToast } from '../components/SwipeToast';
import { useTranslation } from '../i18n';
import { PageTitle, PageDescription } from '../components/PageLayout';
import {
  ContactPageWrapper,
  ContactGrid,
  ContactForm,
  ContactCard,
  ContactCardBody,
  CardHeader,
  CardTitle,
  CardDescription,
  CardInfoList,
  CardInfoItem,
  CardInfoLabel,
  CardInfoValue,
  FormRow,
  Field,
  Label,
  Input,
  Message,
  FieldError,
  ContactMail,
  SubmitButton,
} from './Contact.styles';

// Public form identifier supplied by Web3Forms, intended for browser use.
const contactAccessKey = 'cd071282-745b-4c47-af3d-41fd395aeb56';
const TYPING_REPEAT_DELAY = 8000;
const TOAST_DURATION = 5000;
type ContactField = 'name' | 'email' | 'message';
type ContactValues = Record<ContactField, string>;
type ContactFormValues = ContactValues & { botcheck: boolean };

const contactDraft: ContactValues = {
  name: '',
  email: '',
  message: '',
};

const ContactFeedbackToast = styled(SwipeToast)<{ $right: number | null }>`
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
`;

export const Contact: FC = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const mobileQuery = theme.breakpoints.mobilePortrait;
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== 'undefined' &&
      (typeof window.matchMedia !== 'function' || window.matchMedia(mobileQuery).matches),
  );
  const contactTitle = t('pages.contactTitle');
  const contactDescription = t('pages.contactDescription');
  const [typedTitle, setTypedTitle] = useState('');
  const [typedDescription, setTypedDescription] = useState('');
  const [activeLine, setActiveLine] = useState<'title' | 'description'>('title');
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') {
      setIsMobile(true);
      return undefined;
    }

    const mediaQuery = window.matchMedia(mobileQuery);
    const updateIsMobile = () => setIsMobile(mediaQuery.matches);
    updateIsMobile();
    mediaQuery.addEventListener('change', updateIsMobile);
    return () => mediaQuery.removeEventListener('change', updateIsMobile);
  }, [mobileQuery]);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (reduceMotion) {
      setTypedTitle(contactTitle);
      setTypedDescription(contactDescription);
      return undefined;
    }

    let timer = 0;

    const typeText = (text: string, setText: (value: string) => void, onDone: () => void) => {
      let visibleCharacters = 0;
      timer = window.setInterval(() => {
        visibleCharacters += 1;
        setText(text.slice(0, visibleCharacters));

        if (visibleCharacters >= text.length) {
          window.clearInterval(timer);
          onDone();
        }
      }, 70);
    };

    const run = () => {
      setTypedTitle('');
      setTypedDescription('');
      setActiveLine('title');
      typeText(contactTitle, setTypedTitle, () => {
        timer = window.setTimeout(() => {
          setActiveLine('description');
          typeText(contactDescription, setTypedDescription, () => {
            timer = window.setTimeout(run, TYPING_REPEAT_DELAY);
          });
        }, 250);
      });
    };

    run();

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(timer);
    };
  }, [contactTitle, contactDescription]);

  const contactCardContent = (
    <ContactCardBody>
      <CardHeader>
        <CardTitle>{t('contact.cardTitle')}</CardTitle>
        <CardDescription>{t('contact.cardDescription')}</CardDescription>
      </CardHeader>
      <CardInfoList>
        <CardInfoItem>
          <CardInfoLabel>{t('contact.basedInLabel')}</CardInfoLabel>
          <CardInfoValue>{t('contact.basedInValue')}</CardInfoValue>
        </CardInfoItem>
        <CardInfoItem>
          <CardInfoLabel>{t('contact.workPreferenceLabel')}</CardInfoLabel>
          <CardInfoValue>{t('contact.workPreferenceValue')}</CardInfoValue>
        </CardInfoItem>
        <CardInfoItem>
          <CardInfoLabel>{t('contact.languagesLabel')}</CardInfoLabel>
          <CardInfoValue>{t('contact.languagesValue')}</CardInfoValue>
        </CardInfoItem>
        <CardInfoItem>
          <CardInfoLabel>{t('contact.focusLabel')}</CardInfoLabel>
          <CardInfoValue>{t('contact.focusValue')}</CardInfoValue>
        </CardInfoItem>
      </CardInfoList>
    </ContactCardBody>
  );

  return (
    <ContactPageWrapper ref={pageRef}>
      <PageTitle
        as={motion.h2}
        aria-label={contactTitle}
        initial={{ opacity: 0, x: -48 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: 'easeOut' }}
      >
        <span aria-hidden="true" className={`contact-typed-title${activeLine === 'title' ? ' is-typing' : ''}`}>{typedTitle}</span>
      </PageTitle>
      <PageDescription
        as={motion.p}
        aria-label={contactDescription}
        initial={{ opacity: 0, x: -48 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: 0.3, ease: 'easeOut' }}
      >
        <span aria-hidden="true" className={`contact-typed-title${activeLine === 'description' ? ' is-typing' : ''}`}>{typedDescription}</span>
      </PageDescription>
      <ContactGrid>
        <ContactFormSection feedbackRoot={pageRef} />

        <ContactCard
          as={motion.div}
          initial={{ opacity: 0, x: 56 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.65, ease: 'easeOut' }}
        >
          {isMobile ? (
            contactCardContent
          ) : (
            <BorderGlow
              backgroundColor={theme.mode === 'dark' ? '#11191a' : '#e3e9e8'}
              light={theme.mode !== 'dark'}
              blur={14}
              borderRadius={12}
              glowColor={theme.mode === 'dark' ? '0 0 85' : '0 0 25'}
              colors={theme.mode === 'dark' ? ['#f5f5f5', '#9a9a9a', '#5c5c5c'] : ['#1a1a1a', '#6b6b6b', '#a8a8a8']}
              glowRadius={32}
              edgeSensitivity={30}
              animated
            >
              {contactCardContent}
            </BorderGlow>
          )}
        </ContactCard>
      </ContactGrid>
      <ContactMail
        as={motion.div}
        aria-hidden="true"
        initial={{ opacity: 0, x: 320, rotate: -25 }}
        animate={{ opacity: 0.1, x: 0, rotate: -25 }}
        transition={{ duration: 1.1, delay: 0.5, ease: 'easeOut' }}
      >
        <FiMail />
      </ContactMail>
    </ContactPageWrapper>
  );
};

export const ContactFormSection: FC<{
  request?: typeof fetch;
  inlineFeedback?: boolean;
  feedbackRoot?: React.RefObject<HTMLDivElement | null>;
  feedbackAlignRef?: React.RefObject<HTMLElement | null>;
}> = ({ request, inlineFeedback = false, feedbackRoot, feedbackAlignRef }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const {
    register,
    handleSubmit: handleFormSubmit,
    getValues,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ContactFormValues>({
    defaultValues: { ...contactDraft, botcheck: false },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: !inlineFeedback,
  });
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarVariant, setSnackbarVariant] = useState<'error' | 'success'>('error');
  const [isSending, setIsSending] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string; variant: 'error' | 'success' } | null>(null);
  const [feedbackRight, setFeedbackRight] = useState<number | null>(null);
  const toastCounter = useRef(0);
  const sendingRef = useRef(false);

  useLayoutEffect(() => {
    const target = feedbackAlignRef?.current;
    if (!inlineFeedback || !toast || !target) return undefined;

    const updatePosition = () => {
      setFeedbackRight(Math.max(0, document.documentElement.clientWidth - target.getBoundingClientRect().right));
    };
    updatePosition();
    const observer = new ResizeObserver(updatePosition);
    observer.observe(target);
    window.addEventListener('resize', updatePosition);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updatePosition);
    };
  }, [inlineFeedback, toast, feedbackAlignRef]);

  useEffect(() => {
    if (!snackbarMessage) return;
    toastCounter.current += 1;
    setToast({ id: toastCounter.current, message: snackbarMessage, variant: snackbarVariant });
  }, [snackbarMessage, snackbarVariant]);

  const handleSubmit = async (formValues: ContactFormValues) => {
    if (sendingRef.current) return;
    const name = formValues.name.trim();
    const email = formValues.email.trim();
    const message = formValues.message.trim();
    const nextValues = { name, email, message };
    setValue('name', name);
    setValue('email', email);
    setValue('message', message);
    Object.assign(contactDraft, nextValues);

    setSnackbarVariant('error');
    setSnackbarMessage('');
    sendingRef.current = true;
    setIsSending(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    try {
      const response = await (request ?? fetch)('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: contactAccessKey,
          ...nextValues,
          subject: t('contact.emailSubject', { name }),
          from_name: 'Portfolio Contact',
          botcheck: Boolean(formValues.botcheck),
        }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error('Contact submission failed');

      const emptyValues = { name: '', email: '', message: '' };
      reset({ ...emptyValues, botcheck: false });
      Object.assign(contactDraft, emptyValues);
      setSnackbarVariant('success');
      setSnackbarMessage(t('contact.sendSuccess'));
    } catch {
      setSnackbarVariant('error');
      setSnackbarMessage(t('contact.sendError'));
    } finally {
      window.clearTimeout(timeout);
      sendingRef.current = false;
      setIsSending(false);
    }
  };

  const handleInvalidSubmit = (invalidFields: FieldErrors<ContactFormValues>) => {
    setSnackbarVariant('error');
    setSnackbarMessage(t('contact.validationError'));
    const firstInvalidField = (['name', 'email', 'message'] as const).find(
      (field) => invalidFields[field],
    );
    if (firstInvalidField) {
      document.getElementById(`contact-${firstInvalidField}`)?.focus({ preventScroll: inlineFeedback });
    }
  };

  const handleFieldChange = (
    field: ContactField,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => unknown,
  ) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    event.currentTarget.value = event.currentTarget.value.trimStart();
    onChange(event);
    const currentValues = getValues();
    const nextValues = {
      name: currentValues.name,
      email: currentValues.email,
      message: currentValues.message,
      [field]: event.currentTarget.value,
    };
    Object.assign(contactDraft, nextValues);
    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextValues.email);
    const isComplete = nextValues.name.length > 0 && nextValues.message.length > 0 && emailIsValid;

    if (isComplete) {
      setSnackbarMessage('');
    }
  };

  const nameRegistration = register('name', {
    validate: (value) => value.trim().length > 0 || t('contact.nameRequired'),
  });
  const emailRegistration = register('email', {
    validate: (value) => {
      const email = value.trim();
      if (!email) return t('contact.emailRequired');
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || t('contact.emailInvalid');
    },
  });
  const messageRegistration = register('message', {
    validate: (value) => value.trim().length > 0 || t('contact.messageRequired'),
  });

  const feedback = toast ? (
    <ContactFeedbackToast
      key={toast.id}
      $right={feedbackRight}
      className="contact-toast"
      inline={inlineFeedback}
      role={toast.variant === 'success' ? 'status' : 'alert'}
      open={Boolean(snackbarMessage)}
      onClose={() => {
        setSnackbarMessage('');
        setToast(null);
      }}
      icon={toast.variant === 'success' ? <FiCheckCircle /> : <FiAlertTriangle />}
      title={toast.message}
      background={theme.colors.surface}
      color={theme.colors.text}
      fuseColor={toast.variant === 'success' ? '#72947a' : theme.colors.warning}
      radius={9}
      width={440}
      duration={TOAST_DURATION}
    />
  ) : null;

  return (
    <>
        <ContactForm
          onSubmit={handleFormSubmit(handleSubmit, handleInvalidSubmit)}
          aria-busy={isSending}
          noValidate
        >
          <input type="checkbox" hidden tabIndex={-1} autoComplete="off" {...register('botcheck')} />
          <FormRow>
            <Field>
              <Label htmlFor="contact-name">{t('contact.nameLabel')}</Label>
              <Input
                {...nameRegistration}
                id="contact-name"
                type="text"
                placeholder={t('contact.namePlaceholder')}
                disabled={isSending}
                onChange={handleFieldChange('name', nameRegistration.onChange)}
                aria-required="true"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name?.message ? 'contact-name-error' : undefined}
              />
              {errors.name?.message || inlineFeedback ? (
                <FieldError id="contact-name-error" $hidden={!errors.name?.message} aria-hidden={errors.name?.message ? undefined : true}>
                  <FiAlertCircle aria-hidden="true" />
                  {errors.name?.message ?? t('contact.nameRequired')}
                </FieldError>
              ) : null}
            </Field>

            <Field>
              <Label htmlFor="contact-email">{t('contact.emailLabel')}</Label>
              <Input
                {...emailRegistration}
                id="contact-email"
                type="email"
                placeholder={t('contact.emailPlaceholder')}
                disabled={isSending}
                onChange={handleFieldChange('email', emailRegistration.onChange)}
                aria-required="true"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email?.message ? 'contact-email-error' : undefined}
              />
              {errors.email?.message || inlineFeedback ? (
                <FieldError id="contact-email-error" $hidden={!errors.email?.message} aria-hidden={errors.email?.message ? undefined : true}>
                  <FiAlertCircle aria-hidden="true" />
                  {errors.email?.message ?? t('contact.emailRequired')}
                </FieldError>
              ) : null}
            </Field>
          </FormRow>

          <Field>
            <Label htmlFor="contact-message">{t('contact.messageLabel')}</Label>
            <Message
              {...messageRegistration}
              id="contact-message"
              placeholder={t('contact.messagePlaceholder')}
              disabled={isSending}
              onChange={handleFieldChange('message', messageRegistration.onChange)}
              aria-required="true"
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message?.message ? 'contact-message-error' : undefined}
            />
            {errors.message?.message || inlineFeedback ? (
              <FieldError id="contact-message-error" $hidden={!errors.message?.message} aria-hidden={errors.message?.message ? undefined : true}>
                <FiAlertCircle aria-hidden="true" />
                {errors.message?.message ?? t('contact.messageRequired')}
              </FieldError>
            ) : null}
          </Field>

          <div style={{ alignSelf: 'flex-end' }}>
            <SubmitButton type="submit" disabled={isSending}>
              {t(isSending ? 'contact.sending' : 'contact.submit')}
            </SubmitButton>
          </div>
        </ContactForm>

      {feedback && inlineFeedback
        ? createPortal(feedback, document.body)
        : feedback && feedbackRoot?.current ? createPortal(feedback, feedbackRoot.current) : feedback}
    </>
  );
};
