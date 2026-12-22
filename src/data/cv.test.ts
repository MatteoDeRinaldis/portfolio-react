import { expect, test } from 'vitest';
import { getLocalizedPersonalProjects, getLocalizedSkillCategories } from './cv';

test.each(['en', 'it'] as const)('personal badges match the skills catalog in %s', (language) => {
  const projects = getLocalizedPersonalProjects(language);
  const skills = new Set(getLocalizedSkillCategories(language).flatMap((category) => category.items));

  expect(projects.map(({ client, technologies }) => [client, technologies])).toEqual([
    ['Kakebo', ['React Native', 'Expo', 'TypeScript']],
    ['SOS - Safe Outdoor Signal', ['React Native', 'Expo', 'TypeScript']],
    ['Bugshot', ['React Native', 'Expo', 'TypeScript']],
    ['BioHug Podcast', ['React', 'JavaScript', 'Supabase']],
  ]);
  projects.flatMap((project) => project.technologies).forEach((technology) => {
    expect(skills.has(technology)).toBe(true);
  });
});
