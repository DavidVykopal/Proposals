#!/usr/bin/env python3
"""Kaskáda odměn 2027, úsporná varianta: protiukázka k hlavní kaskádě, vedení poměrově snížené na potřebný příspěvek 2,50 mil. USD.

Usage: python3 -I kaskada_uspora_2027.py   -> kaskada-uspora-2027.html + .pdf, PDF copied to ~/Downloads
Důvěrné (jmenovité platy): jen lokálně, nenahrávat do hubu.
Čísla v tis. Kč měsíčně. Max = fix + plná variabilní + odměna spoluzakladatele; podíl na výsledku zvlášť (při splnění cíle, přepočtený na měsíc).
Edit PEOPLE / VARIANTS below, then rerun.
"""
import html, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "Q4Plan"))
from render import PRINT_CSS  # noqa: E402

# name, role, level, dnes, studio (model 2027: fix, max), rec (fix, var, cofounder), market (lo, hi), note
PEOPLE = [
    ("Jirka", "CEO", "Rada majitelů", 85, None, (130, 65, 0), (150, 250), "5 % podíl a rozdělení zisku navíc; dnes 16,1 mzda + 69 TM a licence bez DPH"),
    ("Peko", "Art Director, spoluzakladatel", "Vedení produkce", 187, None, (100, 40, 40), (90, 150), "3 % podíl navíc; dnes 187 jeho částka, firma k ní platí DPH"),
    ("Mirek", "Senior developer, spoluzakladatel (var. B)", "Spoluzakladatel", 110, None, (80, 10, 70), (80, 120), "3 % podíl navíc; odměna spoluzakladatele včetně dorovnání 20 (před snížením 50 + 20); ve var. A CTO"),
    ("Čoud", "CTO (var. B), mimo board", "Vedení produkce", 82.5, (98.2, 108.0), (100, 40, 0), (110, 180), "bez podílu, podíl z poolu týmu 5 % poměrem k platu; ve var. A zůstává senior (108)"),
    ("David", "CPO: produktový ředitel a sekretář vedení", "Exekutiva", 111, None, (120, 60, 0), (120, 200), "3 % podíl navíc; nejvíc lidí pod sebou"),
    ("DJ", "Operations a finance", "Exekutiva", 80, None, (110, 55, 0), (110, 180), "3 % podíl navíc"),
    ("Kuba", "Marketing a UA", "Exekutiva", 82, None, (105, 52.5, 0), (100, 170), "3 % podíl navíc"),
    ("Milan", "Programátor, senior", "Tým", 71.4, (85.0, 93.5), (85, 8.5, 0), (80, 120), "dohoda 85 od 1. 1."),
    ("Aldy", "Game designer, project lead Sector", "Tým", 73.4, (85.0, 97.8), (85, 12.8, 0), (65, 100), ""),
    ("Karlík", "Game designer, project lead Red Command", "Tým", 49.1, (78.6, 90.4), (78.6, 11.8, 0), (65, 100), "narovnání ve dvou krocích"),
    ("Richi", "UA lead, vůdčí pozice", "Tým", 89.4, (79.4, 87.3), (92, 23, 0), (70, 110), "dnes 79,4 + dočasné zvýšení 10; 2027 fix 92 a variabilní 25 % za vůdčí pozici"),
    ("Hutis", "QA lead, DevOps", "Tým", 45.3, (77.8, 89.5), (77.8, 11.7, 0), (55, 90), "narovnání ve dvou krocích"),
    ("Akimo", "Publishing a LiveOps lead", "Tým", 62.9, (77.6, 89.3), (77.6, 11.7, 0), (60, 95), ""),
    ("Ondra", "Grafik MKT, senior", "Tým", 58.8, (64.5, 70.9), (64.5, 6.4, 0), (50, 75), ""),
    ("Ruda", "Video a motion, senior", "Tým", 42.8, (54.1, 59.5), (54.1, 5.4, 0), (45, 70), ""),
    ("David C.", "Grafik DEV, junior", "Tým", 36.8, (41.6, 45.8), (41.6, 4.2, 0), (35, 50), "Calta"),
    ("Tomáš", "QA a komunita, junior", "Tým", 37.8, None, (40, 3.8, 0), (35, 50), "Všetečka; po zkušební době 225 Kč/h, tj. 37,8; lehce pod Caltou"),
]
# Variants for the leadership block (max per month): Jirka's proposal, David's counter, recommendation.
VARIANTS = {
    "Jirka": {"Jirka": (130, 65, 0), "Peko": (120, 50, 0), "Mirek": (110, 50, 0), "Čoud": (98.2, 9.8, 0)},
    "David": {"Jirka": (130, 65, 0), "Peko": (100, 50, 40), "Mirek": (110, 50, 30), "Čoud": (98.2, 9.8, 0)},
    "Doporučení A: Mirek CTO": {"Jirka": (130, 65, 0), "Peko": (100, 40, 40), "Mirek": (100, 40, 50), "Čoud": (98.2, 9.8, 0)},
    "Doporučení B: Čoud CTO": {"Jirka": (130, 65, 0), "Peko": (100, 40, 40), "Mirek": (80, 10, 70), "Čoud": (100, 40, 0)},
}
BUDGET = {"Jirka": 228, "Peko": 265, "Mirek": 265, "Čoud": 108}  # rozpočet po výjezdu (návrh 10. 12.)
EXEC_BUDGET = 185 + 165 + 155  # v rozpočtu po výjezdu
# Potřebný příspěvek (Rozpočet po výjezdu, kap. 1): zisk 1,0 + provozní náklady + podíly a pool, mil. USD při kurzu 22.
PROVOZ_BUDGET = 32.85   # mil. Kč, hlavní rozpočet po výjezdu, mzdy při 100 % plnění, tým beze změny
KURZ_BUDGET = 22.0
SHARES_KC = 5.60        # podíly vedení 4,48 + pool týmu 1,12 mil. Kč při cíli
TARGET_USD = 2.50       # cílový potřebný příspěvek (David 17. 12.)
SCALED = {"Jirka", "Peko", "Mirek", "Čoud", "David", "DJ", "Kuba"}  # vedení, spoluzakladatelé a Čoud jako CTO; tým beze změny
ORIG = {p[0]: p[5] for p in PEOPLE}
ORIG_VARIANTS = {k: dict(v) for k, v in VARIANTS.items()}
SCALE_KEYS = ("Doporučení A: Mirek CTO", "Doporučení B: Čoud CTO")
half = lambda v: round(v * 2) / 2


def scaled(rec, k):
    return tuple(half(v * k) for v in rec)


def need_usd(k, variant):
    v = {n: (scaled(r, k) if not (variant.startswith("Doporučení A") and n == "Čoud") else r) for n, r in ORIG_VARIANTS[variant].items()}
    exe = sum(sum(scaled(ORIG[n], k)) for n in ("David", "DJ", "Kuba"))
    block = (sum(sum(r) for r in v.values()) + exe) * 12 / 1000
    budget = (sum(BUDGET.values()) + EXEC_BUDGET) * 12 / 1000
    return 1.0 + (PROVOZ_BUDGET - budget + block) / KURZ_BUDGET + SHARES_KC / KURZ_BUDGET


K = 1.0
while max(need_usd(K, v) for v in SCALE_KEYS) > TARGET_USD:
    K = round(K - 0.001, 3)
PEOPLE = [p[:5] + ((scaled(p[5], K) if p[0] in SCALED else p[5]),) + p[6:] for p in PEOPLE]
for key in SCALE_KEYS:
    VARIANTS[key] = {n: (scaled(r, K) if not (key.startswith("Doporučení A") and n == "Čoud") else r) for n, r in VARIANTS[key].items()}
REC = {p[0]: p[5] for p in PEOPLE}
EXEC_ORIG = sum(sum(ORIG[n]) for n in ("David", "DJ", "Kuba"))  # původní návrhy Jirky a Davida počítají s exekutivou 502,5
EXEC = sum(sum(REC[n]) for n in ("David", "DJ", "Kuba"))
GOAL_KC = 1000 * 22.4  # cíl zisku 1 mil. USD v tis. Kč ročně (stejně jako odmeny_pdf_2027.py)
POOL = 0.05            # pool týmu, dělí se poměrem k fixu (tým včetně Čouda)
SHARE = {"Jirka": 0.05, "Peko": 0.03, "Mirek": 0.03, "David": 0.03, "DJ": 0.03, "Kuba": 0.03}
POOL_FIX = sum(p[5][0] for p in PEOPLE if p[0] not in SHARE)


def share_m(p):
    """Podíl na výsledku při splnění cíle, tis. Kč měsíčně."""
    rate = SHARE.get(p[0], POOL * p[5][0] / POOL_FIX)
    return rate * GOAL_KC / 12

def f1(x, d=1):
    t = f"{x:,.{d}f}".replace(",", " ").replace(".", ",")
    return t[:-2] if d == 1 and t.endswith(",0") else t
mx = lambda r: sum(r)


def chart():
    rows = sorted(PEOPLE, key=lambda p: -(mx(p[5]) + share_m(p)))
    W, L, R, RH = 1000, 175, 95, 26
    scale = (W - L - R) / 300
    H = 40 + RH * len(rows)
    x = lambda v: L + v * scale
    s = [f'<svg viewBox="0 0 {W} {H}" width="100%" role="img" aria-label="Kaskáda odměn při 100 % plnění">']
    for v in range(0, 301, 50):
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
        sh = share_m(p)
        s.append(f'<rect x="{x(mx(rec)):.1f}" y="{y+6}" width="{sh*scale:.1f}" height="12" fill="#2e9e6e"/>')
        s.append(f'<line x1="{x(dnes):.1f}" y1="{y+2}" x2="{x(dnes):.1f}" y2="{y+22}" stroke="#c0392b" stroke-width="2.5"/>')
        s.append(f'<text x="{x(mx(rec)+sh)+6:.1f}" y="{y+16}" font-size="11.5" fill="#123">{f1(mx(rec))} + {f1(sh)}</text>')
    s.append("</svg>")
    leg = ('<p class="leg"><span style="background:#1f5fa8"></span>fix · <span style="background:#7fb2ea"></span>variabilní max · '
           '<span style="background:#e0a23a"></span>odměna spoluzakladatele · <span style="background:#2e9e6e"></span>podíl na výsledku při cíli · <span style="background:#eef1f5;border:1px solid #ccd"></span>tržní pásmo (orientačně) · '
           '<span style="background:#c0392b;width:3px"></span>dnes</p>')
    return "".join(s) + leg


def table():
    out = ['<table><thead><tr><th>Úroveň</th><th>Člověk a role</th><th>Dnes</th><th>Model studia 2027 (fix / max)</th>'
           '<th>Doporučení (fix + var + spoluzakl.)</th><th>Max</th><th>Podíl při cíli</th><th>Max s podílem</th><th>Trh</th><th>Poznámka</th></tr></thead><tbody>']
    for p in PEOPLE:
        name, role, lvl, dnes, studio, rec, mk, note = p
        sh = share_m(p)
        st = f"{f1(studio[0])} / {f1(studio[1])}" if studio else "mimo model"
        r = " + ".join(f1(v) for v in rec if v) if rec[2] else f"{f1(rec[0])} + {f1(rec[1])}"
        out.append(f"<tr><td>{lvl}</td><td><b>{html.escape(name)}</b> · {html.escape(role)}</td><td>{f1(dnes)}</td><td>{st}</td>"
                   f"<td>{r}</td><td><b>{f1(mx(rec))}</b></td><td>{f1(sh)}</td><td><b>{f1(mx(rec) + sh)}</b></td><td style='white-space:nowrap'>{mk[0]} až {mk[1]}</td><td>{html.escape(note)}</td></tr>")
    out.append("</tbody></table>")
    return "".join(out)


def variants():
    out = ['<table><thead><tr><th>Varianta</th><th>Jirka</th><th>Peko</th><th>Mirek</th><th>Čoud</th>'
           '<th>Vedení + spoluzakl. + Čoud měsíčně</th><th>Ročně mil. Kč</th><th>Proti rozpočtu</th></tr></thead><tbody>']
    base = (sum(BUDGET.values()) + EXEC_BUDGET) * 12 / 1000
    out.append(f"<tr><td>Rozpočet po výjezdu</td>" + "".join(f"<td>{f1(BUDGET[k])}</td>" for k in BUDGET)
               + f"<td>{f1(sum(BUDGET.values()) + EXEC_BUDGET)}</td><td>{f1(base, 2)}</td><td>0</td></tr>")
    for k, v in VARIANTS.items():
        m = sum(mx(r) for r in v.values()) + (EXEC if k in SCALE_KEYS else EXEC_ORIG)
        y = m * 12 / 1000
        out.append(f"<tr><td><b>{k}</b></td>" + "".join(f"<td>{f1(mx(v[n]))}</td>" for n in BUDGET)
                   + f"<td>{f1(m)}</td><td>{f1(y, 2)}</td><td>{f1(y - base, 2)}</td></tr>")
    out.append("</tbody></table>")
    return "".join(out)


def cost(k):
    return (sum(mx(r) for r in VARIANTS[k].values()) + EXEC) * 12 / 1000
BASE = (sum(BUDGET.values()) + EXEC_BUDGET) * 12 / 1000
CA, CB = cost("Doporučení A: Mirek CTO"), cost("Doporučení B: Čoud CTO")

SECTIONS = [
    ("Shrnutí", "<ul>" + "".join(f"<li>{t}</li>" for t in [
        f"<b>Kaskáda je poměrově snížená na {f1(K * 100)} % původního návrhu</b> u boardu, spoluzakladatelů a Čouda jako CTO, aby potřebný příspěvek vyšel nejvýš {f1(TARGET_USD, 2)} mil. USD (A {f1(need_usd(K, SCALE_KEYS[0]), 2)}, B {f1(need_usd(K, SCALE_KEYS[1]), 2)}; s hlavním rozpočtem po výjezdu bylo 2,74). Tým zůstává podle modelu studia, podíly beze změny.",
        f"<b>Board, variabilní 50 % fixu:</b> CEO {f1(REC['Jirka'][0])} + {f1(REC['Jirka'][1])} (max {f1(mx(REC['Jirka']))}), David {f1(REC['David'][0])} + {f1(REC['David'][1])}, DJ {f1(REC['DJ'][0])} + {f1(REC['DJ'][1])}, Kuba {f1(REC['Kuba'][0])} + {f1(REC['Kuba'][1])}. Jirka má nejvíc a k tomu podíl 5 % a rozdělení zisku.",
        f"<b>Vedení produkce má jednu cenu role, {f1(REC['Čoud'][0])} + {f1(REC['Čoud'][1])}:</b> CTO, Art Director i produktový ředitel.",
        f"<b>Peko:</b> Art Director {f1(REC['Peko'][0])} + {f1(REC['Peko'][1])} a {f1(REC['Peko'][2])} za spoluzakladatele, max {f1(mx(REC['Peko']))}, jistých {f1(REC['Peko'][0] + REC['Peko'][2])}. Dnes 187 a firma k tomu platí DPH.",
        (lambda a, b: f"<b>Mirek si vybere:</b> A, CTO {f1(a[0])} + {f1(a[1])} a {f1(a[2])} za spoluzakladatele (max {f1(mx(a))}, jistých {f1(a[0] + a[2])}), nebo B, senior developer {f1(b[0])} + {f1(b[1])} a {f1(b[2])} za spoluzakladatele včetně dorovnání (max {f1(mx(b))}, jistých {f1(b[0] + b[2])}).")(VARIANTS[SCALE_KEYS[0]]['Mirek'], REC['Mirek']),
        f"<b>Čoud jako CTO (varianta B):</b> {f1(REC['Čoud'][0])} + {f1(REC['Čoud'][1])}, bez vlastního podílu, podíl z poolu týmu 5 % poměrem k platu.",
        f"<b>Nikdo pod boardem nemá za roli víc než nejnižší maximum exekutivy</b> (Kuba {f1(mx(REC['Kuba']))}).",
        f"<b>Podíl na výsledku je v kaskádě zeleně:</b> při splnění cíle 1 mil. USD Jirka 5 % (cca {f1(0.05 * GOAL_KC / 12)} měsíčně), board a spoluzakladatelé 3 % (cca {f1(0.03 * GOAL_KC / 12)}), tým z poolu 5 % poměrem k fixu. Vyplácí se jednou ročně po uzávěrce, pod polovinou cíle nic.",
        f"<b>Náklad bez podílů:</b> A {f1(CA, 2)} a B {f1(CB, 2)} mil. Kč ročně za board, spoluzakladatele a Čouda, o {f1(BASE - max(CA, CB), 2)} míň než rozpočet po výjezdu (16,45). Provozní náklady firmy cca {f1(PROVOZ_BUDGET - BASE + max(CA, CB), 2)} mil. Kč místo 32,85.",
    ]) + "</ul>"),
    ("Kaskáda při 100 % plnění", chart() + '<p class="small">Tis. Kč měsíčně. Sloupec = doporučení včetně podílu na výsledku při splnění cíle (přepočteno na měsíc), šedé pásmo = orientační trh pro roli v Brně, červená čárka = dnešní odměna.</p>'),
    ("Varianty pro vedení a spoluzakladatele", variants() + """<ul>
<li><b>Jirka:</b> CEO 130 + 65 (pravidlo 50 % fixu), Peko 120 + 50, Mirek 110 + 50, Čoud zůstává senior podle modelu (108).</li>
<li><b>David:</b> Peko 100 + 50 + 40, Mirek CTO 110 + 50 + 30.</li>
<li><b>Doporučení A a B:</b> původní doporučení (Peko 100 + 40 + 40, Mirek CTO 100 + 40 + 50 nebo senior 80 + 10 + 50 + 20, Čoud CTO 100 + 40) poměrově snížené na """ + f1(K * 100) + """ %. Čoud ve variantě A zůstává senior podle modelu týmu (108).</li>
</ul>"""),
    ("Celá firma po lidech", table()),
    ("Jak čtu trh", """<ul>
<li><b>Vývojáři:</b> průměr pro vývojáře softwaru a multimédií v podnikatelské sféře 90,6 tis. Kč, obvyklé rozpětí 51,6 až 143,5 (ISPV, NSP.cz, 2025). Herní vývojáři podle platy.cz 40 až 89 tis., malý vzorek.</li>
<li><b>Grafici:</b> průměr pro grafiky a multimediální umělce 58,4 tis. Kč (NSP.cz, 2025).</li>
<li><b>CTO a vedení:</b> agregátory uvádí pro CTO v Česku 224 až 244 tis. měsíčně, hlavně velké firmy a Praha (Talentup). Top manažeři v průměru 117 tis., senior manažeři v Praze 167 tis. (Expats.cz podle platy.cz).</li>
<li><b>Pásma v kaskádě jsou můj odhad</b> pro malé studio v Brně z těchto zdrojů, ne průzkum. Brno počítám zhruba o 10 až 15 % pod Prahou.</li>
</ul>"""),
    ("K rozhodnutí", """<ul>
<li>Mirek: volba mezi A a B, obě s plným úvazkem.</li>
</ul>"""),
]

CSS = PRINT_CSS + """
.leg{font-size:11px;color:#445;margin:6px 0 0}.leg span{display:inline-block;width:12px;height:10px;margin:0 4px 0 10px;vertical-align:middle;border-radius:2px}
.small{font-size:11px;color:#556}table{font-size:10px}td,th{padding:3px 5px!important}"""
body = "".join(f'<section><h2><span class="no">{i}</span>{t}</h2>{b}</section>' for i, (t, b) in enumerate(SECTIONS, 1))
out = HERE / "kaskada-uspora-2027.html"
out.write_text(f'<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><title>Kaskáda odměn 2027, úsporná varianta</title><style>{CSS}</style></head>'
               f'<body><div class="page"><header><h1>Kaskáda odměn 2027: úsporná varianta</h1><div class="meta">protiukázka k hlavní kaskádě, stav 17. 12. 2026 · NOXGAMES · důvěrné</div>'
               f'<div class="origin"><p>Co by znamenalo stáhnout potřebný příspěvek na 2,50 mil. USD jen přes odměny vedení. Hlavní návrh je v kaskádě odměn 2027, tohle je průchozí úsporné opatření pro případ, že rok nepůjde podle plánu. Tis. Kč měsíčně, max při 100 % plnění, podíl na výsledku při splnění cíle zvlášť (zeleně).</p></div></header>'
               f'{body}<footer>Důvěrné, jen pro vedení · Zdroj: kaskada_uspora_2027.py</footer></div></body></html>')
pdf = HERE / "kaskada-uspora-2027.pdf"
pdf.unlink(missing_ok=True)
run = subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu",
                      "--no-pdf-header-footer", f"--print-to-pdf={pdf}", out.as_uri()], capture_output=True)
if not pdf.exists() or b"%%EOF" not in pdf.read_bytes()[-64:]:
    sys.exit(f"PDF export failed: {run.stderr.decode()[-500:]}")
shutil.copy(pdf, Path.home() / "Downloads" / "Odmeny_vedeni_2027" / "07-kaskada-uspora-2027.pdf")
print(pdf)
