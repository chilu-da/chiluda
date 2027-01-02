"""Build local WOFF2 subsets from Google Fonts' Zen Kaku Gothic New OFL TTFs.

Run with Python fonttools and brotli installed:
  python scripts/subset-zen-kaku.py /path/to/ofl/zenkakugothicnew
The input directory contains Medium/Regular TTFs and OFL.txt. See the OFL for
licensing. Add new Japanese content before rerunning this script to include it.
"""
import html
from pathlib import Path
import re
import shutil
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent.parent
public = root / 'public'
source = Path(sys.argv[1])
text = html.unescape(''.join((public / name).read_text(encoding='utf-8') for name in
                           ('index.html', 'licenses/index.html', 'policies/index.html', 'scripts/site.js', 'styles/site.css')))
text += html.unescape(''.join(p.read_text() for p in (public / 'works').glob('*/index.html')))
# Preserve all non-Latin content in the published page and scripted labels.
# Include kana, full-width and Japanese punctuation used in future small edits.
used = {ord(ch) for ch in text if ord(ch) >= 0x3000}
script_chars = set(range(0x3000, 0x3100)) | set(range(0x31F0, 0x3200)) | set(range(0xFF00, 0xFFF0))
names = ('Regular', 'Medium')
coverage = None
for name in names:
    font = TTFont(source / f'ZenKakuGothicNew-{name}.ttf')
    cmap = set(font.getBestCmap())
    missing = used - cmap
    if missing:
        raise ValueError(f'Unsupported character(s): {sorted(missing)}')
    points = (used | script_chars) & cmap
    if coverage is not None and points != coverage:
        raise ValueError('Weight cmap mismatch')
    coverage = points
    options = subset.Options()
    options.flavor = 'woff2'
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=points)
    sub.subset(font)
    font.flavor = 'woff2'
    font.save(public / 'fonts' / f'ZenKakuGothicNew-{name}.woff2')
shutil.copyfile(source / 'OFL.txt', public / 'fonts/ZenKakuGothicNew-OFL.txt')
# Generate a compact list of non-overlapping Unicode ranges for both faces.
ranges = []
for cp in sorted(coverage):
    if ranges and ranges[-1][1] + 1 == cp:
        ranges[-1][1] = cp
    else:
        ranges.append([cp, cp])
unicode_range = ','.join(f'U+{a:04X}' + (f'-{b:04X}' if a != b else '') for a, b in ranges)
css = public / 'styles/site.css'
style = css.read_text(encoding='utf-8')
faces = '\n'.join(f'@font-face{{font-family:"Zen Kaku Gothic New";src:url("/fonts/ZenKakuGothicNew-{name}.woff2") format("woff2");font-style:normal;font-weight:{weight};font-display:swap;unicode-range:{unicode_range}}}' for name, weight in zip(names, (400, 500)))
style = re.sub(r'@font-face\{font-family:"Zen Kaku Gothic New";[^}]+\}\n?', '', style)
pos = style.index('\n\n:root')
style = style[:pos] + '\n' + faces + style[pos:]
css.write_text(style, encoding='utf-8')
print(f'Current Japanese characters: {len(used)}; full subset coverage: {len(coverage)}')
