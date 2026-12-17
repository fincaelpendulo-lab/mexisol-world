// Refreshes the guest testimonial videos shown on /testimonials from the MexiSol World YouTube
// channel: writes src/data/testimonial-videos.json and saves each thumbnail as
// src/assets/photos/yt-<id>.jpg. Run it when new testimonials are published:
//   node scripts/testimonial-videos.mjs
import { writeFileSync, existsSync, readFileSync } from 'node:fs';

const CHANNEL = 'https://www.youtube.com/@mexisolworld/videos';
const headers = { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en' };
const dataFile = new URL('../src/data/testimonial-videos.json', import.meta.url);
const known = existsSync(dataFile) ? Object.fromEntries(JSON.parse(readFileSync(dataFile, 'utf8')).map((v) => [v.id, v])) : {};

const page = await (await fetch(CHANNEL, { headers })).text();
const data = JSON.parse(page.match(/var ytInitialData = (\{.*?\});<\/script>/s)[1]);
const found = [];
(function walk(o) {
  if (Array.isArray(o)) return o.forEach(walk);
  if (!o || typeof o !== 'object') return;
  if (o.lockupViewModel?.contentId) found.push({ id: o.lockupViewModel.contentId, title: o.lockupViewModel.metadata?.lockupMetadataViewModel?.title?.content });
  if (o.videoRenderer?.videoId) found.push({ id: o.videoRenderer.videoId, title: o.videoRenderer.title?.runs?.[0]?.text });
  Object.values(o).forEach(walk);
})(data);

const videos = [];
for (const { id, title } of found) {
  if (!title || videos.some((v) => v.id === id)) continue;
  let v = known[id];
  if (!v) {
    const watch = await (await fetch(`https://www.youtube.com/watch?v=${id}`, { headers })).text();
    const date = (watch.match(/"uploadDate":"([^"]+)"/) || watch.match(/itemprop="datePublished" content="([^"]+)"/) || [])[1];
    const seconds = +(watch.match(/"lengthSeconds":"(\d+)"/) || [])[1] || 0;
    const kind = /psilocybin/i.test(title) ? 'psilocybin' : /ayahuasca/i.test(title) && !/guests/i.test(title) ? 'ayahuasca' : 'guests';
    v = { id, title, date: date ? date.slice(0, 10) : null, seconds, kind };
  }
  v.title = title;
  const thumb = new URL(`../src/assets/photos/yt-${id}.jpg`, import.meta.url);
  if (!existsSync(thumb)) {
    let res = await fetch(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
    if (!res.ok) res = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
    writeFileSync(thumb, Buffer.from(await res.arrayBuffer()));
  }
  videos.push(v);
}
writeFileSync(dataFile, JSON.stringify(videos, null, 2) + '\n');
console.log(`${videos.length} testimonial videos saved (${videos.filter((v) => !known[v.id]).length} new)`);
