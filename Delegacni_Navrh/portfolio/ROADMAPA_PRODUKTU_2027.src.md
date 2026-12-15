# Produktová roadmapa 2027 · pilíře, balíček produktů a portfolio her

> Stav 15. 12. 2026, podklad pro poradu vedení. Navazuje na Propočet k cíli 2027 (scénář C, potřeba 2,74 mil. USD, se zredukovaným rozpočtem 2,60) a na rozpočet po výjezdu. Řešíme jen Google Play. Čísla her: Play Console (posledních 30 dní, export 15. 12.) a NoxHub cashflow (tržby včetně reklam a příspěvek po UA, tis. USD). Data a výpočet: `portfolio/portfolio.py`, tabulka se všemi package names `portfolio/portfolio.csv`.

## 1. Hlavní zjištění

- **Peníze z oživení jsou v živých hrách, které padají, ne ve stažených.** 16 živých her (hlavně merge) mělo v nejlepším roce o cca 270 tis. USD vyšší příspěvek než teď. Vrátit čtvrtinu až polovinu dá **68 až 137 tis. USD ročně**, z toho Merge Truck a Robot Merge Master 36 až 72.
- **Stažené hry vydělají málo:** 8, které stojí za obnovu, dají dohromady 4 až 7 tis. ročně. Jejich hodnota je store záznam s historií, ne výnos.
- **Propočet vychází jen se správným cílem republishe.** Počítá s 10 republishi za 105 až 211 tis. To sedí, když vlny míří na upadající živé hry a Puppet, ne na stažené hry.
- **Puppet je skrytá rezerva:** 4 hry mají přes 110 tis. aktivních zařízení měsíčně a skoro nulové tržby (3,5 tis. za rok). Remake s monetizací může dát 12 až 25 tis. ročně.
- **Portfolio je přerostlé:** z 97 záznamů dělá peníze 6 her jádra (826 tis. příspěvku za 12 měsíců). 32 her navrhujeme nechat u ledu, jako první k vyřazení The Auditor a Goblins & Gears.

**Shrnutí:**

- **Čtyři pilíře na rok 2027:** reskiny 3 až 5, nové tituly 5 až 10 (plánujeme s 5), spinoffy (Hexapolis 2, nový merge formát, tankový arena battler podle Draft Showdown od Voodoo) a republish a remaky (Tanks Arena, Age of Tanks a oživení portfolia).
- **Portfolio na Google Play:** 97 her na čtyřech účtech (HIA 18, Master Play 12, NOXGAMES 66, ARCADE IDLE Casual Games 1).
- **Oživení:** 16 her k upgradu, 8 k obnově, 4 Puppet hry jako samostatný projekt, 18 záznamů pro nové tituly a spinoffy, 32 u ledu.
- **Všechny oživené hry dostanou nové intro cinematiky.** Draft Showdown je v backlogu CPI testů jako CPI-46 s pěti tématy.

## 2. Pilíře

| Pilíř | Kolik v 2027 | Co to je | Jak vybíráme | Kdy | Scénář C |
|---|---|---|---|---|---|
| **Reskiny MF** | 3 až 5 | ověřený gameplay Mecha Fortress, mění se téma | CPI testy témat (cíl A) | II až V | 5 |
| **Nové tituly** | 5 až 10, plánujeme 5 | hry jako z GameJamu: větší twisty, jiné idle a strategické gameplaye | CPI test, pak hratelný build; kill nebo scale po prvním měsíci | od II | 6 |
| **Spinoffy** | Hexapolis 2 + 2 | Hexapolis 2, nový merge formát, tankový arena battler (kap. 3) | CPI test; merge formát A/B proti staré hře | Hex 2 výroba v Q1 | Hex 2 + 2 |
| **Republish a remaky** | Tanks Arena, Age of Tanks, vlny oživení | stejná hra v NoxEngine, malé úpravy (kap. 4 a 5) | podle potenciálu z portfolia | Tanks Arena do 14. 2., vlny III a VI | 10 |

- **Nové tituly:** počítáme s 5, každý navíc je bonus. Když se něco povede výrazně líp nebo trefíme hodně nízké CPI, dobří lidé na tom budou dělat víc, ale nemůžeme na to spoléhat. Proto potřebujeme vlastní tituly, i kdyby byly nenápadné.
- **Reskiny** vychází z CPI testů témat, nic dalšího k rozhodnutí.

## 3. Spinoffy

| Spinoff | Co | Store záznam | Další krok |
|---|---|---|---|
| **Hexapolis 2** | modernizace mety a úprava gameplaye, ne nová hra; město (City V2) | nový záznam, nebo převzít starý Hex Polis či Terra Hex | výroba začátkem roku, vydání v květnu |
| **Nový merge formát** (Jirkův návrh) | méně aktivního mergování na gridu, víc tlačítek a stavění, inspirace moderními merge hrami | update stejného záznamu staré merge hry | pilot na jedné hře jako A/B, pak ostatní |
| **Tankový arena battler** (podle Draft Showdown od Voodoo) | top-down aréna, mezi koly draft schopností 1 ze 3, vizuál Tanks Arena | nový záznam (Tank Survivor má 4 policy issues) | CPI test CPI-46 |

- **Merge formát má dvojí využití.** Nejdřív nahradí staré merge hry, pokud bude mít lepší čísla: update ve stejném záznamu zachová instalace, hodnocení a pozice v obchodě. Pak s ním obsadíme nová témata. Kandidáti podle potenciálu: Merge Truck, Robot Merge Master, Merge Neon Car, Merge Cute Animals, Merge AirPlane, Merge Master Tanks. **Návrh pilotu: Merge Neon Car** (propad o dvě třetiny, střední riziko), po ověření Merge Truck a Robot Merge Master.
- **Draft Showdown v CPI testu (CPI-46):** vycházíme z Draft Showdown od Voodoo, název testu je stejný. Témata: D1 kreslené tanky (vizuál Tanks Arena, baseline), D2 doodle WarCraft, D3 roztomilá zvířátka a kapybary (Capybara Go ukazuje široké casual publikum), D4 anime a chibi hrdinové (nejsilnější téma skill-choice akcí v US a Asii), D5 ninjové a samurajové. D3 až D5 jsou návrh podle trhu, ne data. Téma, které vyhraje v testu Tank Survivor (CPI-38), přidat jako D6.

## 4. Napříč pilíři: výroba a měření

- **Pipeline vydávání.** Když se ověří (NoxEngine krok 1 na Merge Spaceship, krok 2 remake), vydávání bude poloautomatické: build, store listing, kreativy a ASO. Teprve pak má smysl obnovovat portfolio ve vlnách.
- **CPI testy na hratelné hře.** Lidi z reklamy pošleme do skutečné hry na zhruba hodinu a měříme chování v první hodině: dokončený tutoriál, délku a počet sessions, návrat druhý den a první monetizační signály. Nejnižší CPI není cíl: levné téma může přivést hráče s nízkým LTV, jiné téma s vyšším CPI může mít lepší poměr (porada 14. 12.).
- **Republish do NoxEngine bez velkého překopu:** nanejvýš přidat feature, monetizační placement a upravit ekonomiku.
- **Migrace save dat (ověřit).** Když je republish update stejného package, data zůstávají v zařízení a nový build musí umět přečíst starý formát (Unity PlayerPrefs nebo save soubor). Když jde o nový package, poslední update staré hry nahraje save na SharedGameBackend (Nox ID) a nová hra si ho stáhne. Důležité u Tanks Arena a Age of Tanks, u merge her méně.
- **Nové intro cinematiky pro všechny oživené hry.** Lepší první dojem a zároveň materiál pro kreativy a store video. Vyrábět jako sadu jedním postupem (AI video a vlastní střih), cca 15 až 30 s na hru.

## 5. Oživení portfolia: co s kterou skupinou

<!--SOUHRN-->

| Skupina | Co s ní | Pravidlo |
|---|---|---|
| **jádro** | vlastní roadmapy, v plánu příspěvku | Mecha, Sector, Hexapolis, Tanks Arena, Age of Tanks, Car Race |
| **upgrade** | republish v NoxEngine, u merge her nový merge formát ve stejném záznamu | živá hra, která proti nejlepšímu roku výrazně padá |
| **Puppet** | samostatný projekt: remake v NoxEngine (dnes Adobe AIR) s monetizací | viz níže |
| **obnovit** | dávkově přes pipeline, nejdřív opravit policy issues | stažená nebo nezveřejněná hra s historií nad 1 tis. USD příspěvku |
| **záznam pro nový titul** | záznam s historií použít pro nový titul nebo spinoff ve stejném žánru | historie pod 1 tis. USD, záznam ale existuje |
| **nechat běžet** | bez investice, sledovat | malé živé hry; Star Marines běží s UA |
| **u ledu** | nevracet; první návrh k vyřazení The Auditor a Goblins & Gears (experimenty, které nikdy nefungovaly) | pozastavené Googlem (riziko pro celý účet), casino, hry z let 2015 až 2018 na AIR, staré Puppet varianty |
| **test, koncept** | ignorovat | interní buildy a koncepty |

**Kde jsou peníze** (potenciál navíc ročně = čtvrtina až polovina rozdílu mezi nejlepším příspěvkem 2024 nebo 2025 a posledními 12 měsíci):

| Hra | Účet | Příspěvek nejlépe / 12 m | Potenciál ročně | Cesta |
|---|---|---|---|---|
| Merge Truck: Monster Truck | Master Play | 149 / 55 | 24 až 47 | merge formát |
| Robot Merge Master: Car Games | NOXGAMES | 68 / 19 | 12 až 25 | merge formát |
| Merge Neon Car: Idle Car Merge | NOXGAMES | 46 / 15 | 8 až 15 | merge formát, pilot |
| Puppet (4 hry) | NOXGAMES | 9,4 / 3,5 | 12 až 25 | remake s monetizací |
| Merge Cute Animals: Pets Games | NOXGAMES | 29 / 14 | 4 až 7 | merge formát |
| Assassin Hero: Infinity Blade | NOXGAMES | 16 / 1,9 | 4 až 7 | republish |
| Shadow Deck: Magic Heroes CCG | NOXGAMES | 30 / 17 | 3 až 7 | republish |
| Mage Legends: Wizard Archer | NOXGAMES | 15 / 2,0 | 3 až 7 | republish |
| Merge AirPlane: Plane Merger | NOXGAMES | 22 / 9,1 | 3 až 6 | merge formát |
| Merge Master Tanks: Tank wars | NOXGAMES | 51 / 41 | 3 až 5 | merge formát |
| Rodina Age of (Robots, Duck, Zombie) | NOXGAMES | 12 / 4,9 | 2 až 3 | stejná šablona jako remake Age of Tanks |

- **Puppet:** Puppet Soccer (63,6 tis. MAD), Puppet Soccer: Champs League (36,2 tis. MAD, i když není zveřejněná, má 2 policy úkoly), Puppet Ice Hockey a Puppet Soccer 2. Merge hry vydělají cca 0,22 USD příspěvku ročně na aktivní zařízení, Puppet 0,03. Polovina až plná úroveň merge her dává 12 až 25 tis. ročně. První krok bez remaku: vyřešit policy úkoly Champs League a zkontrolovat reklamy.
- **Před každou obnovou** opravit policy issues a cílové API. Hry pozastavené Googlem nevracet, další prohřešek ohrožuje celý účet.
- **Rodina Age of** (Tanks, Robots, Duck, Zombie) je jedna TD šablona. Remake Age of Tanks v NoxEngine připraví šablonu i pro ostatní.

## 6. Portfolio po účtech

Sloupce: stav na Google Play (v závorce počet policy issues), MAD = aktivní zařízení za posledních 30 dní, tržby včetně reklam v tis. USD za 2024 / 2025 / posledních 12 měsíců (12/2025 až 11/2026), příspěvek po UA nejlepšího roku a posledních 12 měsíců, skupina z kapitoly 5 a potenciál navíc ročně v tis. USD. Tržby jsou z cashflow podle názvu hry. iOS verze vedené pod jiným názvem tu nejsou, proto jsou čísla u některých her o něco nižší než skutečnost.

<!--UCTY-->

- **Robot Squad: Tower Defense TD** na vlastním účtu ARCADE IDLE Casual Games je experimentální reskin Mecha Fortress do robotů. UA od dubna 2026 (Google Ads a Facebook, Richi), kampaň pozastavena 5. 11. Za 12 měsíců 23 tis. USD tržeb, 18 tis. UA, příspěvek 5 tis. Je to první datový bod pro pilíř reskinů: reskin MF s vlastním UA se zaplatil, ale bez velkého zisku.

## 7. K rozhodnutí

| # | Otázka | Návrh |
|---|---|---|
| R1 | Počty v pilířích | reskiny 3 až 5, nové tituly plán 5, Hexapolis 2 + 2 spinoffy, republish ve vlnách III a VI |
| R2 | Pilot nového merge formátu | Merge Neon Car, po ověření Merge Truck a Robot Merge Master |
| R3 | Puppet jako samostatný projekt | ano: nejdřív policy a reklamy u Champs League, remake po ověření pipeline |
| R4 | Seznam u ledu (32 her) | potvrdit; jako první vyřadit The Auditor a Goblins & Gears, hry pozastavené Googlem a casino nevracet nikdy |
| R5 | Intro cinematiky pro oživené hry | ano, jako sada; kdo a rozpočet určí Produkce |
| R6 | Migrace save dat | technické ověření na Tanks Arena do konce ledna |
| R7 | Měření první hodiny hraní v CPI testech | ano od prvního testu s hratelným buildem (Draft Showdown) |
