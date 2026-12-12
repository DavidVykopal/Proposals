#!/usr/bin/env python3
"""Render a Delegacni_Navrh markdown doc to print HTML + PDF and copy the PDF to ~/Downloads.

Usage: python3 -I render_tisk.py ROZPOCET_FIRMY_2027.md rozpocet-firmy-2027 ["footer text"]
Uses md_to_body/inline/PRINT_CSS from ../Q4Plan/render.py (only "- " bullets, no links, no italics).
"""
import html, re, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "Q4Plan"))
from render import md_to_body, inline, PRINT_CSS  # noqa: E402

md, stem = HERE / sys.argv[1], sys.argv[2]
footer = sys.argv[3] if len(sys.argv) > 3 else f"Interní podklad pro vedení NOXGAMES · Zdroj: {md.name}"
title, origin, sections = md_to_body(md.read_text())
main, _, sub = title.partition(" · ")
strip = lambda x: re.sub(r"<td>((?:<strong>)?[A-Z]-\d\d-\d\d)", r'<td style="white-space:nowrap">\1', x.replace('class="points"', "").replace('class="checks"', ""))
secs = "".join(f'<section><h2><span class="no">{h.split(".")[0]}</span>{inline(h.split(". ", 1)[-1])}</h2>{strip(b)}</section>'
               for h, b in sections)
o = "".join(f"<p>{inline(x)}</p>" for x in origin)
out = HERE / f"{stem}.html"
out.write_text(f'<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">'
               f'<title>{html.escape(main)}</title><style>{PRINT_CSS}</style></head><body><div class="page"><header><h1>{inline(main)}</h1>'
               f'<div class="meta">{inline(sub)} · NOXGAMES · interní, vedení</div><div class="origin">{o}</div></header>{secs}'
               f'<footer>{html.escape(footer)}</footer></div></body></html>')
pdf = HERE / f"{stem}.pdf"
pdf.unlink(missing_ok=True)
# Chrome can exit 2 on teardown after a good write, so check the file, not the exit code.
run = subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu",
                "--no-pdf-header-footer", f"--print-to-pdf={pdf}", out.as_uri()], capture_output=True)
if not pdf.exists() or b"%%EOF" not in pdf.read_bytes()[-64:]:
    sys.exit(f"PDF export failed: {run.stderr.decode()[-500:]}")
shutil.copy(pdf, Path.home() / "Downloads" / pdf.name)
print(pdf)
