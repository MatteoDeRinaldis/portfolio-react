import type { IconType } from 'react-icons';
import {
  SiAxios,
  SiCss,
  SiCypress,
  SiGit,
  SiGithub,
  SiGithubcopilot,
  SiHtml5,
  SiJavascript,
  SiJest,
  SiJira,
  SiMui,
  SiNpm,
  SiPostman,
  SiReact,
  SiRedux,
  SiStorybook,
  SiTailwindcss,
  SiTypescript,
  SiWebpack,
} from 'react-icons/si';
import { VscAzureDevops } from 'react-icons/vsc';

export type OrbitTechnology = {
  name: string;
  Icon: IconType;
  documentationUrl: string;
};

export const frontendTechnologies: OrbitTechnology[] = [
  { name: 'React', Icon: SiReact, documentationUrl: 'https://react.dev/' },
  { name: 'TypeScript', Icon: SiTypescript, documentationUrl: 'https://www.typescriptlang.org/docs/' },
  { name: 'JavaScript', Icon: SiJavascript, documentationUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  { name: 'HTML5', Icon: SiHtml5, documentationUrl: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
  { name: 'CSS3', Icon: SiCss, documentationUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
  { name: 'Redux', Icon: SiRedux, documentationUrl: 'https://redux.js.org/' },
  { name: 'Axios', Icon: SiAxios, documentationUrl: 'https://axios-http.com/docs/intro' },
  { name: 'Tailwind CSS', Icon: SiTailwindcss, documentationUrl: 'https://tailwindcss.com/docs' },
  { name: 'Material UI', Icon: SiMui, documentationUrl: 'https://mui.com/material-ui/getting-started/' },
  { name: 'Storybook', Icon: SiStorybook, documentationUrl: 'https://storybook.js.org/docs' },
];

export const engineerTechnologies: OrbitTechnology[] = [
  { name: 'Git', Icon: SiGit, documentationUrl: 'https://git-scm.com/doc' },
  { name: 'GitHub', Icon: SiGithub, documentationUrl: 'https://docs.github.com/' },
  { name: 'npm', Icon: SiNpm, documentationUrl: 'https://docs.npmjs.com/' },
  { name: 'Webpack', Icon: SiWebpack, documentationUrl: 'https://webpack.js.org/concepts/' },
  { name: 'REST APIs', Icon: SiPostman, documentationUrl: 'https://www.postman.com/api-platform/api-client/' },
  { name: 'Jest', Icon: SiJest, documentationUrl: 'https://jestjs.io/docs/getting-started' },
  { name: 'Cypress', Icon: SiCypress, documentationUrl: 'https://docs.cypress.io/' },
  { name: 'Azure DevOps', Icon: VscAzureDevops, documentationUrl: 'https://learn.microsoft.com/en-us/azure/devops/' },
  { name: 'Jira', Icon: SiJira, documentationUrl: 'https://www.atlassian.com/software/jira' },
  { name: 'GitHub Copilot', Icon: SiGithubcopilot, documentationUrl: 'https://github.com/features/copilot/cli' },
];
