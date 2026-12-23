import { createElement } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, test } from 'vitest';
import { Seo } from './Seo';
import {
  getCanonicalUrl,
  normalizePath,
  NOT_FOUND_SEO,
  ROUTE_SEO,
  SITE_TITLE,
  SITE_URL,
} from './seoConfig';

const seoAt = (path: string) =>
  createElement(MemoryRouter, { initialEntries: [path], key: path }, createElement(Seo));

const metaContent = (attribute: 'name' | 'property', key: string) =>
  document.head.querySelector(`meta[${attribute}="${key}"]`)?.getAttribute('content');

const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href');

afterEach(() => {
  document.head
    .querySelectorAll('meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]')
    .forEach((element) => element.remove());
  document.title = '';
});

test.each([
  ['/', 'Matteo De Rinaldis | Senior Frontend Engineer', /Senior Frontend Engineer specialized in React, TypeScript/],
  ['/about', 'About | Matteo De Rinaldis', /frontend architecture and maintainable web applications/],
  ['/skills', 'Skills | Matteo De Rinaldis', /React, TypeScript, state management/],
  ['/projects', 'Projects | Matteo De Rinaldis', /professional and personal projects/],
  ['/contact', 'Contact | Matteo De Rinaldis', /frontend engineering opportunities/],
  ['/privacy-policy', 'Privacy Policy | Matteo De Rinaldis', /personal data, contact form submissions, analytics/],
] as const)('provides distinct document and social metadata for %s', (path, title, description) => {
  const seo = ROUTE_SEO[path];

  expect(seo.title).toBe(title);
  expect(seo.description).toMatch(description);
  expect(seo.socialDescription).toEqual(expect.any(String));
  expect(seo.socialDescription).not.toBe('');
  expect(seo.socialDescription).not.toBe(seo.description);
});

test('normalizes route casing and trailing slashes while preserving the root', () => {
  for (const [path, normalized] of [
    ['', '/'],
    ['/', '/'],
    ['////', '/'],
    ['/ABOUT///', '/about'],
    ['/Projects/', '/projects'],
    ['/privacy-policy', '/privacy-policy'],
    ['/missing/PAGE/', '/missing/page'],
  ]) {
    expect(normalizePath(path)).toBe(normalized);
  }
});

test('builds absolute canonical URLs with exactly one slash after the site URL', () => {
  expect(getCanonicalUrl('/')).toBe('https://matteoderinaldis.com/');
  expect(getCanonicalUrl('/about')).toBe(`${SITE_URL}/about`);
  expect(getCanonicalUrl('/privacy-policy')).toBe(`${SITE_URL}/privacy-policy`);
});

test('applies normalized known routes to the document and social metadata', () => {
  render(seoAt('/ABOUT///'));

  expect(document.title).toBe(ROUTE_SEO['/about'].title);
  expect(metaContent('name', 'description')).toBe(ROUTE_SEO['/about'].description);
  expect(metaContent('name', 'robots')).toBe('index, follow');
  expect(canonical()).toBe(`${SITE_URL}/about`);
  expect(metaContent('property', 'og:type')).toBe('website');
  expect(metaContent('property', 'og:url')).toBe(`${SITE_URL}/about`);
  expect(metaContent('property', 'og:title')).toBe(SITE_TITLE);
  expect(metaContent('property', 'og:description')).toBe(ROUTE_SEO['/about'].socialDescription);
  expect(metaContent('name', 'twitter:description')).toBe(ROUTE_SEO['/about'].socialDescription);
});

test('marks the home route as a profile and uses the root canonical URL', () => {
  render(seoAt('/'));

  expect(document.title).toBe(SITE_TITLE);
  expect(canonical()).toBe(`${SITE_URL}/`);
  expect(metaContent('property', 'og:type')).toBe('profile');
  expect(metaContent('property', 'og:url')).toBe(`${SITE_URL}/`);
});

test('falls back for unknown routes and removes a previous canonical URL', () => {
  const { rerender } = render(seoAt('/about'));
  expect(canonical()).toBe(`${SITE_URL}/about`);

  rerender(seoAt('/missing'));

  expect(document.title).toBe(NOT_FOUND_SEO.title);
  expect(document.title).toBe('Page Not Found | Matteo De Rinaldis');
  expect(metaContent('name', 'description')).toBe(NOT_FOUND_SEO.description);
  expect(metaContent('name', 'description')).toMatch(/requested page could not be found/);
  expect(metaContent('name', 'robots')).toBe('noindex, follow');
  expect(canonical()).toBeUndefined();
  expect(metaContent('property', 'og:type')).toBe('website');
  expect(metaContent('property', 'og:url')).toBe(`${SITE_URL}/`);
  expect(metaContent('property', 'og:description')).toBe(ROUTE_SEO['/'].socialDescription);
  expect(metaContent('name', 'twitter:description')).toBe(ROUTE_SEO['/'].socialDescription);
});
