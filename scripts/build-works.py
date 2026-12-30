"""Generate crawlable, no-JS work detail pages from curated public descriptions."""
from html import escape
from pathlib import Path
from urllib.parse import urlparse
from datetime import date
import json, re, sys

root = Path(__file__).resolve().parents[1]
public = root / "public"
check = "--check" in sys.argv
def write(path, content):
    if check:
        if not path.is_file() or path.read_text() != content:
            raise SystemExit(f"Out of date: {path}. Run python3 scripts/build-works.py.")
    else:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content)

def url(s):
    assert isinstance(s,str) and urlparse(s).scheme == "https" and urlparse(s).netloc, s
    return escape(s, quote=True)
works = json.loads((root / "data/works.json").read_text())
assert len(works)==len(set(w["slug"] for w in works))==12
home = (public / "index.html").read_text()
icons = "\n".join(re.findall(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>',home))
locations = ['https://chilu.dev/']
for w in works:
    slug = w["slug"]
    assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',slug)
    dest = f"/works/{slug}/"
    canonical = "https://chilu.dev"+dest
    locations.append(canonical)
    title = escape(w['name'])
    link = url(w['url'])
    preview = f"/images/previews/{slug}.webp"
    caption = escape(w.get("previewCaption") or "")
    alt = caption or f'{title}の公開画面'
    note = f'<figcaption>{caption}</figcaption>' if caption else ''
    dt = w.get('releaseDate')
    status = w.get("status")
    assert status in ('Stable','Experimental',None)
    stamp = (f'<time datetime="{dt}">{dt.replace("-",".")}</time>' if dt and date.fromisoformat(dt) else '未確認')
    if dt and w.get("releaseSource"):
        stamp = f'<a class="source" href="{url(w["releaseSource"])}">{stamp}</a>'
    verified = w.get('verifiedPublicDate')
    datefact = ''
    if not dt and verified:
        date.fromisoformat(verified)
        basis = escape(w.get('verifiedPublicBasis') or '配信記録')
        datefact = f'<div><dt>公開確認日</dt><dd><a class="source" href="{url(w["verifiedPublicSource"])}" title="{basis}"><time datetime="{verified}">{verified.replace("-",".")}</time></a></dd></div>'
    readme = w.get("readme") or ""
    desc = escape((' '.join(readme.split()) or f'{w["name"]}の作品詳細・プレビュー。')[:160],quote=True)
    if readme:
        assert w.get('readmeUrl'), slug
        excerpt = '<blockquote>'+''.join('<p>'+escape(p.strip())+'</p>' for p in readme.strip().split('\n\n') if p.strip())+'</blockquote>'
    else:
        excerpt = '<p class="unavailable">公開されているREADMEの紹介文はありません。</p>'
    readmelink = f'<a class="source" href="{url(w["readmeUrl"])}">READMEを読む <span aria-hidden="true">↗</span></a>' if w.get("readmeUrl") else ''
    state = f'<span class="state {status.lower()}" lang="en">{status}</span>' if status else '未確認'
    html = f'''<!doctype html>
<html lang="ja" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="dark"><meta name="theme-color" content="#1f2021">
<title>{title} | Chiluda</title><meta name="description" content="{desc}">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Chiluda"><meta property="og:url" content="{canonical}"><meta property="og:title" content="{title} | Chiluda"><meta property="og:description" content="{desc}"><meta property="og:image" content="https://chilu.dev{preview}"><meta property="og:image:alt" content="{title}の画面">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://chilu.dev{preview}">
<link rel="stylesheet" href="/styles/site.css?v=works17"><link rel="stylesheet" href="/styles/work.css?v=1">
{icons}
</head><body><main class="work-detail">
<nav aria-label="作品ナビゲーション"><a class="back-link" href="/#work-{slug}" data-work-back><span aria-hidden="true">←</span> Works</a></nav>
<h1>{title}</h1>
<figure class="work-preview"><img src="{preview}" alt="{alt}" fetchpriority="high" decoding="async">{note}</figure>
<dl class="work-facts"><div><dt>初公開日</dt><dd>{stamp}</dd></div>{datefact}<div><dt>分類</dt><dd>{state}</dd></div></dl>
<section class="work-excerpt" aria-labelledby="readme"><h2 id="readme" lang="en">README</h2>{excerpt}{readmelink}</section>
<a class="visit" href="{link}">作品を開く <span aria-hidden="true">↗</span></a>
</main><script defer src="/scripts/work-nav.js?v=1"></script></body></html>
'''
    write(public / dest.lstrip('/') / 'index.html',html)
write(public/'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{loc}</loc></url>\n' for loc in locations)+'</urlset>\n')
