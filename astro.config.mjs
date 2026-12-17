import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// The date each blog post last changed (its "updated" or "date"), for <lastmod> in the sitemap.
// Only real dates go in: a lastmod that changes on every build would teach Google to ignore it.
const blogDates = {};
for (const lang of ['en', 'es']) {
  for (const file of readdirSync(`./src/content/blog/${lang}`).filter((f) => f.endsWith('.md'))) {
    const head = readFileSync(`./src/content/blog/${lang}/${file}`, 'utf8').split('\n---')[0];
    const date = (head.match(/^updated:\s*"?(\d{4}-\d{2}-\d{2})/m) || head.match(/^date:\s*"?(\d{4}-\d{2}-\d{2})/m) || [])[1];
    if (date) blogDates[`${lang === 'es' ? '/es' : ''}/blog/${file.replace(/\.md$/, '')}`] = date;
  }
}

// BASE_PATH is "/mexisol-world" while the site is served from GitHub Pages'
// project URL, and "/" once mexisol.world is connected.
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site: 'https://mexisol.world',
  base,
  trailingSlash: 'never',
  build: {
    format: 'file',
    inlineStylesheets: 'always',
  },
  integrations: [
    sitemap({
      // Error pages and the ads landing page (noindex) stay out of the sitemap.
      filter: (page) => !/\/(40[34]|jalisco-retreat)$/.test(page),
      serialize(item) {
        const date = blogDates[new URL(item.url).pathname.replace(/\/$/, '')];
        return date ? { ...item, lastmod: new Date(`${date}T12:00:00Z`).toISOString() } : item;
      },
    }),
  ],
  image: {
    responsiveStyles: false,
  },
});
