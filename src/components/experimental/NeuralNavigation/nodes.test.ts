import { isValidElement } from 'react';
import { expect, test } from 'vitest';
import en from '../../../i18n/translations/en.json';
import it from '../../../i18n/translations/it.json';
import { ROUTE_SEO } from '../../../seo/seoConfig';
import { defaultNodes } from './nodes';

test('provides the four navigation sections in order with their destinations', () => {
  expect(defaultNodes.map(({ id, route }) => [id, route])).toEqual([
    ['about', '/about'],
    ['projects', '/projects'],
    ['skills', '/skills'],
    ['contact', '/contact'],
  ]);
});

test('uses unique identifiers and destinations that are configured application routes', () => {
  const ids = defaultNodes.map(({ id }) => id);
  const routes = defaultNodes.map(({ route }) => route);

  expect(ids.every((id) => /^[a-z0-9-]+$/.test(id))).toBe(true);
  expect(new Set(ids).size).toBe(ids.length);
  expect(new Set(routes).size).toBe(routes.length);

  for (const node of defaultNodes) {
    expect(node.route).toMatch(/^\/[a-z0-9-]+$/);
    expect(Object.keys(ROUTE_SEO)).toContain(node.route);
  }
});

test('supplies section content and fallback labels with translations in both languages', () => {
  for (const node of defaultNodes) {
    expect(isValidElement(node.content)).toBe(true);
    expect(node.label).toBeTruthy();
    expect(node.description).toBeTruthy();
    expect(node.labelKey).toBe(`navigation.${node.id}`);
    expect(node.descriptionKey).toEqual(expect.any(String));

    for (const dictionary of [en, it]) {
      expect(dictionary).toHaveProperty(node.labelKey ?? '', expect.any(String));
      expect(dictionary).toHaveProperty(node.descriptionKey ?? '', expect.any(String));
    }
  }
});
