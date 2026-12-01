#!/usr/bin/env python3
"""MD -> tisková HTML (řádek {{graf:jmeno}} vloží grafy/jmeno.svg vedle zdroje) -> PDF (Chrome headless) -> kopie do ~/Downloads.
Použití: python3 -I render_exec.py [ZDROJ.md] [vystup-bez-pripony]"""
import sys, html, shutil, subprocess
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'Q4Plan'))
from render import md_to_body, PRINT_CSS, inline

src = HERE / (sys.argv[1] if len(sys.argv) > 1 else 'HARMONOGRAM_KONEC_ROKU_EXEC.md')
out_html = HERE / ((sys.argv[2] if len(sys.argv) > 2 else 'harmonogram-konec-roku-exec') + '.html')
out_pdf = out_html.with_suffix('.pdf')
title, origin, sections = md_to_body(src.read_text())
main, _, date = title.partition(' · ')
clean = lambda b: b.replace('class="points"', '').replace('class="checks"', '')
secs = "".join(f'<section><h2><span class="no">{h.split(".")[0]}</span>{inline(h.split(". ", 1)[-1])}</h2>{clean(b)}</section>' for h, b in sections)
o = "".join(f"<p>{inline(x)}</p>" for x in origin)
import re
secs = re.sub(r'<p>\{\{graf:([\w-]+)\}\}</p>', lambda m: (src.parent / 'grafy' / f'{m.group(1)}.svg').read_text(), secs)
out_html.write_text(f'''<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>{html.escape(main)}</title><style>{PRINT_CSS} section {{ break-inside: avoid; }}</style></head><body><div class="page">
<header><h1>{inline(main)}</h1><div class="meta">{inline(date)} · NOXGAMES · interní, vedení</div><div class="origin">{o}</div></header>{secs}
<footer>Interní podklad pro vedení NOXGAMES · návrh k domluvě</footer></div></body></html>''')
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu',
                '--no-pdf-header-footer', f'--print-to-pdf={out_pdf}', out_html.as_uri()],
               check=True, stderr=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
shutil.copy(out_pdf, Path.home() / 'Downloads' / out_pdf.name)
print(out_pdf, '-> ~/Downloads')
