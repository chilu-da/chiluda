import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = (path) => readFileSync('public/' + path);
const html = read('index.html').toString();
for (const [,path] of html.matchAll(/(?:href|src)="\/([^/"?#][^"?#]*)/g)) {
  assert(existsSync('public/' + path), 'Missing: ' + path);
}
assert.equal((html.match(/class="work-logo"/g) ?? []).length, 12);
const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert(graph['@graph'].some(x => x['@type'] === 'Person' && x.name === 'Chiluda'));
assert(html.includes('https://chilu.dev/og-chiluda.png') && html.includes('summary_large_image'));
assert(read('sitemap.xml').includes('<loc>https://chilu.dev/</loc>'));
assert(read('robots.txt').includes('Sitemap: https://chilu.dev/sitemap.xml'));
const png = read('og-chiluda.png');
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 630);
console.log('Portfolio metadata, images and links verified.');
