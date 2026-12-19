import styled from 'styled-components';
import { useTranslation } from '../../../i18n';
import { Copy, SectionNumber } from './NeuralContent.styles';
import { NeuralSectionHeading as SectionHeading } from './NeuralNavigation.styles';

const chapters = [
  'whatIDo', 'frontend', 'architecture', 'delivery',
  'collaboration', 'ownership', 'problemSolving', 'growth',
] as const;

export const NeuralAbout = () => {
  const { t } = useTranslation();

  return (
    <div>
      {chapters.map((chapter, index) => (
        <ContentSection key={chapter}>
          <SectionHeading>
            <SectionNumber aria-hidden="true">{String(index + 1).padStart(2, '0')} / </SectionNumber>
            {t(`aboutProfessional.${chapter}Title`)}
          </SectionHeading>
          <Copy>{t(`aboutProfessional.${chapter}Text`)}</Copy>
        </ContentSection>
      ))}
    </div>
  );
};

const ContentSection = styled.section`
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  scroll-margin-top: 4rem;

  > p { text-align: justify; }
`;
