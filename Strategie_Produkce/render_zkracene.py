#!/usr/bin/env python3
"""Render STRATEGIE_2027_ZKRACENE.md to HTML + PDF with the swimlane roadmap.

Usage: python3 -I render_zkracene.py   (writes strategie-2027-zkracene.html/.pdf, copies PDF to ~/Downloads)
The roadmap SVG replaces the paragraph [[ROADMAP_SVG]] in the markdown. Edit LANES/BARS/DEPS below.
Months: 0 = start of XII 2026, 1 = I 2027 ... 7 = VII, 10 = X, 13 = end of 2027.
"""
import html, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "Q4Plan"))
from render import md_to_body, inline, PRINT_CSS  # noqa: E402

LANES = [  # (name, colour, rows)
    ("Stávající hry", "#3f6e8c", 2),
    ("Hexapolis", "#6b7a2e", 2),
    ("Sdílený základ", "#7d7468", 2),
    ("Ověření NoxEngine", "#2f7a6b", 2),
    ("Remake portfolia", "#b4532a", 2),
    ("Reskiny", "#a07a1f", 3),
    ("Nové hry", "#8a4f6e", 2),
]
# id: (lane, row, start, end, label)
BARS = {
    "rel": (0, 0, 1.0, 2.0, "Releasy 4 her"),
    "sgb": (0, 1, 1.0, 3.0, "SGB live ops a social"),
    "lo": (0, 1, 3.0, 13.0, "live ops, cíl +5 až 10 % MF a Sector"),
    "pvp": (1, 0, 0.05, 0.9, "PvP test"),
    "hexu": (1, 0, 1.0, 1.9, "Update Hexu"),
    "heval": (1, 0, 1.9, 3.0, "vyhodnocení"),
    "hex2d": (1, 1, 2.0, 3.0, "Hex 2 design"),
    "hex2": (1, 1, 3.0, 6.0, "Hexapolis 2 výroba v NoxEngine"),
    "hex2l": (1, 1, 6.1, 13.0, "Hexapolis 2 live ops"),
    "city": (2, 0, 0.05, 0.9, "City V2 PoC"),
    "cityr": (2, 0, 4.0, 7.0, "City V2 do reskinů"),
    "city3": (2, 0, 7.0, 10.0, "City V2 V3"),
    "cpi": (2, 1, 0.1, 1.0, "CPI Doodle"),
    "cpi2": (2, 1, 1.0, 13.0, "CPI před každou výrobou"),
    "k1": (3, 0, 0.05, 0.75, "Krok 1"),
    "k2": (3, 1, 0.75, 1.6, "Krok 2"),
    "k3": (3, 0, 1.6, 2.9, "Krok 3 nová hra + UA"),
    "ta": (4, 0, 1.0, 2.45, "Tanks Arena"),
    "tal": (4, 0, 2.55, 13.0, "Tanks Arena: live ops, PvP, replaye, obsah"),
    "aot": (4, 1, 3.0, 5.0, "AoT a příbuzné"),
    "mrg": (4, 1, 5.0, 8.0, "Merge hry"),
    "oziv": (4, 1, 8.0, 13.0, "Oživení stažených"),
    "r1u": (5, 0, 2.0, 3.9, "Reskin #1 Unity"),
    "rh2": (5, 0, 7.0, 12.6, "další reskiny"),
    "mfr": (5, 1, 2.0, 6.6, "3 až 4 MF reskiny"),
    "rs": (5, 2, 2.0, 4.4, "Reskin Sectoru"),
    "jam": (6, 0, 0.3, 0.6, "Jam"),
    "proto": (6, 0, 1.0, 2.0, "Prototypy"),
    "newh": (6, 0, 2.0, 6.6, "3 až 4 nové hry"),
    "newh2": (6, 1, 7.0, 12.6, "další nové hry"),
}
# (lane, row, month, label)
MILESTONES = [
    (1, 1, 6.05, "SL"),
    (3, 0, 2.95, "SL"),
    (4, 0, 2.5, "14. 2."),
    (5, 0, 4.0, "SL"),
    (5, 0, 10.8, "SL"),
    (5, 0, 12.2, "SL"),
    (5, 1, 3.5, "SL"),
    (5, 1, 4.5, "SL"),
    (5, 1, 5.5, "SL"),
    (5, 1, 6.5, "SL"),
    (5, 2, 4.5, "SL"),
    (6, 0, 3.5, "SL"),
    (6, 0, 5.0, "SL"),
    (6, 0, 6.5, "SL"),
    (6, 1, 10.8, "SL"),
    (6, 1, 12.2, "SL"),
]
DEPS = [
    ("pvp", "hexu"), ("city", "hexu"), ("heval", "hex2"), ("hexu", "cityr"),
    ("k1", "k2"), ("k2", "k3"), ("jam", "k3"), ("k1", "ta"),
    ("k2", "rs"), ("k2", "mfr"), ("k2", "aot"), ("k2", "hex2d"), ("cpi", "r1u"), ("rel", "r1u"),
    ("r1u", "rh2"), ("proto", "newh"), ("newh", "newh2"),
]
GATE = 2.0
TODAY = 0.22
COLS = ["XII", "I", "II", "III", "IV", "V", "VI", "Q3", "Q4"]

W, X0, HEAD, BAR_H = 1000, 128, 34, 20


def lane_h(i):
    return 8 + LANES[i][2] * 25


def lane_top(i):
    return HEAD + sum(lane_h(j) for j in range(i))


def mx(m):
    if m <= 7:
        return X0 + m * 100
    return X0 + 700 + (m - 7) * 80 / 3


def row_y(lane, row):
    return lane_top(lane) + 7 + row * 25


def svg():
    H = lane_top(len(LANES)) + 6
    o = [f'<svg viewBox="0 0 {W} {H}" width="100%" role="img" aria-label="Roadmapa 2027 v plaveckých drahách" '
         'xmlns="http://www.w3.org/2000/svg" style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif">',
         '<defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">'
         '<path d="M0,0 L8,4 L0,8 z" fill="var(--ink-2)"/></marker></defs>']
    edges = [0, 1, 2, 3, 4, 5, 6, 7, 10, 13]
    for i, c in enumerate(COLS):
        a, b = mx(edges[i]), mx(edges[i + 1])
        o.append(f'<line x1="{a}" y1="{HEAD-6}" x2="{a}" y2="{H}" stroke="var(--rule)" stroke-width="0.8"/>')
        o.append(f'<text x="{(a+b)/2}" y="{HEAD-12}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">{c}</text>')
    o.append(f'<text x="{mx(0.5)}" y="12" text-anchor="middle" font-size="10" fill="var(--ink-2)">2026</text>')
    o.append(f'<text x="{mx(1)+4}" y="12" font-size="10" fill="var(--ink-2)">2027</text>')
    for i, (name, col, _) in enumerate(LANES):
        y, LANE_H = lane_top(i), lane_h(i)
        o.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="var(--rule)" stroke-width="0.8"/>')
        o.append(f'<rect x="0" y="{y+4}" width="4" height="{LANE_H-8}" fill="{col}"/>')
        o.append(f'<text x="10" y="{y+LANE_H/2+4}" font-size="12" font-weight="600" fill="var(--ink)">{html.escape(name)}</text>')
    o.append(f'<line x1="0" y1="{H-6}" x2="{W}" y2="{H-6}" stroke="var(--rule)" stroke-width="0.8"/>')
    # gate + today
    gx = mx(GATE)
    o.append(f'<line x1="{gx}" y1="{HEAD-4}" x2="{gx}" y2="{H-6}" stroke="#2f7a6b" stroke-width="1.6" stroke-dasharray="5 4"/>')
    o.append(f'<text x="{gx+4}" y="{H-10}" font-size="9.5" fill="#2f7a6b" font-weight="600">gate NoxEngine</text>')
    tx = mx(TODAY)
    o.append(f'<line x1="{tx}" y1="{HEAD-4}" x2="{tx}" y2="{H-6}" stroke="var(--accent)" stroke-width="1"/>')
    # deps under bars
    for a, b in DEPS:
        la, ra, _, ea, _ = BARS[a]
        lb, rb, sb, _, _ = BARS[b]
        x1, y1 = mx(ea), row_y(la, ra) + BAR_H / 2
        x2, y2 = mx(sb), row_y(lb, rb) + BAR_H / 2
        if x2 - x1 < 14:
            x1 = x2 - 14
        d = max(18, (x2 - x1) / 2)
        o.append(f'<path d="M{x1},{y1} C{x1+d},{y1} {x2-d},{y2} {x2-1},{y2}" fill="none" stroke="var(--ink-2)" '
                 'stroke-width="1.1" stroke-opacity="0.75" marker-end="url(#ar)"/>')
    for k, (lane, row, s, e, label) in BARS.items():
        col = LANES[lane][1]
        x, y, w = mx(s), row_y(lane, row), mx(e) - mx(s)
        o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{BAR_H}" rx="4" fill="var(--bg)"/>')
        o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{BAR_H}" rx="4" fill="{col}" fill-opacity="0.2" stroke="{col}" stroke-width="1.2"/>')
        o.append(f'<text x="{x+5}" y="{y+14}" font-size="11" fill="var(--ink)">{html.escape(label)}</text>')
    for lane, row, m, label in MILESTONES:
        x, y = mx(m), row_y(lane, row) + BAR_H / 2
        o.append(f'<path d="M{x},{y-7} L{x+7},{y} L{x},{y+7} L{x-7},{y} z" fill="{LANES[lane][1]}" stroke="var(--bg)" stroke-width="1"/>')
        o.append(f'<text x="{x}" y="{y-9}" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--ink)">{html.escape(label)}</text>')
    o.append("</svg>")
    return "".join(o)


def main():
    md = HERE / "STRATEGIE_2027_ZKRACENE.md"
    title, origin, sections = md_to_body(md.read_text())
    main_t, _, sub = title.partition(" · ")
    strip = lambda x: x.replace('class="points"', "").replace('class="checks"', "")
    secs = "".join(f'<section{' class="wide"' if h.split(". ", 1)[-1].startswith("Roadmapa v plaveckých") else ""}><h2><span class="no">{h.split(".")[0]}</span>{inline(h.split(". ", 1)[-1])}</h2>{strip(b)}</section>'
                   for h, b in sections)
    secs = secs.replace("<p>[[ROADMAP_SVG]]</p>", f'<figure class="roadmap">{svg()}</figure>')
    origin_html = "".join(f"<p>{inline(x)}</p>" for x in origin)
    css = PRINT_CSS + " figure.roadmap{margin:6px 0 8px;break-inside:avoid} @page wide{size:A4 landscape;margin:10mm 14mm} section.wide,footer{page:wide} section.wide table{font-size:8.2pt} section.wide td{padding:2px 6px 2px 0}"
    doc = (f'<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">'
           f'<title>{html.escape(main_t)}</title><style>{css}</style></head><body><div class="page"><header><h1>{inline(main_t)}</h1>'
           f'<div class="meta">{inline(sub)} · NOXGAMES · interní, vedení</div><div class="origin">{origin_html}</div></header>{secs}'
           '<footer>Interní podklad pro vedení NOXGAMES · návrh k domluvě</footer></div></body></html>')
    out = HERE / "strategie-2027-zkracene.html"
    out.write_text(doc)
    pdf = HERE / "strategie-2027-zkracene.pdf"
    subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu",
                    "--no-pdf-header-footer", f"--print-to-pdf={pdf}", out.as_uri()], check=True, capture_output=True)
    shutil.copy(pdf, Path.home() / "Downloads" / pdf.name)
    print(pdf)


if __name__ == "__main__":
    main()
