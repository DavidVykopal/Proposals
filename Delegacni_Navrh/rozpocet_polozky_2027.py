#!/usr/bin/env python3
"""Položkový rozpočet 2027 a možnosti ponížení: tabulka R01 až R43 z kap. 10 Rozpočtu po výjezdu s mzdami podle odměn 2027.

Usage: python3 -I rozpocet_polozky_2027.py  -> ROZPOCET_2027_POLOZKY.md, rozpocet-2027-polozky.html/.pdf,
       kopie do ~/Downloads/Odmeny_vedeni_2027/09-rozpocet-2027-polozky-a-ponizeni.pdf
Plná verze = varianta 1 (nejdražší), ponížená = varianta 3 (úspory na mzdách i nákladech) z rozpocet_varianty_2027.py.
Mzdové řádky přepisuje WAGES, ostatní řádky bere beze změny z ROZPOCET_2027_PO_VYJEZDU.md.
"""
import re, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
src = (HERE / "ROZPOCET_2027_PO_VYJEZDU.md").read_text()
rows = [l for l in src.split("## 10.", 1)[1].splitlines() if re.match(r"\| R\d\d \|", l)]

# plná = kaskáda odměn, dražší varianta B (Čoud CTO); ponížená = kaskáda úspora 75,7 %, dražší varianta A (Mirek CTO)
WAGES = {
    "R01": ("Mzda Jirka, CEO (130 + 65; ponížená 98,5 + 49)", 2340, 1770, "mzdu CEO nastaví rada majitelů; navíc 5 % a rozdělení zisku"),
    "R02": ("Mzda David (120 + 60; ponížená 91 + 45,5)", 2160, 1638, ""),
    "R03": ("Mzda DJ (110 + 55; ponížená 83,5 + 41,5)", 1980, 1500, ""),
    "R04": ("Mzda Kuba (105 + 52,5; ponížená 79,5 + 39,5)", 1890, 1428, ""),
    "R12": ("Mzdy týmu Produkce (včetně Akima, Hutise a Čouda)", 6724, 6340, "plná: Čoud CTO 140 místo 108; ponížená: Čoud zůstává senior"),
    "R13": ("Mzdy Peko a Mirek (Peko 100 + 40 + 40; Mirek B 160, ponížená A 144)", 4080, 3366, "role + odměna spoluzakladatele, Mirek 50; výši stanoví Jirka"),
    "R39": ("Tým Marketingu (včetně Richiho jako UA lead, 92 + 23)", 2882, 2882, "Richi +332 proti modelu"),
}
items = []
for l in rows:
    c = [x.strip() for x in l.strip("|").split("|")]
    num = lambda s: int(s.replace(" ", "").replace("*", ""))
    if c[0] in WAGES:
        name, a, b, note = WAGES[c[0]]
        items.append((c[0], c[1], name, a, b, note))
    else:
        items.append((c[0], c[1], c[2], num(c[3]), num(c[4]), c[5]))
fmt = lambda v: f"{v:,}".replace(",", "\u00a0")
segs = {}
for _, seg, _, a, b, _ in items:
    s = segs.setdefault(seg, [0, 0]); s[0] += a; s[1] += b
TA, TB = sum(i[3] for i in items), sum(i[4] for i in items)
WA = sum(i[3] for i in items if i[0] in WAGES); WB = sum(i[4] for i in items if i[0] in WAGES)
need = lambda t: 1.0 + t / 22000 + 0.25
c2 = lambda v: f"{v:.2f}".replace(".", ",")

md = [f"# Položkový rozpočet 2027 a možnosti ponížení · stav 17. 12. 2026", "",
      "> Provozní náklady 2027 po položkách v tis. Kč ročně, mzdy při 100 % plnění. **Plná verze** je nejdražší varianta (mzdy podle kaskády odměn 2027, ostatní podle rozpočtu po výjezdu). "
      "**Ponížená** je varianta s úsporami na mzdách i nákladech: kaskáda úspora (vedení, spoluzakladatelé a Čoud jako CTO na 75,7 %) a zredukovaný rozpočet ze 14. 12. "
      "Kombinace mezi tím (jen mzdy, jen náklady) jsou v dokumentu Rozpočet 2027 ve čtyřech variantách.", "",
      "## 1. Shrnutí", "",
      f"- **Plná verze {c2(TA/1000)} mil. Kč, ponížená {c2(TB/1000)} mil. Kč**, úspora {c2((TA-TB)/1000)} mil. Kč. Potřebný příspěvek {c2(need(TA))} proti {c2(need(TB))} mil. USD.",
      f"- **Na mzdách** se dá ušetřit {c2((WA-WB)/1000)} mil. Kč, jen u vedení, spoluzakladatelů a Čouda. Tým a podíly zůstávají.",
      f"- **Na ostatních nákladech** {c2(((TA-WA)-(TB-WB))/1000)} mil. Kč: konference, vzdělávání, externisté a jam na polovinu, rezerva na grafiky a externista pro coworking zrušit, rezervy 5 % místo 10 %.",
      "- **Na čem nešetřit:** AI kredity a subscriptions, přechod na Mac a AI hub, kanceláře. Každý 1 mil. Kč úspory snižuje potřebný příspěvek o 45 tis. USD.",
      "- **K dořešení:** R05 rozsah asistence Petra, R15 Unity a Odin dopočítat, R26 potvrdit zrušení externisty, R35 co je provozní software, R37 nábor. Tomáš (QA a komunita) není ověřený v mzdách týmu, případně +530.", "",
      "## 2. Po segmentech", "", "| Segment | Plná | Ponížená | Úspora |", "| --- | --- | --- | --- |"]
md += [f"| {s} | {fmt(a)} | {fmt(b)} | {fmt(a-b)} |" for s, (a, b) in segs.items()]
md += [f"| **Celkem** | **{fmt(TA)}** | **{fmt(TB)}** | **{fmt(TA-TB)}** |", "",
       "## 3. Po položkách", "", "| # | Segment | Položka | Plná | Ponížená | Poznámka |", "| --- | --- | --- | --- | --- | --- |"]
md += [f"| {n} | {s} | {it} | {fmt(a)} | {fmt(b)} | {note} |" for n, s, it, a, b, note in items]
md += [f"| | | **Celkem** | **{fmt(TA)}** | **{fmt(TB)}** | |", "",
       "- **Mimo provozní náklady** (cash flow, ne tato tabulka): UA portfolia 29 040, CPI testy 240, vydání nových her 2 920 při deseti (4 060 při scénáři C), republishe 120, letní výjezd 90 (jen při plnění), podíly vedení 4 480 a pool týmu 1 120 (jen z výsledku od 50 % cíle), bonus 2026."]
text = "\n".join(md) + "\n"
assert not re.search("[–—]", text), "pomlčky"
(HERE / "ROZPOCET_2027_POLOZKY.md").write_text(text)
subprocess.run([sys.executable, "-I", str(HERE / "render_tisk.py"), "ROZPOCET_2027_POLOZKY.md", "rozpocet-2027-polozky",
                "Důvěrné, jen pro vedení · Zdroj: rozpocet_polozky_2027.py"], check=True)
shutil.copy(HERE / "rozpocet-2027-polozky.pdf", Path.home() / "Downloads" / "Odmeny_vedeni_2027" / "09-rozpocet-2027-polozky-a-ponizeni.pdf")
(Path.home() / "Downloads" / "rozpocet-2027-polozky.pdf").unlink(missing_ok=True)  # render_tisk kopíruje i do Downloads
print(TA, TB, WA, WB)
