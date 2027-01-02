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
base = "https://chilu.dev"
site_id = base + "/#website"
author_id = base + "/#chiluda"
def jsonld(data):
    # Keep data in an inert JSON script even if a curated value contains '</script>'.
    return (json.dumps(data, ensure_ascii=False, separators=(",", ":"))
            .replace("&", r"\u0026").replace("<", r"\u003c").replace(">", r"\u003e"))
home = (public / "index.html").read_text()
ld_pattern = r'(<script type="application/ld\+json">)(.*?)(</script>)'
ld = re.search(ld_pattern, home, re.S)
home_graph = json.loads(ld.group(2))
nodes = home_graph["@graph"]
portfolio_list = base + "/#works"
profile = next(x for x in nodes if x["@type"] == "ProfilePage")
profile["mentions"] = {"@id": portfolio_list}
work_list = {
    "@type":"ItemList", "@id":portfolio_list, "name":"Works",
    "numberOfItems":len(works),
    "itemListElement":[{"@type":"ListItem","position":i,"name":work["name"],
                        "url":f'{base}/works/{work["slug"]}/'}
                       for i,work in enumerate(works, start=1)]
}
home_graph["@graph"] = [x for x in nodes if x.get("@id") != portfolio_list] + [work_list]
home = home[:ld.start(2)] + jsonld(home_graph) + home[ld.end(2):]
write(public / "index.html", home)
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
    # Public is a date evidenced by publication records, not necessarily the
    # original launch date. Keep the supporting source and basis in works.json.
    dt = w.get('releaseDate') or w.get('verifiedPublicDate')
    origin = w.get('releaseSource') if w.get('releaseDate') else w.get('verifiedPublicSource')
    assert dt and date.fromisoformat(dt) and origin, slug
    url(origin)
    status = w.get("status")
    assert status in ('Stable','Experimental'), slug
    stamp = f'<time datetime="{dt}">{dt.replace("-", "/")}</time>'
    readme = w.get("readme") or ""
    summary = w["summary"].strip()
    assert summary and w.get("summarySource"), slug
    url(w["summarySource"])
    desc = escape(summary, quote=True)
    page_id = canonical + "#webpage"
    app_id = canonical + "#app"
    app = {"@type": w["schemaType"], "@id": app_id, "name": w["name"],
           "url": w["url"], "description": summary,
           "screenshot": base + preview, "creator": {"@id": author_id},
           "mainEntityOfPage": {"@id": page_id}}
    if w.get("releaseDate"):
        app["datePublished"] = w["releaseDate"]
    detail_graph = {"@context":"https://schema.org", "@graph":[
        {"@type":"WebPage", "@id": page_id, "url":canonical, "name":w["name"] + " | Chiluda",
         "description":summary, "inLanguage":"ja", "isPartOf":{"@id":site_id},
         "mainEntity":{"@id":app_id}}, app]}
    detail_ld = '<script type="application/ld+json">' + jsonld(detail_graph) + '</script>'
    if readme:
        assert w.get('readmeUrl'), slug
        excerpt = '<blockquote>'+''.join('<p>'+escape(p.strip())+'</p>' for p in readme.strip().split('\n\n') if p.strip())+'</blockquote>'
    else:
        excerpt = '<p class="unavailable">公開されているREADMEの紹介文はありません。</p>'
    # Authored summaries are not quotes. Avoid repeating a sufficiently descriptive README.
    if summary != readme:
        excerpt = '<p class="work-summary">'+escape(summary)+'</p>'+excerpt
    readmelink = f'<a class="source" href="{url(w["readmeUrl"])}">Github <span aria-hidden="true">&gt;</span></a>' if w.get("readmeUrl") else ''
    state = f'<span class="state" lang="en">{status}</span>'
    html = f'''<!doctype html>
<html lang="ja" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="dark"><meta name="theme-color" content="#1f2021">
<script src="/scripts/theme.js?v=21"></script>
<title>{title} | Chiluda</title><meta name="description" content="{desc}">
<link rel="canonical" href="{canonical}">
{detail_ld}
<meta property="og:type" content="website"><meta property="og:site_name" content="Chiluda"><meta property="og:url" content="{canonical}"><meta property="og:title" content="{title} | Chiluda"><meta property="og:description" content="{desc}"><meta property="og:image" content="https://chilu.dev{preview}"><meta property="og:image:alt" content="{title}の画面">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://chilu.dev{preview}">
<link rel="stylesheet" href="/styles/site.css?v=27"><link rel="stylesheet" href="/styles/work.css?v=theme21">
{icons}
</head><body><main class="work-detail">
<nav aria-label="作品ナビゲーション"><a class="back-link" href="/#work-{slug}" data-work-back>Works <span aria-hidden="true">&gt;</span></a></nav>
<h1>{title}</h1>
<figure class="work-preview"><img src="{preview}" alt="{alt}" fetchpriority="high" decoding="async">{note}</figure>
<div class="work-facts"><span class="public-date" lang="en">Public / {stamp}</span>{state}</div>
<div class="work-excerpt">{excerpt}{readmelink}</div>
<a class="visit" href="{link}">Visit <span aria-hidden="true">&gt;</span></a>
</main><script defer src="/scripts/work-nav.js?v=1"></script></body></html>
'''
    write(public / dest.lstrip('/') / 'index.html',html)
locations.extend(['https://chilu.dev/licenses/', 'https://chilu.dev/policies/'])
write(public/'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{loc}</loc></url>\n' for loc in locations)+'</urlset>\n')
