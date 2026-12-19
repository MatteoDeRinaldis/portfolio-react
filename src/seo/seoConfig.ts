export const SITE_URL = 'https://matteoderinaldis.com';
export const SITE_NAME = 'Matteo De Rinaldis';
export const SOCIAL_IMAGE = `${SITE_URL}/og-image.jpg`;
export const SOCIAL_IMAGE_WIDTH = '1200';
export const SOCIAL_IMAGE_HEIGHT = '630';
export const SOCIAL_IMAGE_ALT = 'Matteo De Rinaldis - Senior Frontend Engineer';

export interface RouteSeo {
  title: string;
  description: string;
  socialDescription?: string;
}

export const SITE_TITLE = 'Matteo De Rinaldis | Senior Frontend Engineer';

export const ROUTE_SEO: Record<string, RouteSeo> = {
  '/': {
    title: SITE_TITLE,
    description:
      'Matteo De Rinaldis - Senior Frontend Engineer specialized in React, TypeScript and modern web applications. Portfolio of frontend engineering and software engineering work.',
    socialDescription:
      'Matteo De Rinaldis - Senior Frontend Engineer specialized in React, TypeScript and modern web applications.',
  },
  '/about': {
    title: 'About | Matteo De Rinaldis',
    description:
      'Learn about Matteo De Rinaldis, a Senior Frontend Engineer focused on React, TypeScript, frontend architecture and maintainable web applications.',
    socialDescription:
      'About Matteo De Rinaldis, Senior Frontend Engineer focused on React, TypeScript and maintainable web applications.',
  },
  '/skills': {
    title: 'Skills | Matteo De Rinaldis',
    description:
      'Explore the skills of Matteo De Rinaldis in React, TypeScript, state management, UI systems, testing and modern web development.',
    socialDescription:
      'Technical skills of Matteo De Rinaldis across React, TypeScript, frontend engineering, testing and modern web development.',
  },
  '/projects': {
    title: 'Projects | Matteo De Rinaldis',
    description:
      'Explore professional and personal projects by Matteo De Rinaldis, a Senior Frontend Engineer working with React, TypeScript and modern web technologies.',
    socialDescription:
      'Projects and professional experience of Matteo De Rinaldis as a Senior Frontend Engineer.',
  },
  '/contact': {
    title: 'Contact | Matteo De Rinaldis',
    description:
      'Contact Matteo De Rinaldis about frontend engineering opportunities, React and TypeScript projects, or professional collaborations.',
    socialDescription:
      'Contact Matteo De Rinaldis, Senior Frontend Engineer.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Matteo De Rinaldis',
    description:
      'Read how Matteo De Rinaldis handles personal data, contact form submissions, analytics and third-party services on this portfolio website.',
    socialDescription:
      'Privacy policy of the Matteo De Rinaldis portfolio website.',
  },
};

export const NOT_FOUND_SEO: RouteSeo = {
  title: 'Page Not Found | Matteo De Rinaldis',
  description: 'The requested page could not be found on the portfolio website of Matteo De Rinaldis.',
  socialDescription: ROUTE_SEO['/'].socialDescription,
};

export const normalizePath = (pathname: string): string => {
  const trimmed = pathname.replace(/\/+$/, '').toLowerCase();
  return trimmed === '' ? '/' : trimmed;
};

export const getCanonicalUrl = (path: string): string => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);
