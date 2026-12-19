import React, { ElementType, FC } from 'react';
import styled from 'styled-components';
import {
  FiCheckCircle,
  FiCompass,
  FiDatabase,
  FiGitBranch,
  FiGrid,
  FiMonitor,
  FiPenTool,
  FiShield,
  FiSmartphone,
  FiTool,
} from 'react-icons/fi';
import type { SkillCategory, SkillIcon } from '../../data/cv';

const skillIcons: Record<SkillIcon, ElementType> = {
  frontend: FiMonitor,
  mobile: FiSmartphone,
  ui: FiGrid,
  tools: FiTool,
  devops: FiGitBranch,
  testing: FiCheckCircle,
  design: FiPenTool,
  backend: FiDatabase,
  security: FiShield,
  methodologies: FiCompass,
};

export const SkillCard: FC<{ skill: SkillCategory; isHighlighted?: boolean }> = ({ skill, isHighlighted = false }) => {
  const SkillIcon = skillIcons[skill.icon];

  return (
    <SkillCardWrapper $isHighlighted={isHighlighted}>
      <SkillCardHeader>
        <CardIcon>
          <SkillIcon aria-hidden="true" />
        </CardIcon>
        <SkillCardTitle>{skill.title}</SkillCardTitle>
      </SkillCardHeader>
      <SkillList>
        {skill.items.map((item) => (
          <SkillItem key={item}>{item}</SkillItem>
        ))}
      </SkillList>
    </SkillCardWrapper>
  );
};

const SkillCardWrapper = styled.article<{ $isHighlighted: boolean }>`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 15rem;
  padding: ${({ theme }) => theme.spacing[6]};
  border: 1px solid ${({ theme, $isHighlighted }) =>
    $isHighlighted
      ? theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.86)' : 'rgba(17, 17, 17, 0.62)'
      : theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  background-color: ${({ theme }) => (theme.mode === 'dark' ? 'rgba(23, 23, 23, 0.35)' : 'rgba(255, 255, 255, 0.35)')};
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: ${({ theme }) => theme.shadows.sm};
  transition: all ${({ theme }) => theme.transitions.base};

  &:hover {
    border-color: ${({ theme }) => theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.86)' : 'rgba(17, 17, 17, 0.62)'};
    transform: translateY(-3px);
  }
`;

const SkillCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => `${theme.spacing[2]} ${theme.spacing[3]}`};
  margin-bottom: ${({ theme }) => theme.spacing[8]};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background-color: ${({ theme }) => (theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)')};
`;

const CardIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;

  width: 2rem;
  height: 2rem;

  color: ${({ theme }) => theme.colors.primary};

  svg {
    font-size: ${({ theme }) => theme.fontSizes.xl};
  }
`;

const SkillCardTitle = styled.h4`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.base};
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

const SkillList = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 2.75rem;
  gap: ${({ theme }) => theme.spacing[2]};
`;

const SkillItem = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: ${({ theme }) => `${theme.spacing[1]} ${theme.spacing[2]}`};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background-color: ${({ theme }) => (theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)')};
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  letter-spacing: 0.02em;
  line-height: 1.2;
  text-align: center;
  overflow-wrap: anywhere;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.primary};
  }
`;
