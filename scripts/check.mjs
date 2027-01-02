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

// Ensure the local Japanese WOFF2 subsets cover every Japanese character on the
// current portfolio, including scripted labels; keep Jost first for English.
const style = read('styles/site.css').toString();
assert(style.includes('font-family:"Jost","Zen Kaku Gothic New","Noto Sans JP"'));
const zenFaces = [...style.matchAll(/@font-face\{font-family:"Zen Kaku Gothic New";src:url\("\/([^"]+)"\) format\("woff2"\);font-style:normal;font-weight:(\d+);font-display:swap;unicode-range:([^}]+)\}/g)];
assert.deepEqual(zenFaces.map(m => m[2]), ['400','500']);
const works = JSON.parse(readFileSync('data/works.json','utf8'));
assert.equal(new Set(works.map(w=>w.slug)).size,12);
let detailText='';
for (const work of works) {
  const route='/works/'+work.slug+'/';
  assert(html.includes('href="'+route+'" id="work-'+work.slug+'"'));
  const detail=read(route.slice(1)+'index.html').toString();
  assert(detail.includes('href="'+work.url+'"') && detail.includes('https://chilu.dev'+route));
  assert(read('sitemap.xml').includes('https://chilu.dev'+route));
  const img=read('images/previews/'+work.slug+'.webp');
  assert.equal(img.subarray(8,12).toString(),'WEBP');
  const stamp=work.releaseDate||work.verifiedPublicDate;
  assert(detail.includes('Public / <time datetime="'+stamp+'">'+stamp.replaceAll('-', '/')+'</time>'));
  assert(detail.includes('<span class="state" lang="en">'+work.status+'</span>'));
  assert(!/初公開日|公開確認日|<dt>分類<\/dt>|<h2[^>]*>README<\/h2>|[←→↗›]/.test(detail));
  assert.equal((detail.match(/aria-hidden="true">&gt;<\/span>/g)||[]).length,3);
  detailText+=detail;
}
const noticeRoutes = ['licenses', 'policies'];
const noticePages = noticeRoutes.map(slug => {
  const route = '/' + slug + '/';
  const doc = read(slug + '/index.html').toString();
  const title = slug[0].toUpperCase() + slug.slice(1);
  assert(html.match(/<footer[\s\S]*?<\/footer>/)[0].includes('href="' + route + '"'));
  assert(doc.includes('<h1 lang="en">' + title + '</h1>'));
  assert(doc.includes('<link rel="canonical" href="https://chilu.dev' + route + '">'));
  assert(doc.includes('href="/"') && doc.includes('href="/' + noticeRoutes.find(s => s !== slug) + '/"'));
  assert(read('sitemap.xml').includes('<loc>https://chilu.dev' + route + '</loc>'));
  for (const [,path] of doc.matchAll(/(?:href|src)="\/([^/"?#][^"?#]*)/g))
    assert(existsSync('public/' + path), 'Missing ' + slug + ' resource: ' + path);
  return doc;
});
assert(noticePages[0].includes('/fonts/Jost-OFL.txt') && noticePages[0].includes('/fonts/ZenKakuGothicNew-OFL.txt'));
assert(noticePages[0].includes('Alexandre Godreau') && noticePages[0].includes('iss072e068280'));
assert(noticePages[1].includes('Cloudflare Web Analytics') && noticePages[1].includes('https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/'));
assert(noticePages[1].includes('https://www.cloudflare.com/web-analytics/'));
const corpus = noticePages.join('') + detailText + html + read('scripts/site.js').toString() + style;
const japanese = [...new Set([...corpus].filter(c => c.codePointAt(0) >= 0x3000))];
for (const [,fontPath,weight,range] of zenFaces) {
  assert(read(fontPath).subarray(0,4).equals(Buffer.from('wOF2')), fontPath);
  const intervals = range.split(',').map(r => {const [a,b=a] = r.slice(2).split('-').map(x => parseInt(x,16));return [a,b]});
  for (const c of japanese) {
    const cp = c.codePointAt(0);
    assert(intervals.some(([a,b]) => a<=cp && cp<=b), 'Missing Japanese character '+c+' (U+'+cp.toString(16).toUpperCase()+', weight '+weight+'). Run python scripts/subset-zen-kaku.py /path/to/ofl/zenkakugothicnew');
  }
}
assert(read('fonts/ZenKakuGothicNew-OFL.txt').toString().includes('SIL Open Font License, Version 1.1'));
console.log('Local Japanese font coverage verified.');

// Theme is a shared pre-paint bootstrap, not a settings-only cosmetic switch.
const themePath = '/scripts/theme.js';
const assertBootstrap = (document, name) => {
  const script = document.indexOf('src="' + themePath);
  const style = document.indexOf('rel="stylesheet"');
  assert(script >= 0 && style >= 0 && script < style, 'Missing pre-paint theme: ' + name);
};
assertBootstrap(html, 'Home');
noticePages.forEach((doc, i) => assertBootstrap(doc, noticeRoutes[i]));
assert(html.includes('href="/settings/"') && html.includes('>Settings</a>'), 'Missing Settings menu link');
for (const work of works) assertBootstrap(read('works/' + work.slug + '/index.html').toString(), work.slug);
const settings = read('settings/index.html').toString();
assertBootstrap(settings, 'Settings');
assert(settings.includes('<daylight-mode'), 'Missing daylight mode component');
assert(settings.includes('<h1 class="page-title" id="settings-title" lang="en">Settings</h1>'));
assert(settings.includes('<h2 id="mode-title">モード</h2>'));
assert(!settings.includes('settings-back'));
const menuLinks = document => [...document.match(/<aside class="menu"[\s\S]*?<\/aside>/)[0].matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(m => [m[1].replace(/^#/, '/#'), m[2]]);
assert.deepEqual(menuLinks(settings), menuLinks(html));
assert(settings.includes('href="/settings/" aria-current="location"'));
assert(settings.match(/<button class="menu-toggle"[^>]*aria-expanded="false"[^>]*aria-controls="menu"/));
assert(settings.includes('<aside class="menu" id="menu" inert'));
new Function(read('scripts/settings.js').toString()); // Parse the settings controller without running it.
assert(existsSync('public/scripts/daylight.js') && existsSync('public/scripts/work-icons.js'));
for (const [,path] of settings.matchAll(/(?:href|src)="\/([^/"?#][^"?#]*)/g)) {
  assert(existsSync('public/' + path), 'Missing settings resource: ' + path);
}
console.log('Shared portfolio theme, settings entry point and all detail bootstraps verified.');

// Every answer-ready description must match visible, no-JavaScript content.
// Distinguish the app's real URL from the portfolio page describing the app.
const reference = 'https://chilu.dev/';
const htmlEscape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
const list = graph['@graph'].find(node => node['@id']===reference+'#works');
assert.equal(list['@type'],'ItemList');
assert.equal(list.numberOfItems,works.length);
assert.deepEqual(list.itemListElement.map(entry=>[entry.position,entry.name,entry.url]),
  works.map((work,i)=>[i+1,work.name,reference+'works/'+work.slug+'/']));
assert.equal(graph['@graph'].find(x=>x['@type']==='ProfilePage').mentions['@id'],list['@id']);
for (const work of works) {
  const canonical = reference+'works/'+work.slug+'/';
  const page = read('works/'+work.slug+'/index.html').toString();
  const scripts = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,1,work.slug);
  const json = JSON.parse(scripts[0][1]);
  assert.equal(json['@context'],'https://schema.org');
  const nodes = json['@graph'];
  assert.equal(new Set(nodes.map(x=>x['@id'])).size,nodes.length);
  const web = nodes.find(node=>node['@type']==='WebPage');
  const app = nodes.find(node=>node['@id']===web.mainEntity['@id']);
  assert.equal(web.url,canonical);
  assert.equal(web.isPartOf['@id'],reference+'#website');
  assert.equal(app.url,work.url);
  assert.equal(app.mainEntityOfPage['@id'],web['@id']);
  assert.equal(app.creator['@id'],reference+'#chiluda');
  assert.equal(app.name,work.name);
  assert.equal(app.description,web.description);
  assert.equal(app.description,work.summary);
  assert([app['@type']].flat().includes('WebApplication'));
  assert.equal([app['@type']].flat().includes('VideoGame'),['math-shuttle','expo-reservation'].includes(work.slug));
  assert.equal(app.datePublished,work.releaseDate??undefined,'Do not use observed public date as release date');
  assert(page.includes('<link rel="canonical" href="'+canonical+'">'));
  assert(page.includes('<meta name="description" content="'+htmlEscape(work.summary)+'">'));
  const visible = page.split('<main class="work-detail">')[1].split('</main>')[0];
  assert(visible.includes('<p>'+htmlEscape(work.summary)+'</p>') || visible.includes('<p class="work-summary">'+htmlEscape(work.summary)+'</p>'));
  assert(visible.includes('<blockquote><p>'+htmlEscape(work.readme.split('\n\n')[0])+'</p>'));
  assert(visible.includes('href="'+htmlEscape(work.url)+'"'));
  assert(!('offers' in app || 'aggregateRating' in app || 'review' in app),'Do not manufacture prices or ratings');
}
console.log('12 static, source-backed app descriptions and linked structured data verified.');
