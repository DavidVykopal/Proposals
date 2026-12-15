# Produktová roadmapa 2027 · pilíře, balíček produktů a portfolio her

> Stav 15. 12. 2026, podklad pro poradu vedení. Navazuje na Propočet k cíli 2027 (scénář C, potřeba 2,74 mil. USD, se zredukovaným rozpočtem 2,60) a na rozpočet po výjezdu. Řešíme jen Google Play. Čísla her: Play Console (posledních 30 dní, export 15. 12.) a NoxHub cashflow (tržby včetně reklam a příspěvek po UA, tis. USD). Data a výpočet: `portfolio/portfolio.py`, tabulka se všemi package names `portfolio/portfolio.csv`.

## 1. Hlavní zjištění

- **Peníze z oživení jsou v živých hrách, které padají, ne ve stažených.** Živé hry (hlavně merge) mají proti svému nejlepšímu roku o cca 270 tis. USD nižší příspěvek. Vrátit čtvrtinu až polovinu dá **68 až 137 tis. USD ročně**, z toho Merge Truck a Robot Merge Master 36 až 72.
- **Stažené hry vydělají málo:** 14, které obnovíme, dají podle historie dohromady 2 až 4 tis. ročně. Jejich hodnota je stránka v obchodě s historií, ne výnos.
- **Spinoffy a remaky dají v roce 2027 realisticky cca 150 tis. USD navíc** (pesimisticky 60, optimisticky 350). Propočet jsme podle portfolia opravili: republish dá 0,25 až 0,5 tis. měsíčně na hru místo 1,5 až 3, protože upgrade merge her už je v základu. Šance scénáře C tím klesla ze 70 na 61 %, minimum 68 % splní jen se zredukovaným rozpočtem (74 %).
- **Puppet je skrytá rezerva:** 4 živé a nezveřejněné hry mají přes 110 tis. aktivních zařízení měsíčně a skoro nulové tržby (3,5 tis. za rok). Remake s monetizací může dát 12 až 25 tis. ročně.
- **Portfolio je přerostlé:** z 95 her dělá peníze 6 her jádra (826 tis. příspěvku za 12 měsíců). 37 her necháme u ledu.

**Shrnutí:**

- **Čtyři pilíře na rok 2027:** reskiny 3 až 5, nové tituly 5 až 10 (plánujeme s 5), spinoffy (Hexapolis 2, nový merge formát, tankový arena battler podle Draft Showdown od Voodoo) a republish a remaky (Tanks Arena, Age of Tanks a oživení portfolia).
- **Portfolio na Google Play:** 95 her na čtyřech účtech (HIA 18, Master Play 12, NOXGAMES 64, ARCADE IDLE Casual Games 1). NoxHub a HexaFort nejsou hry, ze seznamu jsme je vyřadili.
- **Oživení:** 19 živých her převedeme na NoxEngine (upgrade), 14 stažených obnovíme, 7 Puppet her jako samostatný projekt, na stránkách 11 dalších her uděláme nové tituly nebo experimenty, 37 u ledu. Všechny účty jsou rozhodnuté po hrách (David 15. 12.), postup ve vlnách je v kapitole 6.
- **Všechny oživené hry dostanou nové intro cinematiky.** Draft Showdown je v backlogu CPI testů jako CPI-46 s pěti tématy.

## 2. Pilíře

| Pilíř | Kolik v 2027 | Co to je | Jak vybíráme | Kdy | Scénář C |
|---|---|---|---|---|---|
| **Reskiny MF** | 3 až 5 | ověřený gameplay Mecha Fortress, mění se téma | CPI testy témat (cíl A) | II až V | 5 |
| **Nové tituly** | 5 až 10, plánujeme 5 | hry jako z GameJamu: větší twisty, jiné idle a strategické gameplaye | CPI test, pak hratelný build; kill nebo scale po prvním měsíci | od II | 6 |
| **Spinoffy** | Hexapolis 2 + 2 | Hexapolis 2, nový merge formát, tankový arena battler (kap. 3) | CPI test; merge formát A/B proti staré hře | Hex 2 výroba v Q1 | Hex 2 + 2 |
| **Republish a remaky** | Tanks Arena, Age of Tanks, vlny oživení | stejná hra v NoxEngine, malé úpravy (kap. 4 až 6) | podle potenciálu z portfolia | Tanks Arena do 14. 2., vlny 0 až 3 | 10 |

**Kolik dají spinoffy a remaky** (navíc proti základu propočtu, tis. USD příspěvku v roce 2027, termíny scénáře C):

| Část | Pesimisticky | Realisticky | Optimisticky |
|---|---|---|---|
| Hexapolis 2 (květen) | 15 | 52 | 130 |
| 2 spinoffy (duben a červen) | 40 | 78 | 182 |
| 10 republishů (březen a červen) | 6 | 18 | 35 |
| **Celkem** | **cca 60** | **cca 150** | **cca 350** |

- Pesimisticky Hexapolis 2 ubírá hráče dnešnímu Hexapolisu a spinoffy vydělávají jako slabý nový titul. Když nevyjde nový merge formát, přijde navíc základ propočtu o cca 40 tis. (počítá s růstem merge her od května).
- Republish sám dá málo, jeho smysl je jedna technologie a live ops na celém portfoliu. Peníze v oživení jsou v upgradu merge her, který už propočet počítá v základu.

- **Idle arcade jako podkategorie nových titulů.** Jednoduché hry, kde postavička provozuje kliniku pro zvířátka, pizzerii a podobně, inspirace Kingshot. Proof of concept na vizuálech Cute Animals: Pet Doctor. Tenhle žánr jsme vždycky chtěli zkusit.
- **Nové tituly:** počítáme s 5, každý navíc je bonus. Když se něco povede výrazně líp nebo trefíme hodně nízké CPI, dobří lidé na tom budou dělat víc, ale nemůžeme na to spoléhat. Proto potřebujeme vlastní tituly, i kdyby byly nenápadné.
- **Reskiny** vychází z CPI testů témat, nic dalšího k rozhodnutí.

## 3. Spinoffy

| Spinoff | Co | Stránka v obchodě | Další krok |
|---|---|---|---|
| **Hexapolis 2** | modernizace mety a úprava gameplaye, ne nová hra; město (City V2) | nová stránka, nebo převzít starou od Hex Polis či Terra Hex | výroba začátkem roku, vydání v květnu |
| **Nový merge formát** (Jirkův návrh) | méně aktivního mergování na gridu, víc tlačítek a stavění, inspirace moderními merge hrami | update stejné aplikace staré merge hry | pilot na Merge Airplane 2, pak ostatní |
| **Tankový arena battler** (podle Draft Showdown od Voodoo) | top-down aréna, mezi koly draft schopností 1 ze 3, vizuál Tanks Arena | nová stránka (Tank Survivor má 4 policy issues) | CPI test CPI-46 |

- **Merge formát má dvojí využití.** Nejdřív nahradí staré merge hry, pokud bude mít lepší čísla: update stejné aplikace zachová instalace, hodnocení a pozice v obchodě. Pak s ním obsadíme nová témata. Kandidáti podle potenciálu: Merge Truck, Merge Neon Car, Merge Cute Animals, Merge AirPlane. Robot Merge Master, Merge Master Tanks a Duck Warriors půjdou na hotovou šablonu Merge Master. **Pilot: Merge Airplane 2**, první hra NoxEngine v produkci. Po ověření Merge Truck a Merge Neon Car (kap. 6).
- **Draft Showdown v CPI testu (CPI-46):** vycházíme z Draft Showdown od Voodoo, název testu je stejný. Témata: D1 kreslené tanky (vizuál Tanks Arena, baseline), D2 doodle WarCraft, D3 roztomilá zvířátka a kapybary (Capybara Go ukazuje široké casual publikum), D4 anime a chibi hrdinové (nejsilnější téma skill-choice akcí v US a Asii), D5 ninjové a samurajové. D3 až D5 jsou návrh podle trhu, ne data. Téma, které vyhraje v testu Tank Survivor (CPI-38), přidat jako D6.

## 4. Napříč pilíři: výroba a měření

- **Pipeline vydávání.** Když se ověří (NoxEngine krok 1 na Merge Spaceship, krok 2 remake), vydávání bude poloautomatické: build, store listing, kreativy a ASO. Teprve pak má smysl obnovovat portfolio ve vlnách.
- **CPI testy na hratelné hře.** Lidi z reklamy pošleme do skutečné hry na zhruba hodinu a měříme chování v první hodině: dokončený tutoriál, délku a počet sessions, návrat druhý den a první monetizační signály. Nejnižší CPI není cíl: levné téma může přivést hráče s nízkým LTV, jiné téma s vyšším CPI může mít lepší poměr (porada 14. 12.).
- **Jedna technologie pro celé portfolio.** V Unity zůstávají jen Mecha Fortress, Red Command, Sector a Hexapolis: jsou technologicky nejnovější, rozšiřujeme je a dostávají upgrady SharedGameBackend. Každá další hra, která v portfoliu zůstane, přejde na NoxEngine, minimálně remake a drobné úpravy. Kategorie „nechat běžet bez investice“ proto nemáme: hra buď přejde na NoxEngine, nebo jde k ledu.
- **Republish do NoxEngine bez velkého překopu:** nanejvýš přidat feature, monetizační placement a upravit ekonomiku.
- **Migrace save dat (ověřit).** Když je republish update stejného package, data zůstávají v zařízení a nový build musí umět přečíst starý formát (Unity PlayerPrefs nebo save soubor). Když jde o nový package, poslední update staré hry nahraje save na SharedGameBackend (Nox ID) a nová hra si ho stáhne. Důležité u Tanks Arena a Age of Tanks, u merge her méně.
- **Nové intro cinematiky pro všechny oživené hry.** Lepší první dojem a zároveň materiál pro kreativy a store video. Vyrábět jako sadu jedním postupem (AI video a vlastní střih), cca 15 až 30 s na hru.

## 5. Oživení portfolia: co uděláme s kterou hrou

Každou z 95 her jsme zařadili do jedné z osmi skupin podle toho, co s ní v roce 2027 uděláme. Částky jsou v tis. USD. „Vydělávají dnes“ je příspěvek po UA za posledních 12 měsíců, tedy tržby z reklam a nákupů minus to, co jsme zaplatili za reklamu. „Navíc po oživení“ je odhad, o kolik víc dají ročně, když skupinu oživíme. Počítáme, že se vrátí čtvrtina až polovina toho, o kolik hra proti svému nejlepšímu roku spadla. U jádra a ostatních skupin bez oživení odhad nedáváme.

| Skupina | Her | Co s nimi uděláme | Příklady | Vydělávají dnes za rok | Navíc za rok po oživení |
|---|---|---|---|---|---|
| **jádro** | 6 | Hry, které nesou firmu. Mají vlastní plán, oživení se jich netýká. | Mecha Fortress, Sector, Hexapolis, Tanks Arena, Age of Tanks, Car Race | 826 |  |
| **upgrade** | 19 | Živé hry, které v portfoliu zůstávají. Všechny převedeme na NoxEngine (remake a drobné úpravy), merge hry dostanou nový merge formát jako update stejné aplikace. Peníze navíc dají hlavně ty, které proti nejlepšímu roku spadly. | Merge Truck, Robot Merge Master, Merge Neon Car, Assassin Hero, Star Marines | 214 | 68 až 137 |
| **Puppet** | 7 | Puppet hry: hodně hráčů, skoro žádné tržby. Samostatný projekt, remake s reklamami a nákupy. | Puppet Soccer, Puppet Soccer: Champs League, Puppet Ice Hockey | 3,5 | 12 až 25 (odhad níže) |
| **obnovit** | 14 | Stažené hry, které vrátíme ve stejném žánru na šabloně v NoxEngine, dávkově, až bude hotová pipeline. | Merge Animals Zoo, Dark Deck, Clash of Cultures | 1,3 | 2 až 4 |
| **stránka pro nový titul** | 11 | Stažené nebo nezveřejněné hry, na jejichž stránce v obchodě uděláme jinou hru: nový titul nebo spinoff na hotové šabloně. | Agent Hero, Superhero Stickman, Cute Animals: Pet Doctor, Underbite | 0,8 |  |
| **u ledu** | 37 | Hry, které nevracíme: zavřené nebo pozastavené Googlem (riziko pro celý účet), sloty, puzzle, staré hry z let 2015 až 2018 a koncepty, kterých se nikdo neujal (The Auditor). | Banana and Cat Memes, Nox Air Hockey, Sunny Slots | 0,3 |  |
| **test, koncept** | 1 | Interní testy a nedokončené koncepty, neřešíme. | NoxHub, Voldemort, HexaFort | 0 |  |
| **Celkem** | **95** | | | **1046** | **70 až 141 bez Puppet** |

**Šablony v NoxEngine.** Každou hru, kterou oživíme, postavíme na jedné šabloně. Tabulka ukazuje, kolik her která šablona odemkne. Hry jsou zařazené podle rozhodnutí Davida z 15. 12. Gear War a Underbite (hry s koly) necháváme jako volný prostor pro budoucí experimenty. Nové šablony k přípravě: idle arcade (proof of concept), karetní hra, Car Race, Puppet Soccer, Summoner Storm a Hexapolis styl pro War Hex.

| Šablona v NoxEngine | Stav | Her | Hry |
|---|---|---|---|
| **Mecha Fortress / Sector (TD)** | hotová se Sectorem | 9 | Agent Hero: Action Hitmaster, Little Sugar Hero: Idle Tower, Superhero Stickman: Stick Hero, Goblins & Gears: Tower Defense, Robot Squad: Tower Defense TD, Assassin Hero: Infinity Blade, Mage Legends: Wizard Archer, Wild West Hero: Cowboy RPG, Star Marines: War Invasion TD |
| **Nový merge formát (Jirkův koncept)** | vzniká, první hra Merge Airplane 2 | 14 | Merge Airplane 2: Plane Merger, Merge Animals Zoo: Safari Park, Merge Cyber Car: Highway Racer, Merge Fluffy Animals: Egg pets, Merge Jewels: Gems Merger Game, Merge Shark: Idle Shark Games, Merge Spaceship: Starfield, Puppet Football Clicker, Merge Truck: Monster Truck, Merge AirPlane: Plane Merger, Merge Burger: Tycoon Merger, Merge Cute Animals: Pets Games, Merge Muscle Car: Cars Merger, Merge Neon Car: Idle Car Merge |
| **Merge Master (dvě armády)** | hotová v NoxEngine | 4 | Monster Defense: Merge & Fight, Duck Warriors: Merge War Games, Merge Master Tanks: Tank wars, Robot Merge Master: Car Games |
| **Age of (TD)** | z remaku Age of Tanks | 5 | Clash of Cultures: TD Mayhem, Age of Duck Warriors: War Game, Age of Robots: Superhero Wars, Age of Tanks Warriors: TD War, Age of Zombie Warriors: TD War |
| **Idle arcade** | proof of concept na vizuálech Pet Doctor, inspirace Kingshot | 2 | Cute Animals: Pet Doctor, Family Adventure Idle Survival |
| **Karetní hra** | připravit (card game template) | 3 | Dark Deck Dragon Loot Cards, Card Crushers: Deck PvP Battle, Shadow Deck: Magic Heroes CCG |
| **Car Race (závody)** | připravit (Car Race template) | 1 | Car Race: 3D Racing Cars Games |
| **Puppet Soccer** | připravit (Puppet Soccer template) | 7 | Puppet Soccer Zoo - Football, Puppet Ice Hockey: Pond Head, Puppet Soccer - Football, Puppet Soccer 2: Football Games, Puppet Soccer Football 2015, Puppet Soccer: Champs League, Puppet Tennis |
| **Space Hex (merge shooter)** | z remaku Space Hex | 1 | Space Hex: War Merge Shooter |
| **Hexapolis styl v NoxEngine** | připravit | 1 | War Hex: Army men & tactics |
| **Summoner Storm** | připravit (Summoner Storm template) | 1 | Summoner Storm: Tower Conquest |
| **Stejná hra v NoxEngine** | republish s drobnými úpravami | 1 | Merge Tanks: Fortress Defense |
| **Libovolná hotová šablona** | podle tématu | 1 | Zombie City Defense |

- **Co z toho plyne:** skoro všechno, co oživení může přinést (68 až 137 tis. ročně), je ve skupině upgrade, tedy v živých hrách, které padají. Stažené hry ve skupině obnovit dají dohromady jen 2 až 4 tis. Puppet je samostatný odhad níže.

**Hry s největším potenciálem** (navíc za rok po oživení, tis. USD):

| Hra | Účet | Příspěvek nejlépe / 12 m | Potenciál ročně | Cesta |
|---|---|---|---|---|
| Merge Truck: Monster Truck | Master Play | 149 / 55 | 24 až 47 | merge formát |
| Robot Merge Master: Car Games | NOXGAMES | 68 / 19 | 12 až 25 | šablona Merge Master |
| Merge Neon Car: Idle Car Merge | NOXGAMES | 46 / 15 | 8 až 15 | merge formát |
| Puppet (7 her) | NOXGAMES, Master Play | 9,4 / 3,5 | 12 až 25 | šablona Puppet Soccer s monetizací |
| Merge Cute Animals: Pets Games | NOXGAMES | 29 / 14 | 4 až 7 | merge formát |
| Assassin Hero: Infinity Blade | NOXGAMES | 16 / 1,9 | 4 až 7 | reskin MF |
| Shadow Deck: Magic Heroes CCG | NOXGAMES | 30 / 17 | 3 až 7 | karetní šablona |
| Mage Legends: Wizard Archer | NOXGAMES | 15 / 2,0 | 3 až 7 | reskin MF |
| Merge AirPlane: Plane Merger | NOXGAMES | 22 / 9,1 | 3 až 6 | merge formát |
| Merge Master Tanks: Tank wars | NOXGAMES | 51 / 41 | 3 až 5 | šablona Merge Master |
| Rodina Age of (Robots, Duck, Zombie) | NOXGAMES | 12 / 4,9 | 2 až 3 | stejná šablona jako remake Age of Tanks |

- **Puppet:** Puppet Soccer (63,6 tis. MAD), Puppet Soccer: Champs League (36,2 tis. MAD, i když není zveřejněná, má 2 policy úkoly), Puppet Ice Hockey a Puppet Soccer 2; k tomu Puppet Soccer 2015, Puppet Soccer Zoo a Puppet Tennis, až bude šablona. Merge hry vydělají cca 0,22 USD příspěvku ročně na aktivní zařízení, Puppet 0,03. Polovina až plná úroveň merge her dává 12 až 25 tis. ročně. První krok bez remaku: vyřešit policy úkoly Champs League a zkontrolovat reklamy.
- **Před každou obnovou** opravit policy issues a cílové API. Hry pozastavené Googlem nevracet, další prohřešek ohrožuje celý účet.
- **Rodina Age of** (Tanks, Robots, Duck, Zombie) je jedna TD šablona. Remake Age of Tanks v NoxEngine připraví šablonu i pro ostatní.

## 6. Postup: šablony a vlny vydání

Pořadí podle toho, kde jsou peníze a co je hotové. Nejdřív hry na hotových šablonách s největším potenciálem (merge, Age of, Merge Master), souběžně Tanks Arena kvůli Valentýnu. Hry na nových šablonách až po jejich přípravě. Termíny navazují na gate NoxEngine 31. 1. a na vlny republishe v propočtu (březen a červen).

| Vlna | Kdy | Co vydáme | Proč teď |
|---|---|---|---|
| **0** | prosinec až leden | Merge Airplane 2 (první hra NoxEngine v produkci, pilot nového merge formátu), Merge Spaceship (NoxEngine krok 1), remake Tanks Arena (do 14. 2.) | ověří engine, pipeline i merge formát; Tanks Arena má pevný termín |
| **1** | únor až březen | **Age of:** Age of Tanks, Age of Robots, Age of Duck, Age of Zombie, Clash of Cultures. **Merge Master:** Merge Master Tanks, Robot Merge Master, Duck Warriors, Monster Defense. **Merge formát po pilotu:** Merge Truck, Merge Neon Car. **Tank Survivor** jako nový titul podle CPI testu | hotové šablony a největší potenciál (merge hry 36 až 72 tis. jen Truck a Robot) |
| **2** | duben až červen | **Zbytek merge her:** Merge Cute Animals, Merge AirPlane, Merge Fluffy, Merge Muscle Car, Merge Animals Zoo, Merge Cyber Car, Merge Jewels, Merge Shark, Merge Burger. **Šablona MF:** Star Marines (s původním artem), Mage Legends, Assassin Hero, Robot Squad, Goblins & Gears, Superhero Stickman, Agent Hero, Little Sugar Hero, Wild West Hero. **Dál:** Space Hex, Merge Tanks: Fortress Defense, Puppet Soccer a Champs League (když bude šablona) | hotové šablony, menší hry; MF reskiny s tématem z CPI testů se počítají do pilíře reskinů |
| **3** | od července | **Karetní:** Shadow Deck, Dark Deck, Card Crushers. **Puppet:** Puppet Ice Hockey, Puppet Soccer 2, Puppet Soccer Zoo, Puppet Soccer 2015, Puppet Tennis. **Idle arcade:** Cute Animals: Pet Doctor, Family Adventure. **Dál:** Car Race, Summoner Storm, War Hex, Zombie City Defense | nové šablony, které se chystají v Q1 a Q2 |

- **Šablony připraví David v Q1:** idle arcade (proof of concept), karetní hra, Car Race, Puppet Soccer a Summoner Storm. Hotové jsou Mecha Fortress / Sector, Merge Master a Age of; nový merge formát vzniká na Merge Airplane 2.
- **U každého remaku** nejdřív rychlá analýza dat a lehce nový koncept, ne jen převod.
- **Kapacita je limit, ne peníze.** Vln je přes 40 her, propočet počítá s 10 republishi. Hry navíc přinesou málo (0,25 až 0,5 tis. měsíčně), jejich smysl je jedna technologie a live ops na celém portfoliu. Když kapacita nestačí, škrtá se od konce vlny 3.

## 7. Portfolio po účtech

Sloupce: stav na Google Play (v závorce počet policy issues), MAD = aktivní zařízení za posledních 30 dní, tržby včetně reklam v tis. USD za 2024 / 2025 / posledních 12 měsíců (12/2025 až 11/2026), příspěvek po UA nejlepšího roku a posledních 12 měsíců, skupina z kapitoly 5 a potenciál navíc ročně v tis. USD. Tržby jsou z cashflow podle názvu hry. iOS verze vedené pod jiným názvem tu nejsou, proto jsou čísla u některých her o něco nižší než skutečnost.

### HIA (Hyper Idle Arcade Games) (18 her)

| Hra | Stav | MAD | Tržby 24 / 25 / 12 m | Příspěvek nejlépe / 12 m | Skupina | Potenciál ročně | Šablona a poznámka |
|---|---|---|---|---|---|---|---|
| **Živé (3)** | | | | | | | |
| Merge Fluffy Animals: Egg pets | živá | 5,9 tis. | 14 / 13 / 3,6 | 9,4 / 3,6 | upgrade | 1 až 3 | **Nový merge formát (Jirkův koncept)** |
| Merge Airplane 2: Plane Merger | živá | 3,1 tis. | 4,4 / 7,0 / 2,5 | 3,5 / 2,5 | upgrade | < 1 | **Nový merge formát (Jirkův koncept)**; **první hra NoxEngine v produkci** |
| Nox Air Hockey: Ice Cup | živá (1 policy) | 1 |  |  | u ledu |  | formát nedává smysl |
| **Nezveřejněné (7)** | | | | | | | |
| Merge Animals Zoo: Safari Park | nezveřejněná (2 policy) | 215 | 2,0 / 1,2 / 0,3 | 2,0 / 0,3 | obnovit | < 1 | **Nový merge formát (Jirkův koncept)**; merge se zvířátky, sedí na nový formát |
| Cute Animals: Pet Doctor | nezveřejněná | 585 | 1,0 / 0,1 / 0,0 | 1,0 / 0,0 | stránka pro nový titul |  | **Idle arcade**; idle arcade z koupeného asset packu; jednoduchý spinoff nanovo, PoC idle arcade na jejích vizuálech |
| Superhero Stickman: Stick Hero | nezveřejněná (2 policy) | 345 | 0,7 / 0,5 / 0,0 | 0,7 / 0,0 | stránka pro nový titul |  | **Mecha Fortress / Sector (TD)**; Archero styl z původního Magera; téma předěláme do stylu MF gameplaye |
| Tank Games: Merge Warzone Army | nezveřejněná (2 policy) | 329 | 8,5 / 0,2 / 0,0 | 3,3 / 0,0 | u ledu |  | Merge Master s tanky (dvě armády), skibidi téma; necháme u ledu |
| Zombie City Defense | nezveřejněná (2 policy) | 47 | 0,1 / 0,1 / 0,0 | 0,1 / 0,0 | stránka pro nový titul |  | **Libovolná hotová šablona**; experiment; libovolná hotová šablona v zombie tématu |
| Agent Hero: Action Hitmaster | nezveřejněná | 10 | 0,0 / 0,0 / 0 | 0,0 / 0 | stránka pro nový titul |  | **Mecha Fortress / Sector (TD)**; nikdy neuspěla; nová hra ve stylu MF |
| Little Sugar Hero: Idle Tower | nezveřejněná (2 policy) | 0 | 0,0 / 0,0 / 0 | 0,0 / 0 | stránka pro nový titul |  | **Mecha Fortress / Sector (TD)**; koncept Idle Archer (věž uprostřed), nikdy neuspěla |
| **Odstraněné Googlem (7)** | | | | | | | |
| Merge Jewels: Gems Merger Game | odstraněná Googlem (4 policy) | 15 | 0,2 / 0,1 / 0,1 | 0,2 / 0,1 | obnovit | < 1 | **Nový merge formát (Jirkův koncept)** |
| Merge Cyber Car: Highway Racer | odstraněná Googlem | 276 | 1,2 / 0,0 / 0,0 | 0,8 / 0,0 | obnovit | < 1 | **Nový merge formát (Jirkův koncept)** |
| Monster Defense: Merge & Fight | odstraněná Googlem (2 policy) | 111 | 2,4 / 0,0 / 0,0 | 2,2 / 0,0 | obnovit | 1 až 1 | **Merge Master (dvě armády)**; Skibidi Merge Master, obnovit na hotové šabloně |
| Merge Spaceship: Starfield | odstraněná Googlem (2 policy) | 109 | 0,1 / 0,0 / 0,0 | 0,1 / 0,0 | obnovit | < 1 | **Nový merge formát (Jirkův koncept)**; NoxEngine krok 1 |
| Merge Shark: Idle Shark Games | odstraněná Googlem | 63 | 0,2 / 0,0 / 0,0 | 0,2 / 0,0 | obnovit | < 1 | **Nový merge formát (Jirkův koncept)** |
| Dark Deck Dragon Loot Cards | odstraněná Googlem | 17 |  |  | obnovit |  | **Karetní hra**; naše první karetní hra |
| Puppet Football Clicker | odstraněná Googlem (1 policy) | 1 |  |  | stránka pro nový titul |  | **Nový merge formát (Jirkův koncept)**; nápad: merge s běhajícími fotbalisty |
| **Pozastavené Googlem (1)** | | | | | | | |
| Banana and Cat Memes: My Cat | pozastavená Googlem | 257 | 0,3 / 0,0 / 0,0 | 0,3 / 0,0 | u ledu |  | zavřená Googlem, nic nedělat |

### Master Play (12 her)

| Hra | Stav | MAD | Tržby 24 / 25 / 12 m | Příspěvek nejlépe / 12 m | Skupina | Potenciál ročně | Šablona a poznámka |
|---|---|---|---|---|---|---|---|
| **Živé (2)** | | | | | | | |
| Car Race: 3D Racing Cars Games | živá | 205 tis. | 96 / 148 / 189 | 70 / 90 | jádro |  | **Car Race (závody)**; remake v NoxEngine, šablona Car Race |
| Merge Truck: Monster Truck | živá (1 policy) | 244 tis. | 226 / 151 / 92 | 149 / 55 | upgrade | 24 až 47 | **Nový merge formát (Jirkův koncept)**; největší propad |
| **V testu (1)** | | | | | | | |
| The Auditor: Rogue Deckbuilder | v testu (1 policy) | 29 |  |  | u ledu |  | experiment; jen když se konceptu někdo ujme |
| **Nezveřejněné (2)** | | | | | | | |
| Goblins & Gears: Tower Defense | nezveřejněná | 1 | 0 / 0,2 / 0,0 | 0 / 0,0 | obnovit |  | **Mecha Fortress / Sector (TD)**; MF s nedoladěným tématem; remake a doladit téma |
| Spinner Slots Fidget Casino | nezveřejněná | 15 |  |  | u ledu |  | sloty nechceme |
| **Odstraněné Googlem (6)** | | | | | | | |
| Clash of Cultures: TD Mayhem | odstraněná Googlem (4 policy) | 13 | 0 / 0,7 / 0,6 | 0,2 / 0,3 | obnovit |  | **Age of (TD)**; předělaný Age of Tanks; přes NoxEngine, hra zůstane stejná |
| Underbite: Rat Rumble Idle War | odstraněná Googlem (5 policy) | 15 | 0 / 0,4 / 0,1 | 0 / 0,1 | stránka pro nový titul |  | koncept s koly se neosvědčil; stránka jako volný prostor pro budoucí experimenty |
| Sunny Slots Casino | odstraněná Googlem | 91 |  |  | u ledu |  | sloty nechceme |
| Card Crushers: Deck PvP Battle | odstraněná Googlem (2 policy) | 18 | 0,0 / 0,0 / 0,0 | 0,0 / 0,0 | obnovit | < 1 | **Karetní hra**; karetní hra, obnovit spolu se Shadow Deck a Dark Deck |
| Puppet Soccer Zoo - Football | odstraněná Googlem (2 policy) | 31 |  |  | Puppet |  | **Puppet Soccer**; obnovit |
| Puppet Football Fighters - PvP | odstraněná Googlem (2 policy) | 4 |  |  | u ledu |  | mrtvý koncept |
| **Koncepty (1)** | | | | | | | |
| Blossom Sorting: Flower Puzzle | koncept | 0 |  |  | u ledu |  | puzzle neřešíme |

### NOXGAMES (64 her)

| Hra | Stav | MAD | Tržby 24 / 25 / 12 m | Příspěvek nejlépe / 12 m | Skupina | Potenciál ročně | Šablona a poznámka |
|---|---|---|---|---|---|---|---|
| **Živé (26)** | | | | | | | |
| Mecha Fortress: Tower Defense | živá | 21 tis. | 0 / 204 / 1262 | 23 / 394 | jádro |  | zůstává v Unity, upgrady SGB |
| Hexapolis: Civilization Wars | živá | 33 tis. | 987 / 569 / 340 | 307 / 214 | jádro |  | zůstává v Unity, update a upgrady SGB; Hexapolis 2 jako samostatná hra |
| Sector Defense: Roguelike TD | živá | 70 tis. | 0 / 0 / 176 | 0 / 3,5 | jádro |  | zůstává v Unity, upgrady SGB |
| Tanks Arena io: Craft & Combat | živá | 40 tis. | 1170 / 281 / 142 | 119 / 64 | jádro |  | remake v NoxEngine do Valentýna (14. 2.) |
| Merge Master Tanks: Tank wars | živá (1 policy) | 181 tis. | 163 / 134 / 107 | 51 / 41 | upgrade | 3 až 5 | **Merge Master (dvě armády)**; šablona připravená |
| Age of Tanks Warriors: TD War | živá | 40 tis. | 285 / 129 / 84 | 84 / 60 | jádro |  | **Age of (TD)**; remake, šablona připravená |
| Robot Merge Master: Car Games | živá (1 policy) | 232 tis. | 284 / 139 / 74 | 68 / 19 | upgrade | 12 až 25 | **Merge Master (dvě armády)**; předělat s jejím artem na šabloně Merge Master |
| Star Marines: War Invasion TD | živá (1 policy) | 669 | 0 / 47 / 66 | 4,1 / 19 | upgrade |  | **Mecha Fortress / Sector (TD)**; koncept MF; obnovit s původním artem |
| Merge Neon Car: Idle Car Merge | živá | 74 tis. | 86 / 51 / 33 | 46 / 15 | upgrade | 8 až 15 | **Nový merge formát (Jirkův koncept)** |
| Merge Cute Animals: Pets Games | živá | 26 tis. | 61 / 47 / 29 | 29 / 14 | upgrade | 4 až 7 | **Nový merge formát (Jirkův koncept)** |
| Shadow Deck: Magic Heroes CCG | živá | 1,9 tis. | 47 / 36 / 26 | 30 / 17 | upgrade | 3 až 7 | **Karetní hra**; třetí karetní hra: jeden systém, tři grafická témata |
| Merge AirPlane: Plane Merger | živá | 26 tis. | 56 / 33 / 22 | 22 / 9,1 | upgrade | 3 až 6 | **Nový merge formát (Jirkův koncept)** |
| Age of Robots: Superhero Wars | živá (1 policy) | 9,2 tis. | 0,9 / 64 / 8,5 | 10 / 4,1 | upgrade | 2 až 3 | **Age of (TD)**; předělat na klasický Age of |
| Puppet Soccer - Football | živá | 64 tis. | 9,4 / 3,4 / 2,3 | 9,4 / 1,7 | Puppet |  | **Puppet Soccer**; nová verze |
| Space Hex: War Merge Shooter | živá (2 policy) | 154 | 0 / 16 / 5,0 | 1,6 / 3,6 | upgrade |  | **Space Hex (merge shooter)**; do NoxEngine jako typ hry: další reskiny, upgrade ekonomiky |
| Merge Muscle Car: Cars Merger | živá | 4,2 tis. | 13 / 13 / 2,2 | 5,8 / 2,2 | upgrade | 1 až 2 | **Nový merge formát (Jirkův koncept)** |
| Mage Legends: Wizard Archer | živá | 670 | 15 / 4,5 / 2,0 | 15 / 2,0 | upgrade | 3 až 7 | **Mecha Fortress / Sector (TD)**; místo Archer stylu reskin MF |
| Assassin Hero: Infinity Blade | živá | 949 | 24 / 3,4 / 1,9 | 16 / 1,9 | upgrade | 4 až 7 | **Mecha Fortress / Sector (TD)**; reskin MF v jeho tématu |
| Puppet Ice Hockey: Pond Head | živá | 9,2 tis. | 0 / 0,0 / 0,2 | 0,0 / 0,2 | Puppet |  | **Puppet Soccer**; nová iterace |
| Gear War: Idle Tank Hero Fight | živá | 312 | 0 / 0,9 / 0,7 | 0 / 0,7 | stránka pro nový titul |  | koncept nefunguje; stránka jako volný prostor pro budoucí experimenty |
| Merge Tanks: Fortress Defense | živá | 1,4 tis. | 6,4 / 6,2 / 0,4 | 3,7 / 0,1 | upgrade | 1 až 2 | **Stejná hra v NoxEngine**; vylepšit, co tam je; opravit ANR 4,67 % |
| Age of Duck Warriors: War Game | živá (2 policy) | 488 | 11 / 1,2 / 0,3 | 0,8 / 0,3 | upgrade | < 1 | **Age of (TD)**; klasický Age of, šablona hotová |
| Puppet Soccer 2: Football Games | živá (2 policy) | 2,8 tis. | 0 / 0,6 / 0,3 | 0 / 0,3 | Puppet |  | **Puppet Soccer** |
| Duck Warriors: Merge War Games | živá (1 policy) | 219 | 0 / 3,5 / 0,1 | 0 / 0,1 | upgrade |  | **Merge Master (dvě armády)**; Merge Master, šablona hotová |
| Capybara Cube Blast 3D Puzzle | živá | 138 |  |  | u ledu |  | experiment, neřešíme |
| MeowCup Field Hockey offline | živá | 37 |  |  | u ledu |  | experiment, neřešíme |
| **V testu (2)** | | | | | | | |
| Merge OldApocalypse | v testu | 0 |  |  | u ledu |  | neřešíme |
| Voldemort | v testu | 0 |  |  | test, koncept |  | interní test |
| **Nezveřejněné (15)** | | | | | | | |
| Puppet Soccer: Champs League | nezveřejněná (2 policy) | 36 tis. | 1,1 / 1,4 / 1,2 | 1,4 / 1,2 | Puppet |  | **Puppet Soccer**; předělat pro Puppet Soccer; 36 tis. MAD |
| Puppet Soccer Football 2015 | nezveřejněná | 205 |  |  | Puppet |  | **Puppet Soccer**; předělat pro Puppet Soccer |
| Mad Puppet Racing - Big Up Hill | nezveřejněná | 12 |  |  | u ledu |  | hill climb necháme |
| Hex Polis (starý) | nezveřejněná | 4 | 0,0 / 0 / 0 | 0,0 / 0 | u ledu |  | nic tam není |
| Hex Get 10 | nezveřejněná | 1 |  |  | u ledu |  | starý koncept |
| 2048 Epic Story | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| Craft 10 | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| Exotic Fruit-Meet Horned Melon | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| Flappy Footballer-Hand Puppets | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| Hockey Runner-Ice Puppets | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| NoxType: Retro Space Shooter | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| Puppet Runner-Hand Footballers | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| Racing game (Crazy Golf Cart) | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| Tiny Drift | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| Tiny Totem Tap | nezveřejněná | 0 |  |  | u ledu |  | starý koncept |
| **Odstraněné Googlem (17)** | | | | | | | |
| Age of Zombie Warriors: TD War | odstraněná Googlem (4 policy) | 22 | 0 / 1,2 / 0,5 | 0,6 / 0,4 | obnovit | < 1 | **Age of (TD)**; obnovit, remake nutný |
| Puppet Football Card Manager | odstraněná Googlem (2 policy) | 34 | 0 / 0,1 / 0,3 | 0,1 / 0,3 | u ledu |  |  |
| War Hex: Army men & tactics | odstraněná Googlem (4 policy) | 74 | 2,7 / 0,9 / 0,2 | 2,7 / 0,2 | obnovit | 1 až 1 | **Hexapolis styl v NoxEngine**; reskin Hexapolisu s tradičnější metou, moderní válečný combat |
| Slot Machines: Wild Casino HD | odstraněná Googlem (2 policy) | 263 |  |  | u ledu |  | sloty nechceme |
| Johnny Spider: Shooter Games | odstraněná Googlem (2 policy) | 238 | 4,3 / 0,0 / 0,0 | 3,2 / 0,0 | u ledu |  | nic |
| Family Adventure Idle Survival | odstraněná Googlem (5 policy) | 63 | 0,2 / 0,0 / 0 | 0,0 / 0 | stránka pro nový titul |  | **Idle arcade**; jako Pet Doctor: idle arcade s využitím jejích assetů |
| Merge Burger: Tycoon Merger | odstraněná Googlem | 32 | 0,0 / 0 / 0 | 0,0 / 0 | obnovit | < 1 | **Nový merge formát (Jirkův koncept)** |
| Puppet Soccer: Manager | odstraněná Googlem (1 policy) | 26 |  |  | u ledu |  |  |
| Wild West Hero: Cowboy RPG | odstraněná Googlem | 14 | 0,0 / 0,0 / 0,0 | 0,0 / 0,0 | stránka pro nový titul |  | **Mecha Fortress / Sector (TD)**; hra typu Mage Legends; udělat z ní MF hru |
| Summoner Storm: Tower Conquest | odstraněná Googlem | 17 | 0,0 / 0 / 0 | 0,0 / 0 | obnovit | < 1 | **Summoner Storm**; koupená od jiného vývojáře; obnovit, dobře se reskinuje; migrace |
| Tank Survivor: Battle Arena io | odstraněná Googlem (4 policy) | 16 | 0,1 / 0,0 / 0,0 | 0,0 / 0,0 | stránka pro nový titul |  | stránka pro Tank Survivor nebo tankový arena battler (CPI-38, CPI-46) |
| Jerk Striker: Crazy Ball Kicks | odstraněná Googlem | 6 |  |  | u ledu |  |  |
| Puppet Tennis | odstraněná Googlem (2 policy) | 5 |  |  | Puppet |  | **Puppet Soccer**; až bude Puppet šablona |
| Terra Hex | odstraněná Googlem | 3 |  |  | u ledu |  | nic |
| Cookie Hero: Gingerbread Man | odstraněná Googlem | 2 | 0,0 / 0 / 0 | 0,0 / 0 | u ledu |  | + koncept |
| Fantasy Finger Football | odstraněná Googlem (2 policy) | 1 |  |  | u ledu |  |  |
| Puppet Soccer Clash | odstraněná Googlem | 0 |  |  | u ledu |  |  |
| **Pozastavené Googlem (2)** | | | | | | | |
| Mad Puppet Racing - Big Nox Hill | pozastavená Googlem | 0 |  |  | u ledu |  | pozastavená |
| Summer Slots - Casino Machines | pozastavená Googlem | 0 |  |  | u ledu |  | pozastavená, sloty |
| **Koncepty (2)** | | | | | | | |
| Merge Viking Weapons | koncept | 0 |  |  | u ledu |  | koncept |
| Zombie Hero | koncept | 0 |  |  | u ledu |  | nikdy nevyšlo |

### ARCADE IDLE Casual Games (1 hra)

| Hra | Stav | MAD | Tržby 24 / 25 / 12 m | Příspěvek nejlépe / 12 m | Skupina | Potenciál ročně | Šablona a poznámka |
|---|---|---|---|---|---|---|---|
| **Živé (1)** | | | | | | | |
| Robot Squad: Tower Defense TD | živá | 0 | 0 / 0,2 / 23 | 0,2 / 5,1 | upgrade |  | **Mecha Fortress / Sector (TD)**; experimentální reskin MF do robotů, předělat do NoxEngine na šabloně Sector; MAD chybí v exportu |

- **Robot Squad: Tower Defense TD** na vlastním účtu ARCADE IDLE Casual Games je experimentální reskin Mecha Fortress do robotů. UA od dubna 2026 (Google Ads a Facebook, Richi), kampaň pozastavena 5. 11. Za 12 měsíců 23 tis. USD tržeb, 18 tis. UA, příspěvek 5 tis. Je to první datový bod pro pilíř reskinů: reskin MF s vlastním UA se zaplatil, ale bez velkého zisku.

## 8. K rozhodnutí

| # | Otázka | Návrh |
|---|---|---|
| R1 | Počty v pilířích | reskiny 3 až 5, nové tituly plán 5, Hexapolis 2 + 2 spinoffy, republish ve vlnách 0 až 3 (kap. 6) |
| R2 | Pořadí vydávání | vlny 0 až 3 podle kapitoly 6; při nedostatku kapacity škrtat od konce vlny 3 |
| R3 | Puppet jako samostatný projekt | ano: nejdřív policy a reklamy u Champs League, remake po ověření pipeline |
| R4 | Seznam u ledu (37 her) | potvrdit; hry zavřené Googlem a sloty nevracet nikdy, The Auditor jen když se konceptu někdo ujme |
| R5 | Intro cinematiky pro oživené hry | ano, jako sada; kdo a rozpočet určí Produkce |
| R6 | Migrace save dat | technické ověření na Tanks Arena do konce ledna |
| R7 | Měření první hodiny hraní v CPI testech | ano od prvního testu s hratelným buildem (Draft Showdown) |
