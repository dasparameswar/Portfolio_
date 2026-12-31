/*
 * Every page of the site: its address, its title and description, and what to draw.
 * scripts/prerender.mjs writes one HTML file for each.
 */
import { cases } from './data/cases';

export const ORIGIN = 'https://parameswardas.netlify.app';

export const routes = [
  {
    path: '/',
    page: 'home',
    title: 'Parameswar Das, full-stack developer',
    description:
      'Full-stack developer in Hyderabad, open to freelance and contract work. Walk through the letters of his name to see what he has built.',
  },
  ...cases.map((c) => ({
    path: `/work/${c.slug}/`,
    page: 'project',
    slug: c.slug,
    title: `${c.name}, by Parameswar Das`,
    description: c.description,
  })),
];

export const notFound = {
  path: '/404',
  page: 'missing',
  title: 'Page not found, Parameswar Das',
  description: 'There’s no page at this address.',
  noindex: true,
};

const clean = (path) => (path.endsWith('/') ? path : `${path}/`).replace(/\/index\.html\/$/, '/');

export const findRoute = (path) => routes.find((r) => r.path === clean(path)) ?? notFound;
