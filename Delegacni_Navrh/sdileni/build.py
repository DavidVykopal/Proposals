#!/usr/bin/env python3
"""MD shrnutí porady -> sdílitelná HTML stránka (Artifact). python3 -I build.py ZDROJ.md VYSTUP.html"""
import sys, re, html
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'Q4Plan'))
from render import md_to_body, inline

src, out = Path(sys.argv[1]), Path(sys.argv[2])
title, origin, sections = md_to_body(src.read_text())
main, _, date = title.partition(' · ')
# lokální cesty do sdílené stránky nepatří
origin = [re.sub(r'\s*\(`[^`]*`\)|\s*`~[^`]*`|`[^`]*\.(m4a|txt)`', '', o) for o in origin]
nav = ''.join(f'<a href="#s{i}">{inline(h.split(". ", 1)[-1])}</a>' for i, (h, _) in enumerate(sections, 1))
secs = ''.join(f'<section id="s{i}"><h2>{inline(h.split(". ", 1)[-1])}</h2>{b}</section>' for i, (h, b) in enumerate(sections, 1))
page = f'''<title>Delegace 1. 12. 2026</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@700;800&display=swap">
<style>
/* Layout: jeden sloupec textu (~72 znaků), navigace kapitol jako řada odkazů, tabulky v posuvných boxech */
:root {{
  --bg: #f4f7fb; --surface: #ffffff; --fg: #0c1a2b; --muted: #4f6278; --line: #d9e2ec; --accent: #0067d6; --accent-soft: #e5f0fc;
  --head: Montserrat, "Segoe UI", system-ui, sans-serif; --body: Inter, system-ui, -apple-system, sans-serif;
}}
@media (prefers-color-scheme: dark) {{ :root:not([data-theme="light"]) {{
  --bg: #061221; --surface: #0b1c31; --fg: #e8f1fb; --muted: #9db3cc; --line: #1d3550; --accent: #4fb1ff; --accent-soft: #0f2a47; color-scheme: dark }} }}
:root[data-theme="dark"] {{ --bg: #061221; --surface: #0b1c31; --fg: #e8f1fb; --muted: #9db3cc; --line: #1d3550; --accent: #4fb1ff; --accent-soft: #0f2a47; color-scheme: dark }}
body {{ background: var(--bg); color: var(--fg); font: 16px/1.6 var(--body); -webkit-font-smoothing: antialiased; }}
.wrap {{ max-width: 880px; margin: 0 auto; padding-block: 40px 72px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); }}
.eyebrow {{ font: 700 12px var(--body); letter-spacing: .12em; text-transform: uppercase; color: var(--accent); margin: 0 0 8px; }}
h1 {{ font: 800 clamp(28px, 5vw, 42px)/1.1 var(--head); letter-spacing: -.02em; margin: 0 0 10px; text-wrap: balance; }}
.meta {{ color: var(--muted); margin: 0 0 18px; }}
.origin {{ color: var(--muted); font-size: 14px; border-left: 3px solid var(--line); padding-left: 12px; margin: 0 0 24px; }}
.origin p {{ margin: 0 0 6px; }}
nav.toc {{ display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 32px; }}
nav.toc a {{ color: var(--fg); text-decoration: none; font-size: 14px; font-weight: 600; padding: 8px 12px; min-height: 40px; display: inline-flex; align-items: center; border: 1px solid var(--line); border-radius: 999px; background: var(--surface); }}
nav.toc a:hover, nav.toc a:focus-visible {{ border-color: var(--accent); color: var(--accent); outline: none; }}
section {{ background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 22px clamp(16px, 4vw, 28px); margin: 0 0 18px; min-width: 0; scroll-margin-top: 16px; }}
h2 {{ font: 800 22px/1.25 var(--head); margin: 0 0 12px; text-wrap: balance; }}
h3 {{ font: 700 16px var(--body); margin: 22px 0 6px; color: var(--accent); }}
ul {{ margin: 6px 0 10px; padding-left: 1.2em; }}
li {{ margin: 6px 0; }}
li::marker {{ color: var(--accent); }}
strong {{ font-weight: 700; }}
code {{ font-size: .9em; background: var(--accent-soft); padding: 1px 5px; border-radius: 4px; }}
.pull {{ background: var(--accent-soft); border-radius: 10px; padding: 10px 14px; margin: 10px 0; }}
.tscroll {{ overflow-x: auto; margin: 10px 0; }}
table {{ width: 100%; border-collapse: collapse; font-size: 15px; font-variant-numeric: tabular-nums; }}
th {{ text-align: left; font: 700 12px var(--body); letter-spacing: .06em; text-transform: uppercase; color: var(--muted); padding: 8px 10px; border-bottom: 2px solid var(--line); }}
td {{ padding: 9px 10px; border-bottom: 1px solid var(--line); vertical-align: top; }}
td:first-child {{ white-space: nowrap; font-weight: 600; }}
table.wordy td:first-child {{ white-space: normal; }}
footer {{ color: var(--muted); font-size: 13px; margin-top: 28px; }}
a:focus-visible {{ outline: 2px solid var(--accent); outline-offset: 2px; }}
</style>
<div class="wrap">
<p class="eyebrow">NOXGAMES · delegační porada</p>
<h1>{inline(main)}</h1>
<p class="meta">{inline(date)} · interní, vedení</p>
<div class="origin">{''.join(f"<p>{inline(o)}</p>" for o in origin)}</div>
<nav class="toc" aria-label="Kapitoly">{nav}</nav>
{secs}
<footer>Shrnutí z nahrávky porady, výroky jsou parafráze. Opravy a doplnění pište Davidovi.</footer>
</div>'''
out.write_text(page.replace('class="points"', '').replace('class="checks"', ''))
print(out)
