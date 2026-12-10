# Plán příspěvku her 2027 · kolik musí dát které hry a kolik čeho vydat

> Navazuje na rozpočet firmy (`ROZPOCET_FIRMY_2027.md`, 10. 12.) a strategii verze 10. Příspěvek = výnosy po UA (mkt profit z hubu), v tis. USD měsíčně. „Dnes“ = hub cashflow 1. 9. až 7. 12. 2026, Red Command je náš 50% podíl. Titul vydělává od 3. měsíce po soft launchi. Model a všechna čísla: `plan_prispevku_2027.py` (`python3 -I plan_prispevku_2027.py`). Dva scénáře: konzervativní (nižší výkon titulů, menší počet vydání) a cílový (úroveň MF v létě 2026, plný plán vydání).

## 1. Shrnutí

- **Potřebujeme 2,75 mil. USD příspěvku za rok, tedy v průměru 230 tis. měsíčně.** Dnes portfolio dává cca 115 tis. měsíčně.
- **Konzervativně dáme 2,47 mil., chybí 0,29 mil.** Zavřou to 4 reskiny navíc v dubnu, nebo reskiny po 22 tis. místo 12 tis. měsíčně, nebo 2 reskiny navíc a remaky na cílové úrovni.
- **Cílově dáme 3,68 mil.,** tedy o 0,9 mil. víc, než potřebujeme, a v prosinci 2027 poběžíme na 470 až 500 tis. měsíčně.
- **Nejvíc záleží na Sectoru:** plán počítá, že od dubna dá 50 tis. měsíčně jako Red Command. Dnes dává 2,7 tis., protože většinu výnosů vrací do UA. Když zůstane na 15 tis., chybí dalších 0,32 mil., tedy cca 5 reskinů navíc.
- **Konzervativní plán překročí průměr 230 tis. měsíčně až v Q3.** První pololetí je pod čarou, zbytek roku to dohání. Proto co nejvíc vydání do června.

## 2. Kolik potřebujeme

| Položka | Ročně mil. USD | Měsíčně tis. USD |
|---|---|---|
| Firmě po všech odměnách (EBITDA) | 1,00 | 83 |
| Provozní náklady (rozpočet firmy 10. 12., 33,11 mil. Kč) | 1,50 | 125 |
| Podíly vedení 20 % a pool týmu 5 % | 0,25 | 21 |
| **Potřebný příspěvek po UA** | **2,75** | **230** |
| Dnes (IX až XII 2026) | 1,38 | 115 |

- Proti rovnici 2027 (2,46 mil.) je potřeba vyšší o 0,30 mil., protože rozpočty segmentů včetně variabilních složek rady tří vyšly nad 1,2 mil. USD nákladů.

## 3. Plán po hrách: stávající hry a remaky

| Hra | Dnes | Plán konzervativně | Cíl | Od | Rok 2027 konz. | Rok 2027 cíl | Jak |
|---|---|---|---|---|---|---|---|
| **Red Command** | 47,8 | 42 | 50 | I | 504 | 600 | partner, náš podíl; release v Q1 |
| **Sector Defense** | 2,7 | 50 | 55 | IV (náběh 15, 25, 35) | 525 | 570 | na úroveň RC, UA podle ROAS |
| **Mecha Fortress** | 16,1 | 17,7 | 20 | III | 209 | 232 | SGB live ops a social, +10 % |
| **Hexapolis (dnešní)** | 16,6 | 18 | 22 | II | 215 | 259 | update PvP a City V2 v lednu |
| **Car Race** | 7,0 | 7 | 8 | I | 84 | 96 | beze změny |
| Ostatní staré hry | cca 4 | 4 | 4 | I | 48 | 48 | bez zásahu |
| **Stávající celkem** | **94** | **139** | **159** | | **1 585** | **1 805** | |
| **Tanks Arena** (remake) | 4,4 | 8 | 15 | III | 89 | 159 | NoxEngine, live ops, PvP, replaye, do 14. 2. |
| **AoT a příbuzné** (3 hry) | 2,7 | 5 | 8 | V | 51 | 75 | remake v NoxEngine, restart kampaní |
| **Merge hry** (cca 10 her) | 11 | 16 | 22 | V | 172 | 220 | remake po skupinách, restart kampaní |
| **Oživení stažených** (cca 5 her) | 2,5 | 4 | 6 | VII | 39 | 51 | návrat na store |
| **Remaky celkem** (cca 20 her) | **21** | **33** | **51** | | **351** | **505** | |

- **Remaky:** jeden remake merge hry nebo staré hry má dát průměrně +0,5 až 1 tis. měsíčně navíc, Tanks Arena +4 až 11 tis. Smysl je hlavně v jednotné technologii a v tom, že každá hra zase může mít live ops a kampaně.

## 4. Plán nové produkce

| Kategorie | Konzervativně | Cíl | Příspěvek na titul měsíčně | Rok 2027 konz. | Rok 2027 cíl |
|---|---|---|---|---|---|
| **Reskiny** | 7: Unity #1 (IV), Sector reskin (IV), MF v NoxEngine III, V, VI, H2 VIII a IX | 8: navíc MF reskin v IV | 12 až 24 | 372 | 888 |
| **Nové hry** | 5: II (krok 3, hra z jamu), IV, VI, H2 VIII a X | 6: II, III, V, VI, VIII, X | 6 až 15 | 120 | 390 |
| **Hexapolis 2** | soft launch VI (předpoklad) | stejně | 10 až 22 | 40 | 88 |
| **Nová produkce celkem** | | | | **532** | **1 366** |

## 5. Měsíčně po kvartálech

Průměrný příspěvek za měsíc v daném kvartálu, tis. USD. Potřeba je průměr 230.

| | Q1 | Q2 | Q3 | Q4 | Prosinec 2027 |
|---|---|---|---|---|---|
| Stávající hry, konz. | 112 | 139 | 139 | 139 | 139 |
| Remaky, konz. | 22 | 29 | 33 | 33 | 33 |
| Nová produkce, konz. | 0 | 8 | 65 | 104 | 118 |
| **Celkem konzervativně** | **134** | **176** | **237** | **276** | **290** |
| **Celkem cíl** | **149** | **224** | **382** | **470** | **499** |

- **Rok 2028:** konzervativní plán vstupuje do roku 2028 s 290 tis. měsíčně (3,5 mil. ročně), tedy nad dnešní potřebou.

## 6. Kolik čeho potřebujeme

**Kolik dá jeden titul v roce 2027 podle měsíce soft launche** (tis. USD):

| Soft launch | II | III | IV | V | VI | VIII | IX |
|---|---|---|---|---|---|---|---|
| Reskin po 12 tis. | 96 | 84 | 72 | 60 | 48 | 24 | 12 |
| Reskin po 24 tis. | 192 | 168 | 144 | 120 | 96 | 48 | 24 |
| Nová hra po 6 tis. | 48 | 42 | 36 | 30 | 24 | 12 | 6 |
| Nová hra po 15 tis. | 120 | 105 | 90 | 75 | 60 | 30 | 15 |

**Jak zavřít konzervativní mezeru 0,29 mil.** (stačí jedna z cest):

| Cesta | Co to znamená | Dá |
|---|---|---|
| A | 4 reskiny navíc se soft launchem v IV | 288 |
| B | reskiny po 22 tis. místo 12 tis. (7 reskinů) | 310 |
| C | 2 reskiny navíc v IV a remaky na cílové úrovni | 298 |
| D | 6 nových her navíc se soft launchem v II | 288 |

**Co když Sector nedosáhne úrovně RC:**

| Sector od dubna | Chybí navíc | Kolik reskinů po 12 tis. v IV to vykryje |
|---|---|---|
| 50 tis. (plán) | 0 | 0 |
| 30 tis. | 0,18 mil. | 3 |
| 15 tis. (bez zlepšení) | 0,32 mil. | 5 |

**Pravidlo pro plánování:** na každý reskin v H1 počítat konzervativně 60 až 84 tis. za rok 2027, na novou hru 30 až 48 tis. Vydání v H2 do roku 2027 skoro nepřispějí, platí se z nich rok 2028.

## 7. Předpoklady a rizika

- **Výkon titulů:** reskin 12 tis. měsíčně konzervativně (MF v létě 24 tis., na vrcholu 49 tis.), nová hra 6 tis. (nižší úspěšnost, slabé tituly zabíjíme po soft launchi).
- **Sector je největší sázka:** 525 tis. z plánu stojí na tom, že se od dubna dostane z 2,7 na 50 tis. měsíčně. Kontrolní bod konec března.
- **Red Command:** dnes 47,8, plán 42 počítá s poklesem spendu u partnera (porada 7. 12.). Příčinu zjišťuje Kuba.
- **Remaky:** odhad z úrovně 2024; každý remake po 4 týdnech kill nebo scale podle ROAS.
- **UA kapacita:** plán stojí na 9 až 11 launchích v H1 a restartech kampaní remaků, rozpočet UA na testování musí odpovídat (rozpočet firmy, kap. 7).
- **Mimo plán:** B2B a ostatní příjmy (letos cca 6 tis. měsíčně), Rise of a Nation. Když přijdou, jsou rezerva navíc.
