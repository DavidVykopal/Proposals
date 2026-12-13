# Propočet k cíli 2027 · kolik co vydělá a jak se dostaneme na potřebný příspěvek

> Stav 14. 12. 2026, podklad pro vedení. Vše v tis. USD příspěvku po UA za rok 2027, kurz 22 Kč/USD. Hra jde rovnou do globálu, v měsíci vydání nevydělává nic, další měsíc polovinu a pak naplno (náběh 1 až 1,5 měsíce). Od každé hry kromě republishe odečítáme náklad vydání 13 tis. (0,29 mil. Kč na rozjezd UA). Stávající hry a remaky jsou z plánu příspěvku, výkony nových her jsou předpoklady, ne data. Model: `propocet/model.js`, tabulky `node propocet/tabulky.js`. Stavebnice pro vlastní plán: dokument „Stavebnice cíle 2027“ v hubu (https://hub.noxgames.com/vedeni?tab=documentsStavebnice pro vlastní plán: dokument „Stavebnice cíle 2027“ v hubu.doc=8bfdc587-a2d8-4cb1-91bb-838c25d2e00b).

## 1. Shrnutí

- **Potřebujeme 2,76 mil. USD** příspěvku po UA. Se stávajícími hrami a remaky máme konzervativně 1,75 mil., **na nové hry zbývá cca 1,0 mil.**
- **Tři scénáře, šance na cíl:** A dnešní roadmapa 23 %, B většina her v Q1 41 %, C Q1 a v Q2 navíc 2 reskiny a 2 spinoffy 68 %. Počítáno s Red Command 30 tis. měsíčně, Sectorem 50 tis. od dubna a realistickými skluzy.
- **Nejvíc rozhoduje kvalita her, ne jejich počet.** Na úrovni MF z léta vychází cíl i s dnešní roadmapou (+0,42 mil.). Konzervativně nevychází ani scénář C (−0,15 mil.).
- **Každý měsíc dřív je zhruba 12 % výdělku hry v roce 2027.** Reskin vydaný v únoru dá 101 až 215 tis., v červnu 53 až 119 tis.
- **Úspory jsou druhá páka (kap. 6).** Lehký balík bez zásahu do mezd ušetří 1,63 mil. Kč, střední 3,26 mil. Kč, velký 8,64 mil. Kč. Velký balík platí variabilní složky vedení a rady tří jen z výsledku nad cílem. Šance ve scénáři C tím roste z 68 na 74, 79 a 93 %.
- **Jak porovnat udělat a ušetřit:** 1 mil. Kč úspory snižuje potřebu o 45 tis. USD. To je zhruba polovina reskinu vydaného v únoru při konzervativním výkonu.

## 2. Kolik potřebujeme a proč 2,76, ne 2,46

| Krok | Potřeba mil. USD | Co přibylo |
|---|---|---|
| Jirkova rovnice | 2,00 | zisk 1,0 + náklady firmy 1,0 |
| + podíly vedení a pool týmu | 2,25 | 25 % z 1 mil. zisku (rozhodnuto 3. 12.) |
| + navýšení mezd při splnění | **2,46** | tým, exekutiva, rada tří 0,205 (náklady 1,2) |
| Rozpočet firmy 10. 12. | 2,75 | rozpočty segmentů 1,50 |
| **Rozpočet po výjezdu** | **2,76** | provozní náklady 33,31 mil. Kč = 1,51 |

- Rozdíl proti 2,46 je celý v nákladech: rozpočty segmentů vyšly o 0,31 mil. USD (6,8 mil. Kč) nad 1,2 mil. z rovnice. Každých 0,1 mil. USD úspory (2,2 mil. Kč) snižuje potřebu o stejnou částku.

## 3. Co máme z her, které už běží

| Zdroj | Konzervativně | Cílová úroveň |
|---|---|---|
| Red Command (náš podíl, 30 tis. měsíčně; při 42 tis. +144) | 360 | 360 |
| Sector Defense (od dubna 50 tis.; při 30 tis. −210) | 525 | 525 |
| Mecha Fortress | 209 | 232 |
| Hexapolis (dnešní) | 215 | 259 |
| Car Race a ostatní staré hry | 132 | 144 |
| Remake Tanks Arena | 89 | 159 |
| Remaky AoT a merge her | 223 | 295 |
| **Celkem** | **1 752** | **1 973** |
| **Chybí do 2 764, mají dát nové hry** | **1 012** | **791** |

## 4. Ceník kroků: kolik dá jedna hra v roce 2027

Podle měsíce vydání, po odečtení nákladu vydání. Konzervativně / cílová úroveň (MF v létě 2026).

| Krok | Měsíčně po náběhu | II | III | IV | V | VI | VII | IX |
|---|---|---|---|---|---|---|---|---|
| **Reskin MF** | 12 / 24 | 101 / 215 | 89 / 191 | 77 / 167 | 65 / 143 | 53 / 119 | 41 / 95 | 17 / 47 |
| **Hexapolis 2** | 10 / 22 | 82 / 196 | 72 / 174 | 62 / 152 | 52 / 130 | 42 / 108 | 32 / 86 | 12 / 42 |
| **Spinoff** (Hex idle, MF) | 8 / 16 | 63 / 139 | 55 / 123 | 47 / 107 | 39 / 91 | 31 / 75 | 23 / 59 | 7 / 27 |
| **Nový titul** | 6 / 15 | 44 / 130 | 38 / 115 | 32 / 100 | 26 / 85 | 20 / 70 | 14 / 55 | 2 / 25 |
| **Republish staré hry** | 1,5 / 3 | 14 / 29 | 13 / 26 | 11 / 23 | 10 / 20 | 8 / 17 | 7 / 14 | 4 / 8 |

- **Konzervativně je jeden reskin zhruba dva nové tituly** nebo 1,5 spinoffu. Nový titul je ale jediná cesta k hitu: v modelu má 15 % šanci vydělávat 3,6násobek průměru.
- **Republish vydělá málo,** jeho smysl je jednotná technologie, live ops a kampaně na celém portfoliu. Pět republishů v březnu dá 65 až 130 tis.
- Hry vydané v druhé polovině roku vydělávají hlavně v roce 2028.

## 5. Tři scénáře

| | A. Dnešní roadmapa | B. Většina v Q1 | C. Q1 + v Q2 navíc |
|---|---|---|---|
| Reskiny MF | III, IV, V | II, III, III | II, III, III, IV, V |
| Nové tituly | III, IV, IV, V, VI, VI | II, III, III, IV, IV, V | II, III, III, IV, IV, V |
| Hexapolis 2 | VI | V | V |
| Spinoffy | | | IV, VI |
| Republish | 5 v červenci | 5 v březnu | 5 v březnu, 5 v červnu |
| **Her bez republishů** | **10** | **10** | **14** |
| Nové hry konzervativně / cílově | 475 / 1 214 | 605 / 1 497 | 866 / 2 071 |
| Rozdíl k cíli konzervativně | −537 | −407 | −146 |
| Rozdíl k cíli na cílové úrovni | +423 | +706 | +1 280 |
| **Šance na cíl** | **23 %** | **41 %** | **68 %** |
| Medián proti potřebě | −294 | −94 | +222 |
| Špatný rok (P10) / dobrý rok (P90) | −684 / +233 | −540 / +513 | −329 / +944 |

**Jak počítáme šanci** (20 tisíc možných průběhů roku na scénář, stejný model ve stavebnici):

- **Úroveň studia** neznáme, každý průběh ji vylosuje mezi konzervativní a cílovou a platí pro všechny hry i remaky stejně.
- **Každá hra** je propadák (čtvrtina průměru), průměr, nebo úspěch (1,75násobek). Nový titul má víc propadáků (50 %) a 15 % šanci na hit.
- **Skluzy:** 40 % her vyjde včas, 35 % o měsíc později, 25 % o dva. Ve 25 % průběhů NoxEngine neprojde gate 31. 1. a všechno se posune o další 2 měsíce.
- Stávající hry kolísají o ±10 %. Red Command a Sector jsou pevné podle zvolené varianty.

**Jak se šance mění** (A / B / C, v %):

| Varianta | A | B | C |
|---|---|---|---|
| Základ: RC 30, Sector 50, realistické skluzy | 23 | 41 | 68 |
| Red Command zpět na 42 tis. | 35 | 55 | 79 |
| Sector jen 30 tis. | 11 | 25 | 51 |
| Malé skluzy (60 % včas, NoxEngine riziko 15 %) | 30 | 49 | 76 |
| Náklady 1,2 mil. jako v rovnici | 52 | 71 | 89 |
| Celé na konzervativní úrovni | 0 | 1 | 7 |
| Celé na cílové úrovni | 63 | 86 | 98 |

## 6. Návrhy úspor

Proti rozpočtu po výjezdu (33,31 mil. Kč), mil. Kč ročně. Každá položka snižuje potřebu o svou částku: 1 mil. Kč je 45 tis. USD. Balíky se sčítají: střední obsahuje lehký, velký obsahuje oba.

| # | Návrh | Segment | Ušetří | Jak |
|---|---|---|---|---|
| **Lehký balík** | **bez zásahu do mezd** | | **1,63** | **74 tis. USD** |
| U1 | Petr kvartálně místo měsíčně | Řízení | 0,18 | 4 × 22 tis. místo 12 × 22 tis. |
| U2 | Konference vedení 2 ročně místo 4 | Řízení | 0,10 | 2 × 50 tis. |
| U3 | Vzdělávání vedení 25 tis. na člověka | Řízení | 0,10 | místo 50 tis. |
| U4 | Druhý grafik jen při potřebě po kontrole v březnu | Produkce | 0,32 | rozpočtovat jen prvního |
| U5 | Externí designéři a specialisté na polovinu | Produkce | 0,19 | review u gate interně a s AI |
| U6 | Školení a konference Produkce na polovinu | Produkce | 0,06 | 60 tis. |
| U7 | Přechod na Mac a AI hub odložit podle výsledků | Operations | 0,17 | nákup až po pololetí, z výsledku |
| U8 | Tým, wellbeing a R&D o 30 % méně | Operations | 0,11 | z 0,37 |
| U9 | Jedna centrální rezerva 5 % místo 10 % v každém segmentu | celek | 0,40 | čerpání přes Jirku |
| **Střední balík** | **lehký + provoz a fixy** | | **3,26** | **148 tis. USD** |
| U10 | Externista pro coworking a podklady bez navýšení | Operations | 0,48 | dnešní rozsah |
| U11 | Kanceláře: menší prostor nebo podnájem části | Operations | 0,30 | odhad 20 %, DJ prověří |
| U12 | Peko a Mirek fix 140 místo 160 tis. | Produkce | 0,48 | jako v rovnici 2027 |
| U13 | Nové fixy vedení až od dubna | Řízení | 0,37 | Q1 na dnešních fixech, po kontrole |
| **Velký balík** | **střední + variabilní z výsledku** | | **8,64** | **393 tis. USD** |
| U14 | Variabilní vedení a rady tří jen z výsledku nad cílem | Řízení, Produkce | 5,38 | vedení 2,86, Peko a Mirek 2,52; podle výjezdu je variabilní v základu nula |

**Šance na cíl podle balíku** (RC 30, Sector 50, realistické skluzy; v závorce medián proti potřebě, tis. USD):

| Scénář | Bez úspor | Lehký | Střední | Velký |
|---|---|---|---|---|
| Náklady mil. USD / potřeba | 1,51 / 2,76 | 1,44 / 2,69 | 1,37 / 2,62 | 1,12 / 2,37 |
| A. Dnešní roadmapa | 23 % (−294) | 29 % (−220) | 35 % (−145) | 61 % (+99) |
| B. Většina v Q1 | 41 % (−94) | 48 % (−20) | 55 % (+55) | 79 % (+299) |
| C. Q1 + v Q2 navíc | 68 % (+222) | 74 % (+296) | 79 % (+370) | 93 % (+615) |

- **Lehký balík** se dá schválit hned, nikoho nebolí a odpovídá zhruba jednomu republishi měsíčně celý rok.
- **Střední balík** vrací náklady k 1,37 mil. USD. U11 je odhad, U12 a U13 patří do bloku A (mzdy).
- **Velký balík** dává největší rozdíl a nic nestojí, když cíl splníme. Variabilní složky vedení a rady tří přestanou být náklad, který musíme vydělat předem, a vyplatí se z výsledku nad cílem. Vychází z dohody z výjezdu, že variabilní je v základu nula. Rozhoduje Jirka v bloku A.
- **Na čem nešetřit:** AI kredity, Unity a nástroje a UA na vydání. To jsou páky rychlosti a počtu her.

## 7. Co z toho plyne

- **Bezpečná cesta je C: 10 her do konce dubna a další 4 do června.** Šance 68 % a v polovině průběhů máme rezervu 0,2 mil.
- **B je podmínka, ne bonus.** Únorová vydání znamenají výrobu od ledna souběžně s ověřením NoxEngine a první hru z jamu (známe ji 18. 12.) vydanou do konce února.
- **Kvalita je hlavní páka:** posun od konzervativní k cílové úrovni dá víc než 4 hry navíc. Proto kill nebo scale po prvním měsíci a rychlé škálování toho, co funguje.
- **Úspory jsou druhá páka:** střední balík přidá ke každému scénáři 11 až 14 bodů, velký 25 až 38 bodů.

## 8. Jak si postavit vlastní plán

Ve stavebnici v hubu (uložený HTML dokument „Stavebnice cíle 2027“) se přidávají kroky z ceníku s měsícem a počtem. Hned ukáže výsledek konzervativně i cílově, rozdíl k potřebě a šanci podle stejného modelu. Přepínat jde Red Command, Sector a skluzy a zaškrtnout jednotlivé úspory U1 až U14 nebo celé balíky. Scénáře A, B a C jsou předvyplněné jako výchozí bod. Postup pro tým: vybrat, kolik her jsme schopni opravdu udělat, pak dozaškrtávat úspory, dokud šance nebude aspoň 70 %.

| # | K rozhodnutí | Návrh |
|---|---|---|
| P1 | Kterou skladbu bereme jako plán roku | C, B jako minimum |
| P2 | S jakým Red Command a Sectorem plánujeme | RC 30, Sector 50 od dubna |
| P3 | Lehký balík úspor (U1 až U9) | ano, hned |
| P4 | Střední balík (U10 až U13) | U10 a U11 prověří DJ, U12 a U13 v bloku A |
| P5 | Variabilní vedení a rady tří jen z výsledku nad cílem (U14) | ano, rozhoduje Jirka v bloku A |
