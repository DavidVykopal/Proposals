#!/usr/bin/env python3
"""Osobní PDF odměn 2027 (Peko, Mirek) a souhrn pro CEO, vizuálně jako kaskáda, se scénáři výdělku.

Usage: python3 -I odmeny_pdf_2027.py   -> odmena-2027-peko.pdf, odmena-2027-mirek.pdf, odmeny-2027-souhrn-ceo.pdf
       (HTML vedle, PDF zkopírované do ~/Downloads/Odmeny_vedeni_2027/). Důvěrné, jen lokálně, nenahrávat do hubu.
Částky v tis. Kč, před zdaněním. Podíl 3 % = 672 tis. Kč ročně při splnění cíle 1 mil. USD (kurz 22,4).
"""
import html, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "Q4Plan"))
from render import PRINT_CSS  # noqa: E402

OUT = Path.home() / "Downloads" / "Odmeny_vedeni_2027"
GOAL_KC = 1000 * 22.4          # cíl zisku 1 mil. USD v tis. Kč
POOL = 0.05                    # pool týmu, dělí se poměrem k fixu
# fix, variabilní max, odměna spoluzakladatele, dorovnání, podíl (podíl ze zisku), dnes měsíčně
P = {
    "Jirka": dict(role="CEO", fix=130, var=65, cof=0, dor=0, share=0.05, dnes=85),
    "David": dict(role="CPO, produktový ředitel a sekretář vedení", fix=120, var=60, cof=0, dor=0, share=0.03, dnes=111),
    "DJ": dict(role="Operations a finance", fix=110, var=55, cof=0, dor=0, share=0.03, dnes=80),
    "Kuba": dict(role="Marketing a UA", fix=105, var=52.5, cof=0, dor=0, share=0.03, dnes=82),
    "Peko": dict(role="Art Director a spoluzakladatel", fix=100, var=40, cof=40, dor=0, share=0.03, dnes=187),
    "Mirek A": dict(role="CTO a spoluzakladatel", fix=100, var=40, cof=30, dor=0, share=0.03, dnes=110),
    "Mirek B": dict(role="Senior developer a spoluzakladatel", fix=80, var=10, cof=30, dor=20, share=0.03, dnes=110),
    "Čoud B": dict(role="CTO, vedení produkce", fix=100, var=40, cof=0, dor=0, share=None, dnes=82.5),
    "Čoud A": dict(role="Senior programátor", fix=98.2, var=9.8, cof=0, dor=0, share=None, dnes=82.5),
}
TEAM_FIX = [85, 85, 78.6, 79.4, 77.8, 77.6, 64.5, 54.1, 41.6, 40]  # tým bez Čouda (Milan až Tomáš)
SCEN = [  # název, plnění variabilní, zisk proti cíli (pod 0,5 se podíl nevyplácí, strop 1,5)
    ("Jen jistota", 0.0, 0.0),
    ("Slabý rok", 0.5, 0.4),
    ("Polovina cíle", 0.75, 0.5),
    ("Cíl splněn", 1.0, 1.0),
    ("Nad plán", 1.0, 1.5),
]
C = dict(fix="#1f5fa8", cof="#e0a23a", var="#7fb2ea", share="#2e9e6e", now="#c0392b")


def kc(x, d=0):
    t = f"{x:,.{d}f}".replace(",", " ").replace(".", ",")
    return t


def share_rate(p):
    if p["share"] is not None:
        return p["share"]
    return POOL * p["fix"] / (sum(TEAM_FIX) + p["fix"])  # Čoud: z poolu týmu poměrem k fixu


def year(p, s):
    """Roční výdělek ve scénáři: (jisté, variabilní, podíl) v tis. Kč."""
    _, v, z = s
    z = 0 if z < 0.5 else min(z, 1.5)
    return ((p["fix"] + p["cof"] + p["dor"]) * 12, p["var"] * v * 12, share_rate(p) * GOAL_KC * z)


def scen_chart(keys, width=1000):
    """Vodorovné sloupce: pro každý scénář a osobu roční výdělek složený z jistého, variabilní a podílu."""
    rows = [(s, k) for s in SCEN for k in keys]
    vmax = max(sum(year(P[k], s)) for s, k in rows + [(SCEN[-1], k) for k in keys])
    vmax = max(vmax, max(P[k]["dnes"] * 12 for k in keys)) * 1.08
    L, R, RH, GAP = 230, 110, 24, 12
    sc = (width - L - R) / vmax
    H = 30 + len(SCEN) * (RH * len(keys) + GAP)
    o = [f'<svg viewBox="0 0 {width} {H}" width="100%" role="img" aria-label="Roční výdělek ve scénářích">']
    step = 500 if vmax > 2000 else 250
    for v in range(0, int(vmax) + 1, step):
        x = L + v * sc
        o.append(f'<line x1="{x:.1f}" y1="20" x2="{x:.1f}" y2="{H}" stroke="#e3e6ea"/><text x="{x:.1f}" y="13" font-size="11" text-anchor="middle" fill="#778">{kc(v)}</text>')
    y = 26
    for s in SCEN:
        o.append(f'<text x="8" y="{y + RH * len(keys) / 2 + 4:.0f}" font-size="13" font-weight="700" fill="#123">{s[0]}</text>')
        for k in keys:
            g, v, sh = year(P[k], s)
            x = L
            lab = k if len(keys) > 1 else ""
            if lab:
                o.append(f'<text x="{L - 8}" y="{y + 15}" font-size="11" text-anchor="end" fill="#556">{html.escape(lab)}</text>')
            for val, col in ((P[k]["fix"] * 12, C["fix"]), ((P[k]["cof"] + P[k]["dor"]) * 12, C["cof"]), (v, C["var"]), (sh, C["share"])):
                if val > 0:
                    o.append(f'<rect x="{x:.1f}" y="{y + 3}" width="{val * sc:.1f}" height="{RH - 6}" fill="{col}"/>')
                    x += val * sc
            tot = g + v + sh
            o.append(f'<text x="{x + 6:.1f}" y="{y + 15}" font-size="11.5" fill="#123"><tspan font-weight="700">{kc(tot)}</tspan> · {kc(tot / 12)} měs.</text>')
            dn = L + P[k]["dnes"] * 12 * sc
            o.append(f'<line x1="{dn:.1f}" y1="{y + 1}" x2="{dn:.1f}" y2="{y + RH - 1}" stroke="{C["now"]}" stroke-width="2.5"/>')
            y += RH
        y += GAP
    o.append("</svg>")
    return "".join(o) + legend()


def legend():
    items = [(C["fix"], "fix"), (C["cof"], "spoluzakladatel a dorovnání"), (C["var"], "variabilní"), (C["share"], "podíl na výsledku"), (C["now"], "dnes")]
    return '<p class="leg">' + " · ".join(f'<span style="background:{c}"></span>{t}' for c, t in items) + "</p>"


def scen_table(keys):
    head = "".join(f"<th>{s[0]}</th>" for s in SCEN)
    rows = []
    for k in keys:
        p = P[k]
        cells = "".join(f"<td><b>{kc(sum(year(p, s)))}</b><br><small>{kc(sum(year(p, s)) / 12)} měs.</small></td>" for s in SCEN)
        rows.append(f"<tr><td><b>{html.escape(k)}</b><br><small>dnes {kc(p['dnes'] * 12)} ročně</small></td>{cells}</tr>")
    return f'<table class="sc"><thead><tr><th>Ročně, tis. Kč</th>{head}</tr></thead><tbody>{"".join(rows)}</tbody></table>'


def comp_table(keys):
    rows = []
    for k in keys:
        p = P[k]
        sr = share_rate(p)
        sh = f"{kc(sr * 100, 1)} % z poolu týmu" if p["share"] is None else f"{kc(sr * 100)} %"
        rows.append(f"<tr><td><b>{html.escape(k)}</b> · {html.escape(p['role'])}</td><td>{kc(p['fix'], 1).rstrip('0').rstrip(',')}</td><td>{kc(p['var'], 1).rstrip('0').rstrip(',')}</td>"
                    f"<td>{p['cof'] or ''}</td><td>{p['dor'] or ''}</td><td><b>{kc(p['fix'] + p['cof'] + p['dor'], 1).rstrip('0').rstrip(',')}</b></td>"
                    f"<td><b>{kc(p['fix'] + p['var'] + p['cof'] + p['dor'], 1).rstrip('0').rstrip(',')}</b></td><td>{sh}</td><td>{kc(p['dnes'], 1).rstrip('0').rstrip(',')}</td></tr>")
    return ('<table><thead><tr><th>Měsíčně, tis. Kč</th><th>Fix</th><th>Variabilní max</th><th>Spoluzakl.</th><th>Dorovnání</th>'
            '<th>Jisté</th><th>Max</th><th>Podíl</th><th>Dnes</th></tr></thead><tbody>' + "".join(rows) + "</tbody></table>")


def hero(items):
    return '<div class="hero">' + "".join(f'<div><b>{v}</b><span>{t}</span></div>' for v, t in items) + "</div>"


SCEN_NOTE = ('<p class="small">Scénáře: variabilní složka 0, 50, 75, 100 a 100 % a zisk firmy pod polovinou, 50, 100 a 150 % cíle 1 mil. USD. '
             'Pod 50 % cíle se podíl nevyplácí, nad 150 % zůstává zisk ve firmě. Podíl se vyplácí jednou ročně po uzávěrce, '
             'měsíční částka je jen průměr. Částky jsou před zdaněním; zda půjde o hrubou mzdu, nebo fakturaci, se domluví zvlášť.</p>')
EXPECT_CTO = """<ul>
<li><b>vede výzkum</b> a zkouší nové technologie,</li>
<li><b>prosazuje nové technologie</b> do výroby (NoxEngine, SGB, AI nástroje),</li>
<li><b>nastavuje standardy</b> kódu a postupů a <b>drží je</b>,</li>
<li><b>zaučuje</b> vývojáře, <b>komunikuje s lidmi</b> v týmu i s vedením a <b>mentoruje</b>.</li></ul>"""
REVIEW = """<ul>
<li><b>Variabilní složka:</b> cíle na čtvrtletí stanovené předem, jen z toho, co role ovlivní. Při splnění se vyplácí bez dalšího rozhodování, poměrně podle splněných cílů.</li>
<li><b>Revize výše odměny:</b> jednou ročně v prosinci spolu s rozpočtem, mimořádně při změně role.</li>
<li><b>Odměnu spoluzakladatele</b> stanoví Jirka jako majitel. Forma výplaty (statutární odměna, nebo jinak) se ověří s účetní.</li></ul>"""


WHY_NOTE = ('<li><b>Bonus 3 % už není nárokový.</b> Dřív se vyplácel z jakéhokoli zisku, nově až od 50 % cíle 1 mil. USD. Tohle riziko je proto promítnuté do odměn: vyšší jistá část a odměna spoluzakladatele.</li>'
            '<li><b>Variabilní složka neplatí výkon firmy.</b> Hodnotí cíle role, které člověk sám ovlivní. Na výkon firmy je bonus, tedy podíl na výsledku 3 %.</li>'
            '<li><b>Proto je návrh upravený tak, aby seděl do role</b>, a doplněný o odměnu spoluzakladatele, která to, co role nepokryje, doplácí.</li>')


def peko():
    p = P["Peko"]
    return "Návrh odměny 2027 · Peko", "Art Director a spoluzakladatel", [
        ("Co nová odměna přináší", hero([("140", "jistých každý měsíc, i ve slabém roce"), ("3 %", "podíl na výsledku firmy, cca 56 tis. měsíčně při cíli"),
                                          (kc(sum(year(p, SCEN[3]))), "tis. Kč ročně při splnění cíle"), ("1×", "revize ročně, pravidla daná předem")]) + """<ul>
<li><b>Jistota:</b> fix 100 za roli a 40 za spoluzakladatele chodí každý měsíc bez ohledu na výsledek.</li>
<li><b>Podíl na výsledku:</b> když se firmě daří, roste i odměna. Při splnění cíle je roční výdělek proti dnešku vyšší.</li>
<li><b>Jasná role:</b> co se od Art Directora čeká, je sepsané a hodnotí se podle cílů stanovených předem.</li>
<li><b>Vedení produkce má jednu cenu role</b> (100 a variabilní 40): Art Director, CTO i produktový ředitel. Odměna spoluzakladatele je u Peka vyšší než u Mirka (40 proti 30).</li></ul>"""),
        ("Proč ne 120 a variabilní 50", """<ul>
<li><b>O domluvě vím:</b> 120 fix a variabilní až 50. Takto nastavené to ale neodpovídá roli. Art Director má ve vedení produkce stejnou cenu role jako CTO a produktový ředitel, 100 a variabilní 40.</li>""" + WHY_NOTE + """
<li><b>Ve výsledku Peko nedostane míň:</b> jistých 140 proti 120 a max 180 proti 170, k tomu podíl 3 %.</li></ul>"""),
        ("Kolik si vydělá ve scénářích", scen_chart(["Peko"]) + scen_table(["Peko"]) + SCEN_NOTE + "<p class=\"small\">Dnes 187 tis. měsíčně, firma k tomu platí DPH.</p>"),
        ("Z čeho je odměna", comp_table(["Peko"])),
        ("Co se od role čeká", """<ul>
<li><b>Kontrola výstupů:</b> art všech projektů prochází jeho kontrolou. Hodnotí kvalitu a vrací práci k přepracování.</li>
<li><b>Standardy a postupy:</b> nastavuje vizuální standardy a postupy grafiky včetně AI nástrojů a hlídá, že se jich tým drží.</li>
<li><b>Výzkum a nové technologie:</b> zkouší nové nástroje a postupy v grafice a prosazuje ty, které fungují.</li>
<li><b>Zaučování a komunikace:</b> zaučuje grafiky, s project leady a týmem řeší vizuální směr her.</li>
<li><b>Hodnocení lidí:</b> lidi nevede, jejich výstupy hodnotí. 1:1 dělá David.</li></ul>"""),
        ("Hodnocení a revize", REVIEW),
    ]


def mirek():
    a, b = P["Mirek A"], P["Mirek B"]
    return "Návrh odměny 2027 · Mirek", "spoluzakladatel, dvě možnosti", [
        ("Dvě možnosti, Mirek si vybere", hero([("130", "jistých každý měsíc v obou možnostech"), ("170 / 140", "max měsíčně, A: CTO / B: senior developer"),
                                                 ("3 %", "podíl na výsledku v obou, cca 56 tis. měsíčně při cíli"), ("110", "dnes měsíčně")]) + """<ul>
<li><b>A, CTO:</b> extra odpovědnost za techniku a lidi, proto variabilní až 40.</li>
<li><b>B, senior developer:</b> klid soustředit se na práci, kterou mu nastaví CTO. Techniku vede Čoud. Dorovnání 20 drží jistý příjem stejný jako v A.</li>
<li><b>Obě možnosti počítají s plným úvazkem</b> a se stejnou odměnou spoluzakladatele (30).</li></ul>"""),
        ("Proč ne 110 a variabilní 50", """<ul>
<li><b>O domluvě vím:</b> 110 fix a variabilní až 50. Takto nastavené to ale neodpovídá roli. CTO má ve vedení produkce stejnou cenu role jako Art Director a produktový ředitel, 100 a variabilní 40.</li>""" + WHY_NOTE + """
<li><b>Ve výsledku Mirek nedostane míň:</b> jistých 130 proti 110 v obou možnostech. Max je ve variantě A 170 proti 160, k tomu podíl 3 %.</li></ul>"""),
        ("Kolik si vydělá ve scénářích", scen_chart(["Mirek A", "Mirek B"]) + scen_table(["Mirek A", "Mirek B"]) + SCEN_NOTE),
        ("Z čeho je odměna", comp_table(["Mirek A", "Mirek B"])),
        ("Co se čeká ve variantě A, CTO", "<p>Počítá se s tím, že roli opravdu dělá:</p>" + EXPECT_CTO),
        ("Co se čeká ve variantě B, senior developer", """<ul>
<li><b>Dodává práci, kterou mu nastaví</b> CTO a plán sprintu, v dohodnuté kvalitě a termínu.</li>
<li><b>Kvalita kódu a stabilita:</b> code review, opravy a technický dluh na svých částech.</li>
<li><b>Bez odpovědnosti</b> za vedení techniky a lidí.</li></ul>"""),
        ("Hodnocení a revize", REVIEW),
    ]


def ceo():
    board = ["Jirka", "David", "DJ", "Kuba"]
    prod = ["Peko", "Mirek A", "Mirek B", "Čoud B", "Čoud A"]
    def cost(keys, s):
        return sum(sum(year(P[k], s)) for k in keys) / 1000
    A = ["Jirka", "David", "DJ", "Kuba", "Peko", "Mirek A", "Čoud A"]
    B = ["Jirka", "David", "DJ", "Kuba", "Peko", "Mirek B", "Čoud B"]
    crow = "".join(f"<tr><td><b>{n}</b></td>" + "".join(f"<td>{kc(cost(ks, s), 2)}</td>" for s in SCEN) + "</tr>" for n, ks in (("Varianta A, Mirek CTO", A), ("Varianta B, Čoud CTO", B)))
    ctab = f'<table class="sc"><thead><tr><th>Mil. Kč ročně</th>{"".join(f"<th>{s[0]}</th>" for s in SCEN)}</tr></thead><tbody>{crow}</tbody></table>'
    return "Odměny 2027 · souhrn pro CEO", "board, vedení produkce a spoluzakladatelé", [
        ("Shrnutí", hero([("195", "CEO max měsíčně, k tomu 5 % a rozdělení zisku"), ("50 %", "variabilní boardu z fixu"),
                          ("100 + 40", "jedna cena role ve vedení produkce"), (f"{kc(cost(B, SCEN[3]), 1)}", "mil. Kč ročně při cíli, varianta B, vč. podílů")]) + """<ul>
<li><b>Vedení se vzdává nárokového bonusu 3 % ze zisku.</b> Dřív se vyplácel z jakéhokoli zisku, nově až od 50 % cíle 1 mil. USD. Tohle riziko je proto promítnuté do odměn: vyšší jistá část a odměna spoluzakladatele.</li>
<li><b>Tři patra:</b> board (CEO a exekutiva), vedení produkce (CTO, Art Director, produktový ředitel) a tým. Nikdo pod boardem nemá za roli víc než nejnižší maximum exekutivy (157,5).</li>
<li><b>Jirka má nejvíc:</b> 130 + 65 a podíl 5 %, k tomu si jako majitel určí rozdělení zisku. David hned za ním drží tři role (CPO, produktový ředitel, sekretář vedení) a má nejvíc lidí pod sebou.</li>
<li><b>Peko má víc než Mirek:</b> odměna spoluzakladatele 40 proti 30.</li>
<li><b>Mirek si vybere:</b> A, CTO (max 170), nebo B, senior developer a CTO bude Čoud (max 140). Jistých 130 v obou.</li>
<li><b>Čoud</b> nesedí na boardu a nemá vlastní podíl, dostane ho z poolu týmu 5 % poměrem k fixu. Varianta B počítá s tím, že CTO přijme.</li></ul>"""),
        ("Board ve scénářích", scen_chart(board) + SCEN_NOTE),
        ("Vedení produkce a spoluzakladatelé ve scénářích", scen_chart(prod)),
        ("Kolik si kdo vydělá ročně", scen_table(board + prod)),
        ("Z čeho je odměna", comp_table(board + prod)),
        ("Náklad firmy podle scénáře", ctab + '<ul><li><b>Včetně podílů</b> board, spoluzakladatelé a Čoud. Pool týmu (5 %) je mimo, kromě Čoudova dílu.</li>'
         '<li><b>Rozpočet po výjezdu</b> počítá 16,45 mil. Kč na mzdy těchto lidí bez podílů. Bez podílů vychází varianta A 13,87 a B 13,89.</li></ul>'),
        ("K rozhodnutí", """<ul>
<li><b>Pravidla:</b> bonus 3 % už není nárokový a vyplácí se od 50 % cíle, variabilní boardu 50 % fixu, vedení produkce 100 + 40, odměna spoluzakladatele Peko 40 a Mirek 30.</li>
<li><b>Čoud:</b> nabídka CTO dřív, než Mirek dostane variantu B.</li>
<li><b>Forma výplaty</b> u Peka a Mirka: hrubá mzda, nebo fakturace; ověřit s účetní i formu odměny spoluzakladatele.</li></ul>"""),
    ]


CSS = PRINT_CSS + """
.leg{font-size:11px;color:#445;margin:4px 0 10px}.leg span{display:inline-block;width:12px;height:10px;margin:0 4px 0 8px;vertical-align:middle;border-radius:2px}
.small{font-size:10.5px;color:#556}table{font-size:10px}td,th{padding:3px 5px!important}table.sc td{text-align:right}table.sc td:first-child{text-align:left}
table small{color:#667}
.hero{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:4px 0 12px}.hero div{border:1px solid #d9dde3;border-radius:8px;padding:10px 12px;background:#f6f8fb}
.hero b{display:block;font-size:24px;color:#1f5fa8;line-height:1.1}.hero span{display:block;font-size:10.5px;color:#445;margin-top:4px}"""


def render(stem, doc):
    title, sub, secs = doc
    body = "".join(f'<section><h2><span class="no">{i}</span>{t}</h2>{b}</section>' for i, (t, b) in enumerate(secs, 1))
    out = HERE / f"{stem}.html"
    out.write_text(f'<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><title>{html.escape(title)}</title><style>{CSS}</style></head>'
                   f'<body><div class="page"><header><h1>{html.escape(title)}</h1><div class="meta">{html.escape(sub)} · návrh k jednání, stav 17. 12. 2026 · NOXGAMES · důvěrné</div>'
                   f'<div class="origin"><p>Tis. Kč, před zdaněním. Částky schvaluje Jirka jako majitel, mechanismus popisuje dekret o odměňování vedení.</p></div></header>'
                   f'{body}<footer>Důvěrné · Zdroj: odmeny_pdf_2027.py</footer></div></body></html>')
    pdf = HERE / f"{stem}.pdf"
    pdf.unlink(missing_ok=True)
    run = subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless", "--disable-gpu",
                          "--no-pdf-header-footer", f"--print-to-pdf={pdf}", out.as_uri()], capture_output=True)
    if not pdf.exists() or b"%%EOF" not in pdf.read_bytes()[-64:]:
        sys.exit(f"PDF export failed: {run.stderr.decode()[-500:]}")
    return pdf


OUT.mkdir(exist_ok=True)
for stem, doc, name in (("odmeny-2027-souhrn-ceo", ceo(), "02-souhrn-pro-ceo-jirka.pdf"),
                        ("odmena-2027-peko", peko(), "03-odmena-2027-peko.pdf"),
                        ("odmena-2027-mirek", mirek(), "04-odmena-2027-mirek.pdf")):
    shutil.copy(render(stem, doc), OUT / name)
    print(OUT / name)
