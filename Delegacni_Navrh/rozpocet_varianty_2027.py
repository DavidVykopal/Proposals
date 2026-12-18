#!/usr/bin/env python3
"""Rozpočet firmy 2027 ve čtyřech variantách: nejdražší, úspory na mzdách, úspory na mzdách i nákladech, jen úspory na nákladech.

Usage: python3 -I rozpocet_varianty_2027.py   -> rozpocet-varianty-2027.html + .pdf, PDF do ~/Downloads/Odmeny_vedeni_2027/08-...
Vstupy: Rozpočet po výjezdu (hlavní 32,85, zredukovaný 29,75; mzdy 24,05 z toho blok vedení 16,45), kaskáda odměn 2027
(hlavní) a kaskáda úspora (75,7 %). Šance A/B/C z Propočtu k cíli (kap. 6) proložené normálním rozdělením přes dva body.
Důvěrné (jmenovité mzdy vedení): jen lokálně.
"""
import html, shutil, subprocess, sys
from pathlib import Path
from statistics import NormalDist

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "Q4Plan"))
from render import PRINT_CSS  # noqa: E402

KURZ = 22.0
ZISK, PODILY = 1.0, 0.25            # mil. USD: cíl zisku, podíly vedení a pool týmu
MZDY_BUDGET, BLOK_BUDGET = 24.05, 16.45
OSTATNI = {"plné": 8.80, "zredukované": 29.75 - 24.05}   # ostatní náklady, mil. Kč
RICHI = (115 - 87.3) * 12 / 1000    # UA lead 92 + 23 místo modelu 87,3 (17. 12.)
K = 0.757                           # kaskáda úspora

# blok vedení, tis. Kč měsíčně max (fix, variabilní, spoluzakladatel)
LEAD = {
    "Jirka (CEO)": (130, 65, 0), "David (CPO)": (120, 60, 0), "DJ": (110, 55, 0), "Kuba": (105, 52.5, 0),
    "Peko (Art Director)": (100, 40, 40),
}
MIREK = {"A": (100, 40, 50), "B": (80, 10, 70)}      # A CTO, B senior developer (50 + dorovnání 20)
COUD = {"A": (98.2, 9.8, 0), "B": (100, 40, 0)}     # A zůstává senior (tým, nesnižuje se), B CTO
half = lambda v: round(v * 2) / 2


def blok(var, k=1.0):
    rows = {n: tuple(half(x * k) for x in r) for n, r in LEAD.items()}
    rows["Mirek"] = tuple(half(x * k) for x in MIREK[var])
    rows["Čoud"] = COUD[var] if var == "A" else tuple(half(x * k) for x in COUD[var])
    return rows


def blok_mil(var, k=1.0):
    return sum(sum(r) for r in blok(var, k).values()) * 12 / 1000


BLOK = {"plné": max(blok_mil("A"), blok_mil("B")), "úsporné": max(blok_mil("A", K), blok_mil("B", K))}
VARIANTS = [  # název, mzdy vedení, ostatní, popis
    ("1. Nejdražší", "plné", "plné", "mzdy podle kaskády odměn, ostatní náklady podle hlavního rozpočtu"),
    ("2. Úspory na mzdách", "úsporné", "plné", "kaskáda úspora (vedení na 75,7 %), ostatní náklady plné"),
    ("3. Úspory na mzdách i nákladech", "úsporné", "zredukované", "kaskáda úspora a zredukovaný rozpočet ze 14. 12."),
    ("4. Jen úspory na nákladech", "plné", "zredukované", "mzdy podle kaskády odměn, zredukovaný rozpočet ze 14. 12."),
]
TYM = MZDY_BUDGET - BLOK_BUDGET + RICHI

# šance: normální rozdělení proložené body (potřeba 2,74 a 2,60 mil. USD) z Propočtu k cíli, kap. 6
POINTS = {"A": ((2.74, 0.22), (2.60, 0.33)), "B": ((2.74, 0.37), (2.60, 0.50)), "C": ((2.74, 0.61), (2.60, 0.74))}
N01 = NormalDist()


def chance(scen, need):
    (n1, p1), (n2, p2) = POINTS[scen]
    z1, z2 = N01.inv_cdf(1 - p1), N01.inv_cdf(1 - p2)
    sd = (n1 - n2) / (z1 - z2)
    mu = n1 - z1 * sd
    return 1 - NormalDist(mu, sd).cdf(need)


def f1(x, d=2):
    t = f"{x:,.{d}f}".replace(",", " ").replace(".", ",")
    return t


def calc(v):
    name, bl, ost, desc = v
    mzdy = TYM + BLOK[bl]
    total = mzdy + OSTATNI[ost]
    need = ZISK + total / KURZ + PODILY
    return dict(name=name, desc=desc, blok=BLOK[bl], tym=TYM, ost=OSTATNI[ost], total=total, usd=total / KURZ, need=need,
                ch={s: chance(s, need) for s in "ABC"})


R = [calc(v) for v in VARIANTS]
REF = dict(name="Rozpočet po výjezdu (14. 12.)", blok=BLOK_BUDGET, tym=MZDY_BUDGET - BLOK_BUDGET, ost=8.80, total=32.85,
           usd=32.85 / KURZ, need=ZISK + 32.85 / KURZ + PODILY, ch={s: chance(s, ZISK + 32.85 / KURZ + PODILY) for s in "ABC"})


def pct(p):
    return f"{round(p * 100)} %"


def hero():
    cells = "".join(f'<div><b>{f1(r["total"])}</b><span>{html.escape(r["name"][3:])}: mil. Kč, potřeba {f1(r["need"])} mil. USD, '
                    f'šance C {pct(r["ch"]["C"])}</span></div>' for r in R)
    return f'<div class="hero">{cells}</div>'


def chart():
    rows = [REF] + R
    W, L, RM, RH = 1000, 230, 150, 34
    scale = (W - L - RM) / 34
    H = 30 + RH * len(rows)
    x = lambda v: L + v * scale
    s = [f'<svg viewBox="0 0 {W} {H}" width="100%" role="img" aria-label="Provozní náklady 2027 ve variantách">']
    for v in range(0, 35, 5):
        s.append(f'<line x1="{x(v):.1f}" y1="18" x2="{x(v):.1f}" y2="{H}" stroke="#d9dde3"/>'
                 f'<text x="{x(v):.1f}" y="12" font-size="11" text-anchor="middle" fill="#667">{v}</text>')
    for i, r in enumerate(rows):
        y = 24 + i * RH
        lab = r["name"]
        s.append(f'<text x="{L-8}" y="{y+17}" font-size="12" text-anchor="end" fill="#123" font-weight="{600 if i else 400}">{html.escape(lab)}</text>')
        acc = 0
        for val, col in ((r["blok"], "#1f5fa8"), (r["tym"], "#7fb2ea"), (r["ost"], "#e0a23a")):
            s.append(f'<rect x="{x(acc):.1f}" y="{y+5}" width="{val*scale:.1f}" height="16" fill="{col}"/>')
            acc += val
        s.append(f'<text x="{x(acc)+6:.1f}" y="{y+17}" font-size="11.5" fill="#123">{f1(acc)} · potřeba {f1(r["need"])} · C {pct(r["ch"]["C"])}</text>')
    s.append("</svg>")
    leg = ('<p class="leg"><span style="background:#1f5fa8"></span>mzdy vedení, spoluzakladatelů a Čouda · '
           '<span style="background:#7fb2ea"></span>mzdy týmu · <span style="background:#e0a23a"></span>ostatní náklady</p>')
    return "".join(s) + leg


def table():
    rows = [REF] + R
    head = "".join(f"<th>{html.escape(r['name'])}</th>" for r in rows)
    def line(lab, fn, bold=False):
        cells = "".join(f"<td>{'<b>' if bold else ''}{fn(r)}{'</b>' if bold else ''}</td>" for r in rows)
        return f"<tr><td>{lab}</td>{cells}</tr>"
    body = [
        line("Mzdy vedení, spoluzakladatelů a Čouda", lambda r: f1(r["blok"])),
        line("Mzdy týmu", lambda r: f1(r["tym"])),
        line("Ostatní náklady", lambda r: f1(r["ost"])),
        line("Provozní náklady celkem, mil. Kč", lambda r: f1(r["total"]), True),
        line("v mil. USD", lambda r: f1(r["usd"])),
        line("Proti rozpočtu po výjezdu, mil. Kč", lambda r: f1(r["total"] - REF["total"]) if r is not REF else "0"),
        line("Potřebný příspěvek, mil. USD", lambda r: f1(r["need"]), True),
        line("Šance A, dnešní roadmapa", lambda r: pct(r["ch"]["A"])),
        line("Šance B, většina v Q1", lambda r: pct(r["ch"]["B"])),
        line("Šance C, Q1 a v Q2 navíc", lambda r: pct(r["ch"]["C"]), True),
    ]
    return f'<table class="sc"><thead><tr><th>Mil. Kč ročně</th>{head}</tr></thead><tbody>{"".join(body)}</tbody></table>'


def lead_table():
    cols = [("Plné A", blok("A")), ("Plné B", blok("B")), ("Úsporné A", blok("A", K)), ("Úsporné B", blok("B", K))]
    names = list(cols[0][1].keys())
    out = ['<table class="sc"><thead><tr><th>Tis. Kč měsíčně, max</th>' + "".join(f"<th>{c}</th>" for c, _ in cols) + "</tr></thead><tbody>"]
    for n in names:
        cells = "".join(f"<td>{f1(sum(b[n]), 1)}<br><small>{' + '.join(f1(x, 1) for x in b[n] if x)}</small></td>" for _, b in cols)
        out.append(f"<tr><td><b>{html.escape(n)}</b></td>{cells}</tr>")
    out.append("<tr><td><b>Ročně, mil. Kč</b></td>" + "".join(f"<td><b>{f1(sum(sum(r) for r in b.values()) * 12 / 1000)}</b></td>" for _, b in cols) + "</tr>")
    out.append("</tbody></table>")
    return "".join(out)


best = max(R, key=lambda r: r["ch"]["C"])
SECTIONS = [
    ("Čtyři varianty", hero() + f"""<ul>
<li><b>Nejdražší varianta</b> je aktualizovaný rozpočet: mzdy vedení podle kaskády odměn 2027, Richi jako UA lead, ostatní náklady podle rozpočtu po výjezdu. Vychází {f1(R[0]['total'])} mil. Kč, o {f1(REF['total'] - R[0]['total'])} míň než rozpočet po výjezdu, protože nové odměny vedení jsou nižší než návrh z 10. 12.</li>
<li><b>Úspory na mzdách</b> jsou kaskáda úspora: board, spoluzakladatelé a Čoud jako CTO poměrově na 75,7 %, tým a podíly beze změny. Ušetří {f1(BLOK['plné'] - BLOK['úsporné'])} mil. Kč.</li>
<li><b>Úspory na nákladech</b> jsou zredukovaný rozpočet ze 14. 12.: konference, vzdělávání, externisté a rezervy na polovinu nebo zrušit, rezervy 5 % místo 10 %. Ušetří {f1(OSTATNI['plné'] - OSTATNI['zredukované'])} mil. Kč a mzdy nemění.</li>
<li><b>Minimum 68 % ve scénáři C</b> splní {", ".join(r['name'][3:].lower() for r in R if r['ch']['C'] >= 0.68) or "žádná varianta"}. Nejvyšší šanci má {best['name'][3:].lower()} ({pct(best['ch']['C'])}).</li>
</ul>"""),
    ("Provozní náklady ve variantách", chart() + '<p class="small">Mil. Kč ročně, mzdy při 100 % plnění. Bez UA a bez podílů ze zisku. Potřebný příspěvek = zisk 1,0 + náklady + podíly a pool 0,25 mil. USD, kurz 22.</p>'),
    ("Srovnání a šance na cíl", table() + """<ul>
<li><b>Šance</b> jsou ze scénářů Propočtu k cíli (RC 30, Sector 50, realistické skluzy), přepočtené na potřebný příspěvek každé varianty. Jsou orientační.</li>
<li><b>Každý 1 mil. Kč úspory</b> snižuje potřebný příspěvek o 45 tis. USD.</li></ul>"""),
    ("Mzdy vedení ve variantách", lead_table() + f"""<ul>
<li><b>Do rozpočtu jde dražší z variant A a B</b> (plné {f1(BLOK['plné'])}, úsporné {f1(BLOK['úsporné'])} mil. Kč). A: Mirek CTO, Čoud zůstává senior. B: Čoud CTO, Mirek senior developer.</li>
<li><b>Čoud ve variantě A</b> zůstává v týmu podle modelu (108) a úspora se ho netýká.</li>
<li><b>Mirek</b> má odměnu spoluzakladatele 50 jako v kaskádě odměn (ve variantě B včetně dorovnání 20). Jeho PDF a dekret mají zatím 30, rozdíl je 0,24 mil. Kč ročně.</li></ul>"""),
    ("Co se proti rozpočtu po výjezdu mění", f"""<ul>
<li><b>Mzdy vedení:</b> {f1(BLOK_BUDGET)} mil. Kč z návrhu 10. 12. nahrazuje kaskáda odměn 2027 ({f1(BLOK['plné'])}), nebo úsporná kaskáda ({f1(BLOK['úsporné'])}).</li>
<li><b>Richi:</b> UA lead s vůdčí pozicí, fix 92 a variabilní 25 %, max 115 místo 87,3 podle modelu, +{f1(RICHI)} mil. Kč ročně. Dočasné zvýšení o 10 platí už teď.</li>
<li><b>Tým jinak beze změny:</b> mzdy týmu Produkce 6,34 a Marketingu 2,55 podle rozpočtu po výjezdu.</li>
<li><b>K ověření:</b> Tomáš (QA a komunita, 43,8 max) nastoupil po uzavření mezd týmu. Pokud v nich není, je to +0,53 mil. Kč ve všech variantách.</li>
<li><b>Mimo provozní náklady</b> zůstává UA a testování (30,76, při deseti hrách 32,32), podíly vedení 4,48 a pool týmu 1,12 jen z výsledku, letní výjezd 0,09 jen při plnění.</li></ul>"""),
]

CSS = PRINT_CSS + """
.leg{font-size:11px;color:#445;margin:6px 0 0}.leg span{display:inline-block;width:12px;height:10px;margin:0 4px 0 10px;vertical-align:middle;border-radius:2px}
.small{font-size:10.5px;color:#556}table{font-size:10px}td,th{padding:3px 5px!important}table.sc td{text-align:right}table.sc td:first-child{text-align:left}
table small{color:#667}
.hero{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:4px 0 12px}.hero div{border:1px solid #d9dde3;border-radius:8px;padding:10px 12px;background:#f6f8fb}
.hero b{display:block;font-size:22px;color:#1f5fa8}.hero span{font-size:10.5px;color:#445}"""
body = "".join(f'<section><h2><span class="no">{i}</span>{t}</h2>{b}</section>' for i, (t, b) in enumerate(SECTIONS, 1))
out = HERE / "rozpocet-varianty-2027.html"
out.write_text(f'<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><title>Rozpočet 2027 ve čtyřech variantách</title><style>{CSS}</style></head>'
               f'<body><div class="page"><header><h1>Rozpočet 2027 ve čtyřech variantách</h1><div class="meta">aktualizace rozpočtu po výjezdu, stav 17. 12. 2026 · NOXGAMES · důvěrné</div>'
               f'<div class="origin"><p>Provozní náklady firmy 2027 s novými odměnami vedení: nejdražší verze, úspory na mzdách, úspory na mzdách i nákladech a jen úspory na nákladech. Mil. Kč ročně, mzdy při 100 % plnění.</p></div></header>'
               f'{body}<footer>Důvěrné, jen pro vedení · Zdroj: rozpocet_varianty_2027.py</footer></div></body></html>')
pdf = HERE / "rozpocet-varianty-2027.pdf"
pdf.unlink(missing_ok=True)
run = subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu",
                      "--no-pdf-header-footer", f"--print-to-pdf={pdf}", out.as_uri()], capture_output=True)
if not pdf.exists() or b"%%EOF" not in pdf.read_bytes()[-64:]:
    sys.exit(f"PDF export failed: {run.stderr.decode()[-500:]}")
shutil.copy(pdf, Path.home() / "Downloads" / "Odmeny_vedeni_2027" / "08-rozpocet-2027-varianty.pdf")
print(pdf)
for r in [REF] + R:
    print(f"{r['name']:34s} blok {r['blok']:.2f} tym {r['tym']:.2f} ost {r['ost']:.2f} total {r['total']:.2f} need {r['need']:.3f} "
          + " ".join(f"{s} {r['ch'][s]:.0%}" for s in "ABC"))
