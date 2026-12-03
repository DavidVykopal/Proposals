#!/usr/bin/env python3
"""Model rovnice 2027 (tis. USD) a grafy SVG do grafy/. Zdroj čísel pro PRIPRAVA_2026-12-01_DAVID_ROVNICE.md.
Spuštění: python3 -I rovnice_2027.py"""
from pathlib import Path

OUT = Path(__file__).resolve().parent / 'grafy'
OUT.mkdir(exist_ok=True)

# --- vstupy (konzervativně, data hub Cashflow 1. 1. až 28. 11. 2026) ---
RC, SD, OTH = 480, 480, 460            # RC 40k; Sector = RC (David 1. 12.: polovina RC brutto = náš podíl); ostatní cca 38k měsíčně
GROWTH = round(0.05 * (RC + SD))       # +5 % na RC a SD
SCEN = ['Jirka', 'Náklady 1,0', 'Náklady 1,1']
COST = {'Jirka': 1000, 'Náklady 1,0': 1000, 'Náklady 1,1': 1100}
RAISE = {'Jirka': 0, 'Náklady 1,0': 175, 'Náklady 1,1': 175}   # navýšení mezd při 100 % bez poolu (tým přemostění Q1 + systém od Q2, exekutiva, rada tří)
REWARDS = {'Jirka': 0, 'Náklady 1,0': 333, 'Náklady 1,1': 333}  # 25 % ze zisku před odměnami 1 333 (vedení 20 %, pool 5 %), aby po nich zůstalo 1 000 (3. 12.)
TARGET = 1000                          # firmě po všech odměnách
need = {s: TARGET + COST[s] + RAISE[s] + REWARDS[s] for s in SCEN}
existing = RC + SD + OTH + GROWTH
new = {s: need[s] - existing for s in SCEN}
RESKINS, HEX = 180, 50                 # 3 reskiny 12k/měs. po 3 měsících náběhu; obnova Hexu +5k od III
NEW_REAL = RESKINS + HEX
RESKIN_MONTHS = 7 + 5 + 3
safe = {s: round(0.6 * new[s]) for s in SCEN}
per_reskin = {s: round(safe[s] / RESKIN_MONTHS) for s in SCEN}

INK, INK2, GRID, SURF = '#191919', '#666666', '#e3e3e3', '#ffffff'
C = ['#257de0', '#f47230', '#00b894', '#f2a600']  # validované pořadí slotů 1 až 4
GAP = '#d9d9d9'
FONT = "font-family:inherit"


def fmt(v):
    return f'{v:,.0f}'.replace(',', ' ')


def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="100%" '
            f'style="max-width:{w}px;display:block;margin:6px 0 10px;{FONT}" role="img">{body}</svg>')


def text(x, y, s, size=12, color=INK, anchor='start', weight=400):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="{anchor}" '
            f'font-weight="{weight}">{s}</text>')


def legend(items, x, y):
    out, cx = [], x
    for name, col in items:
        out.append(f'<rect x="{cx}" y="{y-9}" width="10" height="10" rx="2" fill="{col}"/>')
        out.append(text(cx + 14, y, name, 11, INK2))
        cx += 22 + len(name) * 6.2
    return ''.join(out)


def hbars(rows, parts, w=700, label_w=120, unit=''):
    """rows: [(label, [values...])], parts: [(name, color)]; segmentové vodorovné pruhy, společná osa."""
    bar_h, gap, top = 24, 14, 28
    mx = max(sum(v) for _, v in rows)
    scale = (w - label_w - 70) / mx
    h = top + len(rows) * (bar_h + gap) + 6
    b = [legend(parts, label_w, 14)]
    for i, (lab, vals) in enumerate(rows):
        y = top + i * (bar_h + gap)
        b.append(text(label_w - 8, y + bar_h / 2 + 4, lab, 12, INK, 'end', 600))
        x = label_w
        for j, v in enumerate(vals):
            if v <= 0:
                continue
            ww = v * scale
            col = parts[j][1]
            b.append(f'<rect x="{x:.1f}" y="{y}" width="{max(ww-2,1):.1f}" height="{bar_h}" rx="3" fill="{col}"/>')
            if ww > 38:
                tc = INK if col in (C[3], C[2], GAP, C[1]) else SURF
                b.append(text(x + ww / 2 - 1, y + bar_h / 2 + 4, fmt(v), 11, tc, 'middle', 600))
            x += ww
        b.append(text(x + 6, y + bar_h / 2 + 4, fmt(sum(vals)) + unit, 12, INK, 'start', 700))
    return svg(w, h, ''.join(b))


def donut():
    import math
    s = 'Náklady 1,0'
    parts = [('Red Command', RC, C[0]), ('Sector Defense', SD, C[1]),
             ('Ostatní portfolio + 5 % RC a SD', OTH + GROWTH, C[2]), ('Nové hry', new[s], C[3])]
    tot = sum(v for _, v, _ in parts)
    cx, cy, r, rin = 150, 135, 115, 70
    b, a0 = [], -math.pi / 2
    for name, v, col in parts:
        a1 = a0 + 2 * math.pi * v / tot
        la = 1 if a1 - a0 > math.pi else 0
        p = lambda a, rr: (cx + rr * math.cos(a), cy + rr * math.sin(a))
        x0, y0 = p(a0, r); x1, y1 = p(a1, r); x2, y2 = p(a1, rin); x3, y3 = p(a0, rin)
        b.append(f'<path d="M{x0:.1f},{y0:.1f} A{r},{r} 0 {la} 1 {x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f} '
                 f'A{rin},{rin} 0 {la} 0 {x3:.1f},{y3:.1f} Z" fill="{col}" stroke="{SURF}" stroke-width="2"/>')
        a0 = a1
    b.append(text(cx, cy - 4, f'{tot/1000:.2f}'.replace('.', ',') + ' mil.', 20, INK, 'middle', 700))
    b.append(text(cx, cy + 16, 'USD po UA', 11, INK2, 'middle'))
    y = 50
    for name, v, col in parts:
        b.append(f'<rect x="310" y="{y-11}" width="14" height="14" rx="3" fill="{col}"/>')
        b.append(text(332, y, name, 13, INK, 'start', 600))
        b.append(text(332, y + 17, f'{fmt(v)}k USD · {round(100*v/tot)} %', 12, INK2))
        y += 50
    return svg(640, 275, ''.join(b))


def monthly():
    cols = [('Léto Ø', 38, 0, 79, 82), ('Září', 50, 0, 68, None), ('Říjen', 49, -14, 64, 87), ('Listopad', 44, 17, 57, 96)]
    w, h, left, base, top = 640, 260, 46, 220, 30
    scale = (base - top) / 130
    b = [legend([('Red Command', C[0]), ('Sector Defense', C[1]), ('Ostatní portfolio', C[2]), ('Náklady firmy', INK)], left, 14)]
    for t in (0, 25, 50, 75, 100, 125):
        y = base - t * scale
        b.append(f'<line x1="{left}" x2="{w-10}" y1="{y:.1f}" y2="{y:.1f}" stroke="{GRID}" stroke-width="1"/>')
        b.append(text(left - 6, y + 4, str(t), 10, INK2, 'end'))
    bw = 70
    for i, (lab, rc, sd, oth, cost) in enumerate(cols):
        x = left + 40 + i * 140
        y = base
        for v, col in ((rc, C[0]), (max(sd, 0), C[1]), (oth, C[2])):
            if v:
                hh = v * scale
                b.append(f'<rect x="{x}" y="{y-hh+1:.1f}" width="{bw}" height="{hh-2:.1f}" rx="3" fill="{col}"/>')
                y -= hh
        tot = rc + sd + oth
        b.append(text(x + bw / 2, y - 6, f'{tot}k', 12, INK, 'middle', 700))
        if sd < 0:
            b.append(text(x + bw / 2, base + 30, f'Sector {sd}k', 10, INK2, 'middle'))
        if cost:
            cy = base - cost * scale
            b.append(f'<line x1="{x-8}" x2="{x+bw+8}" y1="{cy:.1f}" y2="{cy:.1f}" stroke="{INK}" stroke-width="2" stroke-dasharray="5 3"/>')
            b.append(text(x + bw + 10, cy + 4, f'{cost}', 10, INK, 'start', 600))
        b.append(text(x + bw / 2, base + 16, lab, 12, INK, 'middle', 600))
    return svg(w, h + 10, ''.join(b))


def reskin_meter():
    rows = [('Sector, listopad', 17, GAP), ('MF, léto 2026', 24, GAP), ('MF, leden až květen', 49, GAP),
            ('Potřeba: Jirka', per_reskin['Jirka'], C[3]), ('Potřeba: náklady 1,0', per_reskin['Náklady 1,0'], C[3]),
            ('Potřeba: náklady 1,1', per_reskin['Náklady 1,1'], C[3])]
    w, lw, bh, g, top = 640, 150, 18, 10, 8
    sc = (w - lw - 60) / 60
    b = []
    for i, (lab, v, col) in enumerate(rows):
        y = top + i * (bh + g)
        b.append(text(lw - 8, y + 13, lab, 12, INK, 'end', 600 if col == C[3] else 400))
        b.append(f'<rect x="{lw}" y="{y}" width="{v*sc:.1f}" height="{bh}" rx="3" fill="{col}"/>')
        b.append(text(lw + v * sc + 6, y + 13, f'{v}k USD', 12, INK, 'start', 600))
    return svg(w, top + len(rows) * (bh + g), ''.join(b))


charts = {
    'donut-minimum': donut(),
    'scenare-4-casti': hbars([(s, [RC, SD, OTH + GROWTH, new[s]]) for s in SCEN],
                             [('Red Command', C[0]), ('Sector Defense', C[1]), ('Ostatní + 5 %', C[2]), ('Nové hry', C[3])]),
    'potreba-skladba': hbars([(s, [COST[s], RAISE[s], REWARDS[s], TARGET]) for s in SCEN],
                             [('Náklady firmy', GAP), ('Navýšení mezd', C[1]), ('Odměny ze zisku 25 %', C[3]), ('Firmě po odměnách', C[0])]),
    'nove-hry-mezera': hbars([(s, [RESKINS, HEX, new[s] - NEW_REAL]) for s in SCEN],
                             [('Reskiny MF (3)', C[3]), ('Obnova Hexu', C[2]), ('Mezera', GAP)]),
    'mesicne': monthly(),
    'reskin-mesic': reskin_meter(),
}
for k, v in charts.items():
    (OUT / f'{k}.svg').write_text(v)

print('existing', existing, 'growth', GROWTH)
for s in SCEN:
    print(s, 'need', need[s], 'new', new[s], 'safe60', safe[s], 'risk40', new[s] - safe[s],
          'per reskin-month', per_reskin[s], 'gap', new[s] - NEW_REAL, 'share new', round(100 * new[s] / need[s]))
