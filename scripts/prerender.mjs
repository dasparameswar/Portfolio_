/*
 * The last step of `npm run build`. Vite has made dist/index.html as a template and dist-ssr/
 * with the same components for Node. This draws every page into its own HTML file, so the site
 * can be read before (and without) any script, and each page has its own title and share card.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ORIGIN as HOME, notFound, person, render, routes } from '../dist-ssr/entry-server.js';

// A design being tried out at its own address: SITE_ORIGIN=https://… npm run build. Search engines are asked to skip it.
const ORIGIN = process.env.SITE_ORIGIN || HOME;
const trial = ORIGIN !== HOME;

const DIST = 'dist';
const template = readFileSync(join(DIST, 'index.html'), 'utf8');

const esc = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const meta = (key, name, content) => `<meta ${key}="${name}" content="${esc(content)}" />`;

const about = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: person.name,
  url: `${ORIGIN}/`,
  jobTitle: person.role,
  address: { '@type': 'PostalAddress', addressLocality: 'Hyderabad', addressCountry: 'IN' },
  knowsLanguage: person.languages,
  sameAs: [person.github, person.linkedin],
};

function head(route) {
  const lines = [`<title>${esc(route.title)}</title>`, meta('name', 'description', route.description)];
  if (trial) lines.push(meta('name', 'robots', 'noindex'));
  if (route.noindex) return [...lines, meta('name', 'robots', 'noindex')].join('\n    ');
  const url = ORIGIN + route.path;
  const picture = 'Three letters as tall as buildings, D, A and S, standing in the sea at dusk, with a lit door in the D. Beside them: Parameswar Das, full-stack developer. My work is inside.';
  return [
    ...lines,
    `<link rel="canonical" href="${url}" />`,
    meta('property', 'og:type', route.page === 'project' ? 'article' : 'website'),
    meta('property', 'og:site_name', person.name),
    meta('property', 'og:url', url),
    meta('property', 'og:title', route.title),
    meta('property', 'og:description', route.description),
    meta('property', 'og:image', `${ORIGIN}/social/og-image-1200x630.png`),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', picture),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:image', `${ORIGIN}/social/twitter-card-1200x600.png`),
    meta('name', 'twitter:image:alt', picture),
    ...(route.page === 'home' ? [`<script type="application/ld+json">${JSON.stringify(about).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ');
}

/* Replacements are functions, so a "$" in the text is only ever a dollar sign. */
function page(route) {
  const html = template.replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head(route)).replace('<!--app-->', () => render(route));
  if (html.includes('<!--app-->') || html.includes('<!--head-->')) throw new Error(`index.html has lost a marker (${route.path})`);
  return html;
}

function write(file, text) {
  const to = join(DIST, file);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, text);
  console.log(`${file.padEnd(30)} ${(Buffer.byteLength(text) / 1024).toFixed(1)} KB`);
}

for (const route of routes) write(join(route.path.slice(1), 'index.html'), page(route));
write('404.html', page(notFound));
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>${ORIGIN}${r.path}</loc></url>`)
    .join('\n')}\n</urlset>\n`
);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);

rmSync('dist-ssr', { recursive: true, force: true });
