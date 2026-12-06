# Kolik nám vydělávají LiveOps · Q4 2026 (1. 10. až 2. 12.), stav 6. 12. 2026

> Podklad pro exekutivu. Plní cíl Q4 „Definice částí revenue: core, core-liveops, slevové offery, seasonal liveops“ a dává výchozí číslo pro cíl „LiveOps ≥ 25 % revenue živého titulu“. Zdroje: NoxHub Cashflow (revenue po hrách) a BigQuery (nákupy po produktech, reklamy po placementech). Nákupy v Sectoru a MF počítáme ze všech trackovaných nákupů bez účtů podvodníků (kapitola 7). Validaci nákupů zatím žádná živá hra nemá, je v plánu na 2027. Výpočet a grafy: `_PROPOSALS/LiveOps_Revenue/liveops_split.py`.

## 1. Shrnutí

- **LiveOps dnes dělají cca 31 % revenue tří měřených her** (Sector, MF, Hexapolis) a **cca 22 % revenue celého portfolia** (odhad, Red Command bez dat).
- **LiveOps jsou skoro celé z IAP:** 84 % nákupů jsou liveops produkty, ale jen 9 % reklam. Reklamy jsou z 91 % core (placementy v běhu hry).
- **Nejvíc nese předplatné, ne battle pass.** V Sectoru a MF dělají měsíční a permanentní karty 60 až 70 % core-liveops. Battle passy táhnou jen Hexapolis.
- **Seasonal liveops skoro neexistují: 0,7 %.** Tady je největší prostor. Vánoční Winter Expedition v MF (event pass za 10 a 30 USD) je první test.
- **Našli jsme podvodné nákupy.** V Sectoru je 80 % IAP v analytice falešných (cca 244k USD za Q4), jedno zařízení z Indonésie samo „koupilo“ za 176k USD. Finance to nezasahuje, ale analytika a A/B testy nad IAP lžou. Útok běží dál a dokud nebudeme nákupy validovat (2027), musíme podvodníky z dat vyřazovat ručně.
- **Cíl 25 % u Red Command zatím neumíme změřit:** projekt `tng` nemá zapnutý export do BigQuery.

## 2. Jak revenue dělíme

| Kategorie | IAP produkty | Reklamní placementy |
|---|---|---|
| **Core** (obchod a herní smyčka) | balíčky gemů, ad skipy a tickety, hrdinové v obchodě Hexu, elemental packy MF | reklamy v běhu (výběr skillu, double po levelu, magic button, revive), card packy, truhly, city coins |
| **Core-liveops** (stálé liveops prvky) | battle passy, měsíční a permanentní karta, VIP, level-up fund, daily gifts, tickety do dungeonů | periodické coiny a energie, questy, daily deals, kolo štěstí, ad corner |
| **Slevové offery** | starter packy, step-by-step, stage, timed a chapter offery, `*_sale` | RaidOffer, FreeLimitedTimeOffer |
| **Seasonal liveops** (časově omezené eventy) | board dice event, event a board passy, seasonality offery | SeasonalityOfferWindow, DiceShopFree |

Podvodníci (účty s falešným `gems_6`) jsou z rozpadu vyřazení. Hraniční případy: `battlepass_all_special_offer` počítáme jako core-liveops (kupuje se battle pass), slevy na karty (`*_sale`) jako offery.

## 3. Rozpad po hrách

Podíl kategorií na celkovém revenue hry (IAP i reklamy):

{{graf:rozpad-her}}

| Hra | Revenue Q4 | Core | Core-liveops | Offery | Seasonal | **LiveOps celkem** |
|---|---|---|---|---|---|---|
| Sector Defense | 179k USD | 70 % | 16 % | 14 % | 0 % | **30 %** |
| Mecha Fortress | 51k USD | 77 % | 14 % | 8 % | 1 % | **23 %** |
| Hexapolis | 56k USD | 62 % | 26 % | 10 % | 2 % | **38 %** |
| **Tři hry celkem** | **286k USD** | **69 %** | **18 %** | **12 %** | **0,7 %** | **31 %** |

Hexapolis má nejvyšší podíl díky battle passům a reklamám v denních odměnách. MF je nejníž, protože většinu revenue tvoří reklamy v herní smyčce.

## 4. IAP a reklamy jsou dva různé světy

{{graf:iap-vs-reklamy}}

- **IAP tří her:** core 16 %, core-liveops 49 %, offery 33 %, seasonal 2 %. Kdo platí, platí hlavně za liveops.
- **Reklamy:** 91 % je v herní smyčce. Liveops placementy (denní odměny, kolo, questy, raid offer) přinášejí jen 9 %.
- **Důsledek:** liveops rostou s IAP. Hry s vysokým podílem reklam (MF, Red Command, merge portfolio) se k 25 % nedostanou bez nových nákupních liveops prvků.

## 5. Co uvnitř core-liveops skutečně vydělává

{{graf:core-liveops-slozeni}}

- **Sector a MF:** měsíční a permanentní karta jsou 72 % a 63 % core-liveops. `premium_permanent_card` je samostatně nejvýdělečnější produkt Sectoru (16k USD za Q4).
- **Hexapolis:** core-liveops jsou z 97 % battle passy.
- **Battle pass v Sectoru a MF nese 18 až 25 %.** U nich je prostor pro lepší pass, ne pro další předplatné.

## 6. Celé portfolio (odhad)

{{graf:portfolio}}

| | Core | Core-liveops | Offery | Seasonal | LiveOps celkem |
|---|---|---|---|---|---|
| Portfolio 594k USD (bez ručních příjmů 17k) | 78 % | 12 % | 8 % | 0,7 % | **cca 22 %** |

- **Red Command (205k USD, náš podíl)** je reskin staré MF, proto má mix MF: liveops cca 20 %. Skutečné číslo neznáme.
- **Ostatní hry (104k USD)** jsou merge a menší tituly, téměř jen reklamy, celé počítáme jako core.

## 7. Podvodné nákupy

{{graf:podvody}}

- **Co se děje:** upravený klient hlásí nákup bez platby. Skutečný nákup přes Google posílá dvě události (náš `monetization_purchase` a SDK `in_app_purchase`), falešné `gems_6` jen tu naši. Hra nákupy neověřuje, takže gemy připíše.
- **Sector:** 15 261 falešných nákupů `gems_6` od 32 lidí, z toho 11 988 od jednoho zařízení z Indonésie za dva dny (11. až 12. 11.). Další v Koreji, Vietnamu, na Filipínách. Poslední 2. 12., verze 1.0.4, **útok pokračuje.**
- **MF:** stejný vzorec, 1 258 falešných `gems_6` od 14 lidí, celkem 38 % IAP v analytice (cca 9k USD).
- **Jak je z dat vyřazujeme:** podvodník = účet s nákupem `gems_6`, který nemá SDK událost (kromě interních testů z Česka). Vyřazujeme všechny jeho nákupy, ostatní nákupy necháváme. Čisté IAP pak sedí s Cashflow (Sector 62k USD brutto proti 51k USD netto).
- **Dopad:** finance (Cashflow ze store reportů) je v pořádku. Dashboardy a A/B testy nad tabulkami `r_daily_monetization` a `t_monetization` ale IAP v Sectoru přeceňují zhruba pětkrát, dokud podvodníky nevyřadí. Hráči si navíc gemy berou zadarmo a kazí ekonomiku i žebříčky.

## 8. Co jsme opravili a co zbývá

| # | Problém | Co jsme udělali | Co zbývá | Kdo (návrh) |
|---|---|---|---|---|
| 1 | Falešné nákupy | prokázáno, podvodníci (účty s falešným `gems_6`) vyřazeni z rozpadu | **teď:** filtr podvodníků v hubu a v dashboardech, zablokovat zjištěná zařízení. **2027:** validace účtenky na serveru (SGB) před připsáním gemů | data (filtr), vývoj Sector a MF (2027) |
| 2 | Red Command bez dat | potvrzeno, že projekt `tng` nemá BigQuery; odhad podle MF | zapnout export Firebase do BigQuery u `tng`, nebo měsíční export IAP po produktech od partnera | David, partner RC |
| 3 | Seasonal skoro nulové | změřeno | kalendář eventů na Q1 (event pass, board event, sezónní offery) u všech tří her | produkce, LiveOps |
| 4 | Gemy počítané jako core | podle útraty gemů: 23 až 40 % jde do kola štěstí, denního passu a výzev | posun je malý (+0,7 b. na 31,4 %), necháváme gemy v core | |
| 5 | Hexapolis reklamy jen za XI | dopočítáno za X a XI | | |

## 9. K rozhodnutí

| # | Otázka | Návrh |
|---|---|---|
| 1 | Schvalujeme tuto definici kategorií jako firemní standard pro hub a OKR? | ano, mapování produktů je v `liveops_split.py`, do hubu jako rozpad revenue |
| 2 | Falešné nákupy, než přijde validace (2027) | hned filtr podvodníků v hubu, A/B testy nad IAP v Sectoru a MF jen s ním; validaci na serveru zařadit do plánu SGB 2027 |
| 3 | Cíl LiveOps 25 % u Red Command | měřit od ledna po zapnutí dat; do té doby sledovat na Sectoru a Hexapolisu |
| 4 | Kam dát kapacitu LiveOps v Q1 | seasonal eventy (dnes 0,7 %) a lepší battle pass v Sectoru a MF, předplatné už funguje |
