// Before launch: block every crawler. At launch set "launched": true in src/data/site.json.
// Search engines and AI assistants are all welcome: the AI crawlers are named one by one because
// several of them only read the site when a rule names them.
import type { APIRoute } from 'astro';
import site from '../data/site.json';

const aiBots = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', // ChatGPT: training, search index, live browsing
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'Meta-ExternalAgent', 'DuckAssistBot', 'MistralAI-User',
];

export const GET: APIRoute = () => {
  const body = site.launched
    ? `User-agent: *\nAllow: /\n\n${aiBots.map((b) => `User-agent: ${b}`).join('\n')}\nAllow: /\n\nSitemap: ${site.url}/sitemap-index.xml\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
