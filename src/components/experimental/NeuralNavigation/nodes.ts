import type { ReactNode } from 'react';

export type NeuralNode = {
  id: string;
  label: string;
  description: string;
  content: ReactNode;
  route?: string;
};

export const defaultNodes: readonly NeuralNode[] = [
  {
    id: 'about',
    label: 'About',
    description: 'The person behind the code.',
    content: 'Frontend engineer, film enthusiast and curious problem solver. I care about building things that make sense and last.',
  },
  {
    id: 'projects',
    label: 'Projects',
    description: 'Ideas, built for the real world.',
    content: 'A selection of professional work and personal experiments, from established platforms to new products.',
  },
  {
    id: 'skills',
    label: 'Skills',
    description: 'Tools with a purpose.',
    content: 'React, TypeScript and a thoughtful approach to architecture, interfaces, testing and collaboration.',
  },
  {
    id: 'contact',
    label: 'Contact',
    description: "Let's make a connection.",
    content: 'Have an idea, an opportunity or a question? Start a conversation and see where it leads.',
  },
];
