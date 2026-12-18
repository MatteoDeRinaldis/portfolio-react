import type { Language } from '../i18n';

export type SkillIcon =
  | 'frontend'
  | 'mobile'
  | 'ui'
  | 'tools'
  | 'devops'
  | 'testing'
  | 'design'
  | 'backend'
  | 'security'
  | 'methodologies';

export type SkillCategory = {
  title: string;
  icon: SkillIcon;
  items: string[];
};

export type ProjectExperience = {
  client: string;
  description: string;
  technologies: string[];
  isInternal?: boolean;
};

export type ProfessionalExperience = {
  company: string;
  location: string;
  period: string;
  projects: ProjectExperience[];
};

export type PersonalProject = Pick<ProjectExperience, 'client' | 'description' | 'technologies'>;

const practices = ['Agile', 'GitFlow', 'Waterfall'];

const skillCategoryDefinitions: { title: Record<Language, string>; icon: SkillIcon; items: string[] }[] = [
  {
    title: { en: 'Frontend Engineering', it: 'Ingegneria frontend' },
    icon: 'frontend',
    items: ['React', 'JavaScript', 'TypeScript', 'HTML5', 'CSS/SCSS/LESS', 'React Hook Form'],
  },
  {
    title: { en: 'State & Data', it: 'Stato e Dati' },
    icon: 'backend',
    items: ['Redux', 'Redux Toolkit', 'Redux-Saga', 'React Query', 'Axios', 'Supabase', 'MySQL', 'REST APIs'],
  },
  {
    title: { en: 'UI Systems', it: 'Sistemi UI' },
    icon: 'ui',
    items: ['Tailwind CSS', 'Bootstrap', 'Material UI', 'Ant Design', 'PixiJS', 'Figma', 'Zeplin', 'InVision'],
  },
  {
    title: { en: 'Tooling', it: 'Strumenti' },
    icon: 'tools',
    items: ['Vite', 'Webpack', 'npm/yarn', 'yalc', 'Git', 'GitHub', 'GitHub Copilot CLI', 'Storybook'],
  },
  {
    title: { en: 'Delivery & Collaboration', it: 'Delivery e collaborazione' },
    icon: 'devops',
    items: ['Azure DevOps', 'Bitbucket', 'CI/CD Pipelines', 'Jira', 'Confluence', 'ServiceNow', 'Swagger', ...practices],
  },
  {
    title: { en: 'Testing', it: 'Testing' },
    icon: 'testing',
    items: ['Vitest', 'Jest', 'React Testing Library', 'Cypress', 'BrowserStack'],
  },
  {
    title: { en: 'Quality & Security', it: 'Qualità e sicurezza' },
    icon: 'security',
    items: ['SonarQube', 'SonarCloud', 'Keycloak', 'Polaris', 'Black Duck', 'Veracode'],
  },
  {
    title: { en: 'Mobile', it: 'Mobile' },
    icon: 'mobile',
    items: ['React Native', 'Expo', 'EAS', 'React Navigation'],
  },
];

const italianSkillNames: Record<string, string> = {
  'REST APIs': 'API REST',
  'CI/CD Pipelines': 'Pipeline CI/CD',
};

const localizeSkillCategories = (language: Language): SkillCategory[] => skillCategoryDefinitions.map((category) => ({
  title: category.title[language],
  icon: category.icon,
  items: category.items.map((item) => language === 'it' ? italianSkillNames[item] ?? item : item),
}));

const skillCategoriesByLanguage: Record<Language, SkillCategory[]> = {
  en: localizeSkillCategories('en'),
  it: localizeSkillCategories('it'),
};

export const isTechnologyOrTool = (skill: string) => !practices.includes(skill);

const professionalExperiencesByLanguage: Record<Language, ProfessionalExperience[]> = {
  it: [
    {
      company: 'Codeway SA',
      location: 'Chiasso, CH',
      period: '09/2022 - 09/2026',
      projects: [
        {
          client: 'Sisal',
          description:
            'Manutenzione ed evoluzione di applicazioni per lotterie online distribuite su oltre 30 repository. Traduzione dei requisiti business e UI/UX in componenti React riutilizzabili e funzionalità frontend, integrazione di REST API e cura della coerenza tra codebase. Risoluzione di problemi complessi e miglioramento delle piattaforme.',
          technologies: ['JavaScript', 'React', 'TypeScript', 'CSS', 'SCSS', 'Git', 'Webpack', 'GitHub Copilot CLI'],
        },
        {
          client: 'Gimac',
          description:
            'Definizione dell’architettura frontend e della struttura repository per una piattaforma back-office. Sviluppo end-to-end di componenti riutilizzabili e funzionalità business, integrazione di REST API e manutenzione evolutiva. Gestione autonoma delle attività dalla configurazione iniziale all’evoluzione della piattaforma.',
          technologies: ['JavaScript', 'React', 'Axios', 'SCSS', 'Git'],
        },
        {
          client: 'Bip',
          description:
            'Progettazione delle fondamenta frontend di una piattaforma gestionale per uno studio legale internazionale. Definizione della struttura di progetto e sviluppo di componenti riutilizzabili e flussi business. Gestione autonoma di implementazione frontend, integrazione delle API backend e manutenzione della soluzione.',
          technologies: ['TypeScript', 'React', 'Axios', 'SCSS', 'Git'],
        },
        {
          client: 'Accenture',
          description:
            'Gestione della shared component library e del livello d’integrazione tra i moduli di una piattaforma gestionale industriale. Sviluppo di funzionalità business e mantenimento della coerenza tra le integrazioni. Nel ruolo di Security Champion, gestione end-to-end di test e rilasci negli ambienti di sviluppo e test.',
          technologies: [
            'JavaScript',
            'React',
            'React Query',
            'Redux',
            'Axios',
            'Storybook',
            'Azure DevOps',
            'Keycloak',
            'Jest',
            'Cypress',
            'Black Duck',
            'Polaris',
            'Figma',
            'SCSS',
            'Git',
            'Swagger',
          ],
        },
      ],
    },
    {
      company: 'iTuna / WebScience',
      location: 'Milano, IT',
      period: '11/2020 - 09/2022',
      projects: [
        {
          client: 'Fabrick',
          description:
            'Sviluppo e personalizzazione di componenti frontend riutilizzabili per applicazioni bancarie. Integrazione con le API backend e adattamento di componenti UI dinamici ai requisiti di business. Cura della coerenza con i pattern esistenti e manutenzione delle funzionalità nelle diverse aree dell’applicazione.',
          technologies: ['TypeScript', 'React', 'Less', 'Storybook', 'IntelliJ'],
        },
        {
          client: 'Bugnion',
          description:
            'Sviluppo di funzionalità business e componenti UI riutilizzabili in un’architettura micro-frontend per una piattaforma di gestione brevetti. Implementazione della logica applicativa e della gestione dello stato, con integrazione delle API backend. Cura della coerenza tra i moduli e manutenzione delle funzionalità esistenti.',
          technologies: ['TypeScript', 'React', 'Piral', 'Redux-Saga', 'Tailwind CSS', 'SCSS'],
        },
        {
          client: 'Roche',
          description:
            'Sviluppo di funzionalità frontend interattive e strumenti di visualizzazione dati per una piattaforma di presentazione farmaceutica. Implementazione della logica applicativa, di calcoli basati su Excel e grafici dinamici. Manutenzione dei componenti e cura della fruibilità dei contenuti nelle presentazioni.',
          technologies: ['JavaScript', 'jQuery', 'React', 'HTML', 'CSS', 'SCSS', 'Apache ECharts'],
        },
      ],
    },
    {
      company: 'Cathedra Srl',
      location: 'Seregno, IT',
      period: '04/2019 - 11/2020',
      projects: [
        {
          client: 'Faber System',
          description:
            'Sviluppo e manutenzione autonoma di una piattaforma gestionale basata su un’architettura frontend atomica e una libreria di componenti custom. Realizzazione di componenti riutilizzabili, gestione dello stato e logica di business, con attenzione alla coerenza e all’evoluzione delle funzionalità.',
          technologies: ['TypeScript', 'React', 'Redux-Saga', 'SCSS'],
        },
        {
          client: 'Gitto',
          description:
            'Sviluppo e manutenzione autonoma di una piattaforma dinamica per la generazione di contratti personalizzati. Implementazione di flussi configurabili e funzionalità di business, gestione dello stato e aggiornamento dei componenti riutilizzabili, garantendo coerenza e affidabilità nel processo di creazione.',
          technologies: ['TypeScript', 'React', 'Redux-Saga', 'SCSS'],
        },
        {
          client: 'Enigaseluce',
          description:
            'Riprogettazione dei flussi frontend per la sottoscrizione di contratti e sviluppo di interfacce responsive. Integrazione della logica di business e miglioramento della compatibilità cross-browser. Gestione degli ambienti e degli strumenti di progetto, con manutenzione e verifica delle funzionalità.',
          technologies: ['React', 'Redux', 'JavaScript', 'CSS', 'Less', 'Sass', 'SCSS'],
        },
        {
          client: 'Fimelato',
          description:
            'Sviluppo e manutenzione di interfacce web responsive per diversi dispositivi e browser. Realizzazione di componenti UI riutilizzabili e verifica della corretta visualizzazione dei contenuti. Cura della coerenza funzionale e supporto agli aggiornamenti e alla manutenzione delle pagine esistenti.',
          technologies: ['DNN', 'Bootstrap', 'HTML', 'CSS'],
        },
      ],
    },
    {
      company: 'Ant Srl',
      location: 'Milano, IT',
      period: '01/2019 - 04/2019',
      projects: [
        {
          client: 'Java Junior Developer',
          isInternal: true,
          description:
            'Sviluppo e manutenzione di applicazioni Java interne, con implementazione di funzionalità backend e frontend, integrazioni database e correzioni di bug. Acquisizione di esperienza pratica nello sviluppo object-oriented.',
          technologies: [
            'Java',
            'Spring MVC',
            'JDBC',
            'DAO',
            'MVC',
            'design patterns',
            'XML',
            'UML',
            'JPA',
            'JavaScript',
            'jQuery',
            'Ajax',
            'HTML',
            'CSS',
            'MySQL',
            'PHP',
            'Unity',
            'C#',
          ],
        },
      ],
    },
  ],
  en: [
    {
      company: 'Codeway SA',
      location: 'Chiasso, CH',
      period: '09/2022 - 09/2026',
      projects: [
        {
          client: 'Sisal',
          description:
            'Maintained and evolved enterprise online lottery applications across 30+ repositories. Translated business and UI/UX requirements into reusable React components and frontend features, integrated REST APIs, and ensured consistency across codebases. Resolved complex frontend issues and continuously improved the existing platforms.',
          technologies: ['JavaScript', 'React', 'TypeScript', 'CSS', 'SCSS', 'Git', 'Webpack', 'GitHub Copilot CLI'],
        },
        {
          client: 'Gimac',
          description:
            'Defined the frontend architecture and repository structure for a back-office management platform. Owned end-to-end frontend development, building reusable components and business features, integrating REST APIs, and maintaining the application. Managed the work independently from the initial setup through ongoing platform improvements.',
          technologies: ['JavaScript', 'React', 'Axios', 'SCSS', 'Git'],
        },
        {
          client: 'Bip',
          description:
            'Designed the frontend foundation of a management platform for an international law firm. Defined the project structure and developed reusable components and business workflows. Independently delivered the frontend and backend API integrations, supporting the platform from its architectural setup through ongoing evolution.',
          technologies: ['TypeScript', 'React', 'Axios', 'SCSS', 'Git'],
        },
        {
          client: 'Accenture',
          description:
            'Managed the shared component library and integration layer connecting modules of an industrial platform. Developed business features and kept integrations consistent. As Security Champion, handled end-to-end testing and releases across development and test environments, supporting solution quality and security.',
          technologies: [
            'JavaScript',
            'React',
            'React Query',
            'Redux',
            'Axios',
            'Storybook',
            'Azure DevOps',
            'Keycloak',
            'Jest',
            'Cypress',
            'Black Duck',
            'Polaris',
            'Figma',
            'SCSS',
            'Git',
            'Swagger',
          ],
        },
      ],
    },
    {
      company: 'iTuna / WebScience',
      location: 'Milan, IT',
      period: '11/2020 - 09/2022',
      projects: [
        {
          client: 'Fabrick',
          description:
            'Developed and customized reusable frontend components for banking applications. Integrated backend APIs and adapted dynamic UI components to business requirements. Maintained consistency with existing patterns and supported features across the application, including ongoing improvements and maintenance.',
          technologies: ['TypeScript', 'React', 'Less', 'Storybook', 'IntelliJ'],
        },
        {
          client: 'Bugnion',
          description:
            'Developed business features and reusable UI components within a micro-frontend architecture for a patent management platform. Implemented application logic and state management, integrated backend APIs, and maintained consistency across modules while supporting existing functionality.',
          technologies: ['TypeScript', 'React', 'Piral', 'Redux-Saga', 'Tailwind CSS', 'SCSS'],
        },
        {
          client: 'Roche',
          description:
            'Developed interactive frontend features and data visualization for a pharmaceutical presentation platform. Implemented application logic, Excel-based calculations, and dynamic charts. Maintained components and improved how content was presented and accessed throughout the platform.',
          technologies: ['JavaScript', 'jQuery', 'React', 'HTML', 'CSS', 'SCSS', 'Apache ECharts'],
        },
      ],
    },
    {
      company: 'Cathedra Srl',
      location: 'Seregno, IT',
      period: '04/2019 - 11/2020',
      projects: [
        {
          client: 'Faber System',
          description:
            'Independently developed and maintained a management platform built on an atomic frontend architecture and custom component library. Created reusable components, state management, and business logic, while keeping features consistent and supporting the platform’s ongoing evolution.',
          technologies: ['TypeScript', 'React', 'Redux-Saga', 'SCSS'],
        },
        {
          client: 'Gitto',
          description:
            'Independently developed and maintained a dynamic platform for generating customized contracts. Implemented configurable workflows and business features, managed application state, and updated reusable components to keep the contract creation process consistent and reliable.',
          technologies: ['TypeScript', 'React', 'Redux-Saga', 'SCSS'],
        },
        {
          client: 'Enigaseluce',
          description:
            'Redesigned frontend workflows for customer contract subscriptions and developed responsive interfaces. Integrated business logic and improved cross-browser compatibility. Managed development environments and project tooling while maintaining and verifying application features.',
          technologies: ['React', 'Redux', 'JavaScript', 'CSS', 'Less', 'Sass', 'SCSS'],
        },
        {
          client: 'Fimelato',
          description:
            'Developed and maintained responsive web interfaces for different devices. Implemented reusable UI components and verified that content displayed correctly. Ensured consistent functionality across browsers and supported the ongoing improvement of existing pages.',
          technologies: ['DNN', 'Bootstrap', 'HTML', 'CSS'],
        },
      ],
    },
    {
      company: 'Ant Srl',
      location: 'Milan, IT',
      period: '01/2019 - 04/2019',
      projects: [
        {
          client: 'Java Junior Developer',
          isInternal: true,
          description:
            'Developed and maintained internal Java applications, implementing backend and frontend functionality, database integrations, and bug fixes. Gained practical experience with object-oriented development.',
          technologies: [
            'Java',
            'Spring MVC',
            'JDBC',
            'DAO',
            'MVC',
            'design patterns',
            'XML',
            'UML',
            'JPA',
            'JavaScript',
            'jQuery',
            'Ajax',
            'HTML',
            'CSS',
            'MySQL',
            'PHP',
            'Unity',
            'C#',
          ],
        },
      ],
    },
  ],
};

const personalProjectTechnologies = {
  Kakebo: ['React Native', 'Expo', 'TypeScript'],
  'SOS - Safe Outdoor Signal': ['React Native', 'Expo', 'TypeScript'],
  Bugshot: ['React Native', 'Expo', 'TypeScript'],
  'BioHug Podcast': ['React', 'JavaScript', 'Supabase'],
};

const personalProjectsByLanguage: Record<Language, PersonalProject[]> = {
  it: ([
    ['Kakebo', "Un'app per le finanze personali ispirata al metodo Kakebo. Gestisce profili, entrate, uscite e categorie, con report mensili e annuali e backup locali."],
    ['SOS - Safe Outdoor Signal', "Un'app per le emergenze utilizzabile offline. Consente di avviare chiamate o SMS a un contatto selezionato, includendo se necessario le coordinate GPS per comunicare rapidamente la posizione."],
    ['Bugshot', 'Un gioco arcade mobile minimalista in cui eliminare gli insetti ostili, evitare quelli innocui e superare livelli sempre più difficili con velocità e precisione.'],
    ['BioHug Podcast', "Un'app di supporto alle registrazioni del podcast BioHug, con parole animate e contenuti visivi su etimologia, scienza e citazioni, gestiti tramite Supabase."],
  ] satisfies [keyof typeof personalProjectTechnologies, string][]).map(([client, description]) => ({
    client,
    description,
    technologies: personalProjectTechnologies[client],
  })),
  en: ([
    ['Kakebo', 'A personal finance app inspired by the Kakebo method. It tracks profiles, income, expenses and categories, with monthly and yearly reports and local backups.'],
    ['SOS - Safe Outdoor Signal', 'An offline emergency app for initiating calls or SMS messages to a selected contact, with the option to include GPS coordinates when needed to quickly share their location.'],
    ['Bugshot', 'A minimalist mobile arcade game where players eliminate hostile bugs, avoid harmless ones and tackle increasingly difficult levels with speed and precision.'],
    ['BioHug Podcast', 'A companion app for BioHug podcast recordings, displaying animated keywords and visual content about etymology, science and quotations, managed through Supabase.'],
  ] satisfies [keyof typeof personalProjectTechnologies, string][]).map(([client, description]) => ({
    client,
    description,
    technologies: personalProjectTechnologies[client],
  })),
};

export const skillCategories = skillCategoriesByLanguage.it;
export const professionalExperiences = professionalExperiencesByLanguage.it;

export const getLocalizedSkillCategories = (language: Language) => skillCategoriesByLanguage[language];
export const getLocalizedProfessionalExperiences = (language: Language) => professionalExperiencesByLanguage[language];
export const getLocalizedPersonalProjects = (language: Language) => personalProjectsByLanguage[language];

// Curated industry totals were supplied separately from the project records.
export const professionalIndustryBreakdown = [
  { industry: 'lottery', count: 1 },
  { industry: 'banking', count: 1 },
  { industry: 'legal', count: 2 },
  { industry: 'energy', count: 1 },
  { industry: 'industrial', count: 2 },
  { industry: 'pharma', count: 1 },
  { industry: 'internal', count: 3 },
  { industry: 'fashion', count: 1 },
] as const;

export type EmploymentTimelineEntry = {
  company: string;
  period: string;
  startMonth: number;
  endMonth: number;
};

export type PortfolioStatistics = {
  professionalExperienceYears: number;
  professionalProjectCount: number;
  personalProjectCount: number;
  portfolioEntryCount: number;
  skillTechnologyCount: number;
  skillCategoryCount: number;
  soloFrontendProjectCount: number;
  estimatedProfessionalRepositoryCount: number;
  publicGithubRepositoryCount: number;
  directCollaboratorsPerAssignment: { min: number; max: number };
  industries: readonly string[];
  skillCategories: ReturnType<typeof getLocalizedSkillCategories>;
  employmentTimeline: EmploymentTimelineEntry[];
  careerStartMonth: number;
  careerEndMonth: number;
};

const curatedPortfolioStatistics = {
  soloFrontendProjectCount: 5,
  estimatedProfessionalRepositoryCount: 58,
  publicGithubRepositoryCount: 3,
  directCollaboratorsPerAssignment: { min: 2, max: 16 },
  industries: {
    en: [
      'Banking & Fintech',
      'Legal & IP',
      'Manufacturing',
      'Fashion',
      'Lottery & Gaming',
      'Energy',
      'Pharmaceuticals',
      'Software & IT Services',
    ],
    it: [
      'Banche e Fintech',
      'Legale e proprietà intellettuale',
      'Manifatturiero',
      'Moda',
      'Lotterie e gaming',
      'Energia',
      'Farmaceutico',
      'Software e servizi IT',
    ],
  } satisfies Record<Language, readonly string[]>,
};

export const getPortfolioStatistics = (language: Language): PortfolioStatistics => {
  const experiences = getLocalizedProfessionalExperiences(language);
  const personalProjects = getLocalizedPersonalProjects(language);
  const skillCategories = getLocalizedSkillCategories(language);
  const employmentTimeline = experiences.flatMap(({ company, period }) => {
    const dates = period.match(/\d{2}\/\d{4}/g);
    const [startDate, endDate] = dates ?? [];
    if (!startDate || !endDate) return [];

    const toMonth = (date: string) => {
      const [month, year] = date.split('/').map(Number);
      return year * 12 + month - 1;
    };

    return [{ company, period, startMonth: toMonth(startDate), endMonth: toMonth(endDate) }];
  }).sort((a, b) => a.startMonth - b.startMonth);
  const careerStartMonth = employmentTimeline.length
    ? Math.min(...employmentTimeline.map(({ startMonth }) => startMonth))
    : 0;
  const careerEndMonth = employmentTimeline.length
    ? Math.max(...employmentTimeline.map(({ endMonth }) => endMonth))
    : careerStartMonth;
  const professionalProjectCount = experiences.reduce(
    (count, experience) => count + experience.projects.length,
    0,
  );
  const personalProjectCount = personalProjects.length;
  const skillTechnologyCount = skillCategories.reduce(
    (count, category) => count + category.items.length,
    0,
  );

  return {
    professionalExperienceYears: Math.round((careerEndMonth - careerStartMonth) / 12),
    professionalProjectCount,
    personalProjectCount,
    portfolioEntryCount: professionalProjectCount + personalProjectCount,
    skillTechnologyCount,
    skillCategoryCount: skillCategories.length,
    ...curatedPortfolioStatistics,
    industries: curatedPortfolioStatistics.industries[language],
    skillCategories,
    employmentTimeline,
    careerStartMonth,
    careerEndMonth,
  };
};
