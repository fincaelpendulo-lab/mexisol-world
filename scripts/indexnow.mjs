// Tells Bing (and through it ChatGPT search, Copilot, DuckDuckGo and Yandex) which pages changed.
// Run after a publish:  node scripts/indexnow.mjs            (every page in the live sitemap)
//                       node scripts/indexnow.mjs /about /blog (only these paths)
// The key is public by design: it only proves the request comes from the site that hosts the key file.
const host = 'mexisol.world';
const key = '61be50587edf403df904eb6929741ed3';
let urlList = process.argv.slice(2).map((p) => `https://${host}${p === '/' ? '/' : p}`);
if (!urlList.length) {
  const xml = await (await fetch(`https://${host}/sitemap-0.xml`)).text();
  urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(`IndexNow: ${urlList.length} URLs sent, HTTP ${res.status} (200 or 202 = accepted)`);
