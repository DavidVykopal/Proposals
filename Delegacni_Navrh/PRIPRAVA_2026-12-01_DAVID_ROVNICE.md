# Rovnice 2027: kolik musí vydělat nové hry · osobní podklad Davida, út 1. 12. 2026

> Pracovní verze 9 (3. 12.: tým s přemostěním v Q1 a systémem od Q2; firmě EBITDA 1,0 mil. USD po všech odměnách, odměny ze zisku 25 % z celého zisku před nimi, tedy 1,33 mil.). Data: NoxHub Cashflow (BigQuery) 1. 1. až 28. 11. 2026, USD. Red Command (TNG) je už náš 50% podíl tržeb i UA. Kurz 22 Kč/USD. Odhady 2027 jsou moje předpoklady, ne forecast DJ. Sector Defense podle Davida: přinese nám stejně jako Red Command. Podíly vedení (Jirka 5 %, ostatních pět po 3 %, celkem 20 %) a pool týmu 5 % se počítají z celého zisku po nákladech (1,33 mil. USD, 29,3 mil. Kč), aby firmě po nich zůstal 1 mil. V rovnici jsou nad ním (0,33 mil.). Čísla a grafy počítá `rovnice_2027.py`.

## 1. V kostce

- **Jirkova logika:** 2 mil. USD příspěvku po UA (tržby minus UA) minus 1 mil. nákladů firmy = 1 mil. USD zisku. Hrubé tržby 2026 jsou cca 3,4 mil. USD, takže jeho 2 mil. čtu jako **příspěvek po UA**. Ověřit s Jirkou.
- **V jeho rovnici nejsou odměny.** Navýšení mezd při splněném cíli stojí 175k USD (tým, exekutiva, rada tří) a odměny ze zisku 333k (25 % z 1,33 mil.), takže zisk před odměnami musí být 1,33 mil. Potřebujeme **cca 2,51 mil. USD**, pokud náklady firmy udržíme na 1,0 mil., a **2,61 mil.**, pokud zůstanou na dnešním tempu 1,1 mil. Rok 2026 dá cca 1,43 mil.
- **Sector Defense počítám stejně jako Red Command: 480k USD** (Sector je v tržbách už dnes stejně velký jako náš podíl na RC, musí ale srazit UA). Stávající hry tak dají **1,47 mil. USD**.
- **Na nové hry zbývá 1,04 mil. (náklady 1,0) až 1,14 mil. USD (náklady 1,1).** Nové hry konzervativně dají cca 0,23 mil. **Mezera 0,81 až 0,91 mil. USD**, páky z kap. 7 ji pokryjí jen zčásti.
- Aby reskiny MF nesly 60 % koláče, musí každý vydělávat **42 až 46k USD měsíčně**, tedy blíž MF na vrcholu (49k) než MF v létě (24k).

## 2. Kde jsme: příspěvek po UA, tis. USD měsíčně

{{graf:mesicne}}

| | Léto Ø | Září | Říjen | Listopad (30 dní) |
|---|---|---|---|---|
| Red Command (náš podíl) | 38 | 50 | 49 | 44 |
| Sector Defense (start v říjnu) | | | −14 | 17 |
| Ostatní portfolio | 79 | 68 | 64 | 57 |
| **Celkem** | **117** | **118** | **99** | **117** |
| Náklady firmy | 82 | Ø IX až XI 88 | 87 | 96 |

- **Sector a RC v listopadu:** tržby 85,8k proti 85,5k (náš podíl na RC), UA 69,9k proti 44,6k, příspěvek 15,9k proti 40,9k. Sector vydělá tolik co RC, až srazí UA na cca 45k měsíčně (tržby na 1 USD UA z 1,23 na cca 1,9), nebo když tržby z nabraných hráčů dorostou.
- **Mecha Fortress spadla:** leden až květen cca 49k měsíčně, léto 24k, listopad 12k (UA se přesunulo do Sectoru).
- **Ostatní portfolio klesá o 5 až 10 % měsíčně.**
- Leden až listopad: tržby 3,15 mil. USD, UA 1,85 mil., příspěvek 1,30 mil., náklady 0,92 mil., zisk 0,38 mil. (cca 8,3 mil. Kč provozně; DJ počítá 6,6 mil.).

## 3. Předpoklady 2027

| Zdroj | Měsíčně | Rok 2027 | Proč takhle |
|---|---|---|---|
| Red Command | 40k | 480 | léto 38k, podzim 44 až 50k, v listopadu klesá; Jirkův 1 mil. Kč (45k) je horní hranice |
| Sector Defense | 40k | 480 | stejně jako RC (David): polovina RC brutto = náš 50% podíl; podmínkou je UA na úrovni RC |
| Ostatní portfolio | cca 38k | 460 | dnes 57k, pokles 7 % měsíčně |
| +5 % na RC a SD | | 48 | podle zadání |
| **Stávající hry** | | **1 468** | proti 2026 (1 430) zhruba stejně |
| Reskiny MF (3) | 12k po 3 měsících náběhu | 180 | launch III, V, VII; Sector v nejlepším měsíci 17k |
| Obnova Hexapolisu | +5k k dnešním 14k | 50 | PvP a City V2 od III |
| Strategické tituly (2) | | 0 | launch v H2, upside 0 až 60k, hlavní přínos 2028 |

## 4. Navýšení odměn a potřebný příspěvek

{{graf:potreba-skladba}}

Navýšení při splněném cíli (variabilní vyplacená naplno):

| Skupina | mil. Kč ročně | tis. USD |
|---|---|---|
| Tým (10 lidí): Q1 dnešek + přemostění (4 kritické pozice +10 tis., Milan 85), od Q2 systém, při 100 % každý na hodnotě role | +1,31 | 60 |
| Exekutiva: fix + variabilní ve mzdě (5,40 proti 3,28; variabilní = fix minus podíl 73 tis.) | +2,12 | 96 |
| Rada tří: Jirka fix 150 (+0,60), Peko fix 140 (−0,56), Mirek fix 140 (+0,38) | +0,42 | 19 |
| **Navýšení mezd celkem** | **+3,85** | **175** |
| Odměny ze zisku: podíly vedení 20 % + pool týmu 5 % z 29,3 mil. | +7,33 | 333 |
| **Celkem nad cíl 1 mil. USD** | **+11,18** | **508** |

Tým 2027 po lidech (tis. Kč měsíčně; dnes = hub VI až XI při skutečných hodinách, Richi včetně dofakturace 20; od Q2 fix aspoň úroveň z Q1, variabilní tým 10 %, lead 25 %):

| | Dnes | Q1 (přemostění) | Od Q2 fix | Od Q2 var. max | Od Q2 při 100 % |
|---|---|---|---|---|---|
| Čoud | 87,4 | 87,4 | 88,4 | 9,8 | 98,2 |
| Milan | 75,4 | 85,0 (dohoda) | 85,0 | 0 | 85,0 |
| Aldy | 74,5 | 84,5 | 84,5 | 0,5 | 85,0 |
| Karlík | 51,9 | 61,9 | 61,9 | 16,7 | 78,6 |
| Akimo | 63,7 | 73,7 | 73,7 | 3,9 | 77,6 |
| Kubík | 44,8 | 54,8 | 58,3 | 19,5 | 77,8 |
| David Č. | 34,6 | 34,6 | 37,4 | 4,2 | 41,6 |
| Richi | 76,4 | 76,4 | 76,4 | 0 | 76,4 |
| Ondra | 56,6 | 56,6 | 58,1 | 6,4 | 64,5 |
| Ruda | 45,0 | 45,0 | 48,7 | 5,4 | 54,1 |
| **Celkem** | **610** | **660** | **672** | **66** | **739** |

- **Tým ročně:** dnes 7,32 mil., 2027 při plnění 100 / 75 / 50 % 8,63 / 8,48 / 8,33 mil. (+1,31 / +1,16 / +1,01). Kdyby systém platil celý rok od 1. 1., bylo by to +1,54.
- Přemostění Q1 stojí 0,15 mil. (4 kritické pozice 0,12 + Milan 0,03).

- Když nikdo variabilní nesplní (jen fixy), je navýšení mezd 1,87 mil. Kč (85k USD). Při splněném cíli ale lidé plní, proto počítám s plnou částkou. Odměny ze zisku se pod 50 % cíle nerozdělují.
- **Podíly vedení (Jirka 5 %, ostatní po 3 %, celkem 20 %) se platí až ze zisku 1 mil. USD**, do rovnice se nepočítají.
- **Náklady firmy rozhodují o 100k:** při 1,0 mil. (úroveň října, 83k měsíčně) potřebujeme 2,51 mil., při dnešním tempu 1,1 mil. 2,61 mil.

## 5. Dělení potřebného příspěvku na 4 části

{{graf:donut-minimum}}

{{graf:scenare-4-casti}}

| tis. USD za rok 2027 | Jirka | Náklady 1,0 | Náklady 1,1 |
|---|---|---|---|
| Firmě + odměny ze zisku + náklady + navýšení mezd | 1 000 + 0 + 1 000 + 0 | 1 000 + 333 + 1 000 + 175 | 1 000 + 333 + 1 100 + 175 |
| **Potřebný příspěvek po UA** | **2 000** | **2 508** | **2 608** |
| 1 · Red Command | 480 | 480 | 480 |
| 2 · Sector Defense | 480 | 480 | 480 |
| 3 · Ostatní portfolio + 5 % na RC a SD | 508 | 508 | 508 |
| **4 · Zbývá na nové hry** | **532 (27 %)** | **1 040 (41 %)** | **1 140 (44 %)** |
| hrubé tržby při dnešním poměru (příspěvek 41 % tržeb) | 4,9 mil. | 6,1 mil. | 6,4 mil. |

- **Citlivost:** Sector na konzervativních 100k (8k měsíčně) = +380k do koláče nových her. Red Command o 10 % níž = +48k. RC na Jirkových 45k = −60k.

## 6. Nové hry: mezera a split safe a risk

{{graf:nove-hry-mezera}}

| | Jirka | Náklady 1,0 | Náklady 1,1 |
|---|---|---|---|
| Koláč nových her | 532 | 1 040 | 1 140 |
| Konzervativně dají (3 reskiny 180 + Hex 50) | 230 | 230 | 230 |
| **Mezera** | **302** | **810** | **910** |
| Safe 60 %: reskiny MF | 319 | 624 | 684 |
| Risk 40 %: Hex, strategické tituly | 213 | 416 | 456 |
| **potřeba na reskin a měsíc** (15 produktivních měsíců) | **21k** | **42k** | **46k** |

Potřeba na jeden reskin za měsíc proti tomu, co hry skutečně dělaly:

{{graf:reskin-mesic}}

- **Návrh splitu kapacity 60 : 40 pro reskiny**, dokud reskin #1 neukáže reálné číslo (rozhodnutí 2 měsíce po launchi).
- **Do cíle 2027 počítat jen safe část.** Strategické tituly jsou upside, přínos je hlavně 2028.
- Reskin musí jet nad MF v létě (24k). Na úrovni Sectoru z listopadu (17k) by safe část nestačila. Páky: launch #1 už v únoru, čtvrtý reskin, Sector a MF meta jako základ.

## 7. Mezera a čím ji zavřít

| Páka | Kolik může dát | Poznámka |
|---|---|---|
| Efektivita UA na portfoliu (UA pod 55 % tržeb) | 100 až 200k | dnes 59 %, v říjnu 67 % |
| MF zpátky na úroveň léta (UA, City V2, SGB) | 100 až 150k | dnes 12k měsíčně, v létě 24k |
| India deal (Rise of a Nation, 600k celkem) | 160k v 2027 | upside, pokud se podepíše |
| Red Command na Jirkových 45k | 60k | závisí na partnerovi |
| **Celkem páky** | **cca 0,42 až 0,57 mil.** | mezera 0,81 až 0,91 mil. |

- **Páky mezeru nepokryjí celou:** při nákladech 1,0 mil. chybí cca 240 až 390k, při 1,1 mil. cca 340 až 490k. Zbytek musí dodat nové hry nad konzervativní odhad (dřívější launch, výkon nad Sector).
- **Dvě podmínky, na kterých to celé stojí:** Sector srazí UA na úroveň RC a náklady firmy se vrátí na 83k měsíčně. Obojí dát jako KPI na rok 2027 (Sector: project lead a marketing, náklady: DJ).

## 8. Co dnes chci od porady

- Potvrdit, že Jirkovy 2 mil. USD jsou **příspěvek po UA**, ne hrubé tržby.
- Potvrdit: firmě **EBITDA 1,0 mil. USD po všech odměnách**, odměny ze zisku 25 % z celého zisku (1,33 mil.), pod 50 % se nevyplácí.
- **Cíl: příspěvek po UA 2,51 mil. USD při nákladech udržených na 1 mil.**
- Sector = Red Command jako cíl pro Sector a nákladový strop 1 mil. USD jako cíl pro Operations.
- Rada tří: kolik si berou (počítám Jirku na fix 150, Peka a Mirka na fix 140).
- Plán po zdrojích (U-23-04) na poradu 10. 12., s tímto jako kostrou.
