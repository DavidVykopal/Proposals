#!/usr/bin/env python3
"""Kaskáda odměn 2027: dnes, kontext studia, návrhy, doporučení a trh pro celou firmu.

Usage: python3 -I kaskada_odmen_2027.py   -> kaskada-odmen-2027.html + .pdf, PDF copied to ~/Downloads
Důvěrné (jmenovité platy): jen lokálně, nenahrávat do hubu.
Čísla v tis. Kč měsíčně. Max = fix + plná variabilní + odměna spoluzakladatele, bez podílu na zisku.
Edit PEOPLE / VARIANTS below, then rerun.
"""
import html, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "Q4Plan"))
from render import PRINT_CSS  # noqa: E402

# name, role, level, dnes, studio (model 2027: fix, max), rec (fix, var, cofounder), market (lo, hi), note
PEOPLE = [
    ("Jirka", "CEO", "Rada majitelů", 85, None, (130, 50, 0), (150, 250), "5 % podíl a rozdělení zisku navíc; dnes 16,1 mzda + 69 TM a licence bez DPH"),
    ("Peko", "Art Director, spoluzakladatel", "Vedení produkce", 155, None, (100, 40, 40), (90, 150), "3 % podíl navíc; dnes 187 s DPH, tedy cca 155 bez DPH"),
    ("Mirek", "Senior developer, spoluzakladatel (var. B)", "Spoluzakladatel", 110, None, (80, 10, 40), (80, 120), "3 % podíl navíc; dnes cca 146 h × 758 Kč"),
    ("Čoud", "CTO (var. B), mimo board", "Vedení produkce", 82.5, (98.2, 108.0), (100, 40, 0), (110, 180), "po revizi za 6 měsíců až 110 + 40, stále pod exekutivou"),
    ("David", "CPO: produktový ředitel a sekretář vedení", "Exekutiva", 111, None, (120, 65, 0), (120, 200), "3 % podíl navíc; nejvíc lidí pod sebou"),
    ("DJ", "Operations a finance", "Exekutiva", 80, None, (110, 55, 0), (110, 180), "3 % podíl navíc"),
    ("Kuba", "Marketing a UA", "Exekutiva", 82, None, (105, 50, 0), (100, 170), "3 % podíl navíc"),
    ("Milan", "Programátor, senior", "Tým", 71.4, (85.0, 93.5), (85, 8.5, 0), (80, 120), "dohoda 85 od 1. 1."),
    ("Aldy", "Game designer, project lead Sector", "Tým", 73.4, (85.0, 97.8), (85, 12.8, 0), (65, 100), ""),
    ("Karlík", "Game designer, project lead Red Command", "Tým", 49.1, (78.6, 90.4), (78.6, 11.8, 0), (65, 100), "narovnání ve dvou krocích"),
    ("Richi", "UA manager, senior", "Tým", 79.4, (79.4, 87.3), (79.4, 7.9, 0), (65, 100), "garance 12,4"),
    ("Hutis", "QA lead, DevOps", "Tým", 45.3, (77.8, 89.5), (77.8, 11.7, 0), (55, 90), "narovnání ve dvou krocích"),
    ("Akimo", "Publishing a LiveOps lead", "Tým", 62.9, (77.6, 89.3), (77.6, 11.7, 0), (60, 95), ""),
    ("Ondra", "Grafik MKT, senior", "Tým", 58.8, (64.5, 70.9), (64.5, 6.4, 0), (50, 75), ""),
    ("Ruda", "Video a motion, senior", "Tým", 42.8, (54.1, 59.5), (54.1, 5.4, 0), (45, 70), ""),
    ("David C.", "Grafik DEV, junior", "Tým", 36.8, (41.6, 45.8), (41.6, 4.2, 0), (35, 50), "Calta"),
    ("Tomáš", "QA a komunita, junior", "Tým", 37.8, None, (40, 3.8, 0), (35, 50), "Všetečka; po zkušební době 225 Kč/h, tj. 37,8; lehce pod Caltou"),
]
# Variants for the leadership block (max per month): Jirka's proposal, David's counter, recommendation.
VARIANTS = {
    "Jirka": {"Jirka": (130, 50, 0), "Peko": (120, 50, 0), "Mirek": (110, 50, 0), "Čoud": (98.2, 9.8, 0)},
    "David": {"Jirka": (130, 50, 0), "Peko": (100, 50, 40), "Mirek": (110, 50, 30), "Čoud": (98.2, 9.8, 0)},
    "Doporučení": {"Jirka": (130, 50, 0), "Peko": (100, 40, 40), "Mirek": (80, 10, 40), "Čoud": (100, 40, 0)},
}
BUDGET = {"Jirka": 228, "Peko": 265, "Mirek": 265, "Čoud": 108}  # rozpočet po výjezdu (návrh 10. 12.)
EXEC = 185 + 165 + 155  # David, DJ, Kuba max, stejné ve všech variantách

def f1(x, d=1):
    t = f"{x:,.{d}f}".replace(",", " ").replace(".", ",")
    return t[:-2] if d == 1 and t.endswith(",0") else t
mx = lambda r: sum(r)


def chart():
    rows = sorted(PEOPLE, key=lambda p: -mx(p[5]))
    W, L, R, RH = 1000, 175, 40, 30
    scale = (W - L - R) / 260
    H = 40 + RH * len(rows)
    x = lambda v: L + v * scale
    s = [f'<svg viewBox="0 0 {W} {H}" width="100%" role="img" aria-label="Kaskáda odměn při 100 % plnění">']
    for v in range(0, 261, 50):
        s.append(f'<line x1="{x(v):.1f}" y1="22" x2="{x(v):.1f}" y2="{H}" stroke="#d9dde3" stroke-width="1"/>'
                 f'<text x="{x(v):.1f}" y="14" font-size="11" text-anchor="middle" fill="#667">{v}</text>')
    for i, p in enumerate(rows):
        y = 30 + i * RH
        name, role, lvl, dnes, studio, rec, mk, _ = p
        fx, var, cof = rec
        s.append(f'<text x="{L-8}" y="{y+15}" font-size="12.5" text-anchor="end" fill="#123" font-weight="600">{html.escape(name)}</text>')
        s.append(f'<rect x="{x(mk[0]):.1f}" y="{y+2}" width="{(mk[1]-mk[0])*scale:.1f}" height="20" fill="#eef1f5" rx="3"/>')
        s.append(f'<rect x="{x(0):.1f}" y="{y+6}" width="{fx*scale:.1f}" height="12" fill="#1f5fa8" rx="2"/>')
        s.append(f'<rect x="{x(fx):.1f}" y="{y+6}" width="{var*scale:.1f}" height="12" fill="#7fb2ea"/>')
        if cof:
            s.append(f'<rect x="{x(fx+var):.1f}" y="{y+6}" width="{cof*scale:.1f}" height="12" fill="#e0a23a"/>')
        s.append(f'<line x1="{x(dnes):.1f}" y1="{y+2}" x2="{x(dnes):.1f}" y2="{y+22}" stroke="#c0392b" stroke-width="2.5"/>')
        s.append(f'<text x="{x(mx(rec))+6:.1f}" y="{y+16}" font-size="11.5" fill="#123">{f1(mx(rec))}</text>')
    s.append("</svg>")
    leg = ('<p class="leg"><span style="background:#1f5fa8"></span>fix · <span style="background:#7fb2ea"></span>variabilní max · '
           '<span style="background:#e0a23a"></span>odměna spoluzakladatele · <span style="background:#eef1f5;border:1px solid #ccd"></span>tržní pásmo (orientačně) · '
           '<span style="background:#c0392b;width:3px"></span>dnes</p>')
    return "".join(s) + leg


def table():
    out = ['<table><thead><tr><th>Úroveň</th><th>Člověk a role</th><th>Dnes</th><th>Model studia 2027 (fix / max)</th>'
           '<th>Doporučení (fix + var + spoluzakl.)</th><th>Max</th><th>Trh</th><th>Poznámka</th></tr></thead><tbody>']
    for name, role, lvl, dnes, studio, rec, mk, note in PEOPLE:
        st = f"{f1(studio[0])} / {f1(studio[1])}" if studio else "mimo model"
        r = " + ".join(f1(v) for v in rec if v) if rec[2] else f"{f1(rec[0])} + {f1(rec[1])}"
        out.append(f"<tr><td>{lvl}</td><td><b>{html.escape(name)}</b> · {html.escape(role)}</td><td>{f1(dnes)}</td><td>{st}</td>"
                   f"<td>{r}</td><td><b>{f1(mx(rec))}</b></td><td style='white-space:nowrap'>{mk[0]} až {mk[1]}</td><td>{html.escape(note)}</td></tr>")
    out.append("</tbody></table>")
    return "".join(out)


def variants():
    out = ['<table><thead><tr><th>Varianta</th><th>Jirka</th><th>Peko</th><th>Mirek</th><th>Čoud</th>'
           '<th>Vedení + spoluzakl. + Čoud měsíčně</th><th>Ročně mil. Kč</th><th>Proti rozpočtu</th></tr></thead><tbody>']
    base = (sum(BUDGET.values()) + EXEC) * 12 / 1000
    out.append(f"<tr><td>Rozpočet po výjezdu</td>" + "".join(f"<td>{f1(BUDGET[k])}</td>" for k in BUDGET)
               + f"<td>{f1(sum(BUDGET.values()) + EXEC)}</td><td>{f1(base, 2)}</td><td>0</td></tr>")
    for k, v in VARIANTS.items():
        m = sum(mx(r) for r in v.values()) + EXEC
        y = m * 12 / 1000
        out.append(f"<tr><td><b>{k}</b></td>" + "".join(f"<td>{f1(mx(v[n]))}</td>" for n in BUDGET)
                   + f"<td>{f1(m)}</td><td>{f1(y, 2)}</td><td>{f1(y - base, 2)}</td></tr>")
    out.append("</tbody></table>")
    return "".join(out)


SECTIONS = [
    ("Shrnutí", """<ul>
<li><b>Tři patra nad týmem:</b> board (CEO 180 a exekutiva 155 až 185), pod ním vedení produkce (CTO a Art Director, role 100 + 40) a tým (44 až 98). Nikdo z vedení produkce ani z týmu nemá za roli víc než nejnižší maximum exekutivy (155).</li>
<li><b>Proč má David skoro nejvíc:</b> drží tři role najednou, CPO, produktový ředitel ve vedení produkce a sekretář vedení, a má nejvíc lidí pod sebou.</li>
<li><b>Čoud jako CTO nesedí na boardu,</b> je ve vedení produkce s Art Directorem a produktovým ředitelem. Proto 100 + 40 (max 140) a po revizi za 6 měsíců nejvýš 110 + 40, stále pod exekutivou.</li>
<li><b>Art Director a CTO mají stejnou cenu role (100 + 40).</b> Peko k tomu dostává 40 za spoluzakladatele, max 180 (jistých 140, dnes cca 155 bez DPH). Tvůj protinávrh měl variabilní 50 jako exekutiva.</li>
<li><b>Mirek ve variantě B:</b> senior developer 80 + 10 a stejných 40 za spoluzakladatele jako Peko, jistých 120 (dnes 110). Dorovnání rozdílu proti CTO přes vyšší částku za spoluzakladatele (60 až 100) by dalo Mirkovi víc než Pekovi za stejné postavení.</li>
<li><b>Náklad:</b> doporučení vychází na 13,62 mil. Kč ročně za vedení, spoluzakladatele a Čouda, o 2,83 míň než rozpočet po výjezdu.</li>
<li><b>Podíly na zisku nejsou v číslech:</b> Jirka 5 % (cca 92 tis. měsíčně při splnění cíle), exekutiva a spoluzakladatelé po 3 % (cca 56 tis.).</li>
</ul>"""),
    ("Kaskáda při 100 % plnění", chart() + '<p class="small">Tis. Kč měsíčně. Sloupec = doporučení, šedé pásmo = orientační trh pro roli v Brně, červená čárka = dnešní odměna.</p>'),
    ("Varianty pro vedení a spoluzakladatele", variants() + """<ul>
<li><b>Jirka:</b> CEO 130 + 50, Peko 120 + 50, Mirek 110 + 50, Čoud zůstává senior podle modelu (108).</li>
<li><b>David:</b> Peko 100 + 50 + 40, Mirek CTO 110 + 50 + 30.</li>
<li><b>Doporučení:</b> Peko 100 + 40 + 40, Mirek senior developer 80 + 10 + 40, Čoud CTO 100 + 40.</li>
</ul>"""),
    ("Celá firma po lidech", table()),
    ("Jak čtu trh", """<ul>
<li><b>Vývojáři:</b> průměr pro vývojáře softwaru a multimédií v podnikatelské sféře 90,6 tis. Kč, obvyklé rozpětí 51,6 až 143,5 (ISPV, NSP.cz, 2025). Herní vývojáři podle platy.cz 40 až 89 tis., malý vzorek.</li>
<li><b>Grafici:</b> průměr pro grafiky a multimediální umělce 58,4 tis. Kč (NSP.cz, 2025).</li>
<li><b>CTO a vedení:</b> agregátory uvádí pro CTO v Česku 224 až 244 tis. měsíčně, hlavně velké firmy a Praha (Talentup). Top manažeři v průměru 117 tis., senior manažeři v Praze 167 tis. (Expats.cz podle platy.cz).</li>
<li><b>Pásma v kaskádě jsou můj odhad</b> pro malé studio v Brně z těchto zdrojů, ne průzkum. Brno počítám zhruba o 10 až 15 % pod Prahou.</li>
</ul>"""),
    ("K rozhodnutí", """<ul>
<li>Mirek: varianta A (zůstává CTO) nebo B (senior developer, CTO Čoud).</li>
<li>Odměna spoluzakladatele: stejná pro oba (40), nebo dorovnání Mirkova rozdílu.</li>
<li>Čoud jako CTO: 100 + 40 a revize za 6 měsíců; podíl ze zisku ano nebo ne (není na boardu).</li>
<li>Peko: role 100 + 40 jako CTO, nebo 100 + 50 jako exekutiva.</li>
<li>Tomáš: potvrdit 37,8 a cíl 40 + 3,8.</li>
<li>Peko dnes: 187 s DPH (171 h × 1 090 Kč), nebo 245 (průměr faktur včetně jiných plnění).</li>
</ul>"""),
]

CSS = PRINT_CSS + """
.leg{font-size:11px;color:#445;margin:6px 0 0}.leg span{display:inline-block;width:12px;height:10px;margin:0 4px 0 10px;vertical-align:middle;border-radius:2px}
.small{font-size:11px;color:#556}table{font-size:10px}td,th{padding:3px 5px!important}"""
body = "".join(f'<section><h2><span class="no">{i}</span>{t}</h2>{b}</section>' for i, (t, b) in enumerate(SECTIONS, 1))
out = HERE / "kaskada-odmen-2027.html"
out.write_text(f'<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><title>Kaskáda odměn 2027</title><style>{CSS}</style></head>'
               f'<body><div class="page"><header><h1>Kaskáda odměn 2027</h1><div class="meta">návrh k jednání, stav 16. 12. 2026 · NOXGAMES · důvěrné</div>'
               f'<div class="origin"><p>Dnes, model studia, návrhy a doporučení pro všechny ve firmě. Tis. Kč měsíčně, max při 100 % plnění, bez podílů na zisku.</p></div></header>'
               f'{body}<footer>Důvěrné, jen pro vedení · Zdroj: kaskada_odmen_2027.py</footer></div></body></html>')
pdf = HERE / "kaskada-odmen-2027.pdf"
pdf.unlink(missing_ok=True)
run = subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu",
                      "--no-pdf-header-footer", f"--print-to-pdf={pdf}", out.as_uri()], capture_output=True)
if not pdf.exists() or b"%%EOF" not in pdf.read_bytes()[-64:]:
    sys.exit(f"PDF export failed: {run.stderr.decode()[-500:]}")
shutil.copy(pdf, Path.home() / "Downloads" / pdf.name)
print(pdf)
