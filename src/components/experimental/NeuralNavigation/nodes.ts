import { createElement, type ReactNode } from 'react';
import { NeuralAbout, NeuralContact, NeuralSkills } from './NeuralContent';
import { NeuralProjects } from './NeuralProjects';

export type NeuralNode = {
  id: string;
  label: string;
  labelKey?: string;
  description: ReactNode;
  descriptionKey?: string;
  content: ReactNode;
  route?: string;
  wideContent?: boolean;
};

export const defaultNodes: readonly NeuralNode[] = [
  {
    id: 'about',
    label: 'About',
    labelKey: 'navigation.about',
    description: 'About',
    descriptionKey: 'pages.aboutTitle',
    content: createElement(NeuralAbout),
    route: '/about',
    wideContent: true,
  },
  {
    id: 'projects',
    label: 'Projects',
    labelKey: 'navigation.projects',
    description: 'Projects',
    descriptionKey: 'projects.title',
    content: createElement(NeuralProjects),
    route: '/projects',
    wideContent: true,
  },
  {
    id: 'skills',
    label: 'Skills',
    labelKey: 'navigation.skills',
    description: 'Skills',
    descriptionKey: 'skills.title',
    content: createElement(NeuralSkills),
    route: '/skills',
    wideContent: true,
  },
  {
    id: 'contact',
    label: 'Contact',
    labelKey: 'navigation.contact',
    description: 'Contact',
    descriptionKey: 'pages.contactTitle',
    content: createElement(NeuralContact),
    route: '/contact',
    wideContent: true,
  },
];
