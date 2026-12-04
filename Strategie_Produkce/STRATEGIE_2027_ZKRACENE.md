# Produkční strategie 2027 ve zkratce · revize 4. 12. 2026

> Zkrácená verze `STRATEGIE_PRODUKCE.md` (verze 8) pro produktovou poradu 7. 12. a výjezd 10. 12. Vychází z porady 3. 12., hovoru s Čoudem 4. 12., rovnice 2027 a dat hubu k 26. 11. Verze 8 zapracovává Davidovo upřesnění ze 4. 12. odpoledne (pořadí kroků na začátku roku, jeden reskin v Unity, rereleasy, cíl +10 % ze stávajících her). Částky v USD, pokud není uvedeno jinak. Návrh Davida k diskusi.

## 1. Zadání v jedné větě

- **Firmě 1 mil. USD EBITDA po všech odměnách**, tedy příspěvek po UA **2,46 mil. USD, o 72 % víc než 2026** (1,43 mil.).
- **Stávající hry** (Red Command, Sector Defense, staré portfolio) dají cca **3/5**. **Nová produkce musí dát cca 40 % (0,99 mil.), plán B 50 %**, kdyby stávající hry dopadly jako Mecha Fortress.
- **Konzervativně dají nové hry 0,23 mil., mezera je 0,76 mil.** Reskin by musel vydělávat cca 39k měsíčně (MF v létě 24k, na vrcholu 49k).
- **Rozhoduje Q1:** nová hra potřebuje cca 2 měsíce do zisku. Hra z března vydělává do konce roku 9 měsíců, hra ze září 3. Proto co nejvíc výstupů v prvním kvartálu.

## 2. Pořadí kroků 2027

| Kdy | Co | Proč |
|---|---|---|
| **Přelom roku** (XII až I) | **témata dalších her MF-branch a Hexu** z CPI testů; **Hex nejdřív ověřit** u hráčů (PvP, City V2), pak ho přetvořit v NoxEngine | nevyrábět nic bez dat; Hex v NoxEngine až po důkazu, že ho hráči chtějí |
| **Q1** | **jeden release pro každou hlavní hru** (Red Command, Sector Defense, Mecha Fortress, Hexapolis); **Sector dotáhnout na úroveň Red Command** (UA, ekonomika) | stávající hry nesou 3/5 rovnice a jsou nejrychlejší páka |
| **Q1** | **SharedGameBackend do MF a Sectoru:** lepší live ops a sociální funkce, **cíl výnosy z těchto her +10 %** | první produkční nasazení SGB a měřitelný přínos |
| **Q1** | **reskin MF #1 v Unity** s AI nástroji na optimalizaci výroby (assety, sprite sheety, store) | ověřený recept, nečeká na NoxEngine |
| **Q1** | **NoxEngine kroky 1 a 2:** stará hra 1 : 1 do obchodu, modernizace staré hry s automatizací store a ASO | ověří SDK, telefony a pipeline; z kroků vznikají první rereleasy |
| **Od Q2** | **kombinace rereleasů starších titulů a nových releasů** z GameJamu nebo idle strategií z NoxEngine; **další reskiny už z NoxEngine** | tolik titulů, kolik potřebuje rovnice, a každý v naší kvalitě |

**Princip kvality:** chceme umět vydat hodně her (klidně desítky měsíčně), ale vydáváme jen to, co má naši kvalitu. Počet řídí cíl roku, ne číslo v plánu. Lidé na pozicích jsou nejvyšší kontroloři kvality. Čím víc možností, tím důležitější je říct, co neděláme.

## 3. Strategie na jedné stránce

| Pilíř | Co | Cíl |
|---|---|---|
| **A. Stávající hry** | release v Q1 pro každou hlavní hru; Sector na úroveň RC; live ops a social přes SGB v MF a Sectoru | **výnosy MF a Sectoru +10 %**, Sector s příspěvkem jako RC |
| **B. MF-branch reskiny** | #1 v Unity s AI nástroji, #2 a další z NoxEngine; témata z CPI | soft launch #1 v III, každý reskin s ČM blízko RC |
| **C. Hexapolis** | ověřit PvP a City V2 u hráčů, pak Hex přetvořit v NoxEngine (rerelease); Hexapolis 2 jen po gate | data pro gate do konce Q1 |
| **D. Rereleasy a nové releasy** | starší tituly přes NoxEngine kroky 1 a 2; nové hry z GameJamu a idle strategie z NoxEngine | tolik vydání, kolik chybí do rovnice |
| **Sdílený základ** | SharedGameBackend, City V2, MF meta, NoxEngine pipeline, CPI testy | každá další hra levnější a rychlejší |

## 4. Co se změnilo od listopadu

- **NoxEngine je reálný kandidát na pipeline:** jam v něm běží, Survivor remake je 1 : 1 a jede 60 fps i na starém telefonu, testuje se automatizace od promptu po store. Nic z plánu na něm nestojí, dokud nepřejdou kroky 1 a 2.
- **Jen jeden reskin v Unity.** Další reskiny jdou z NoxEngine, jakmile projdou kroky 1 a 2.
- **Rereleasy starších titulů jsou nová kategorie:** vznikají přirozeně z NoxEngine kroků 1 a 2 a mají známá data.
- **Featury Hexu se letos nenasadily,** jdou hráčům v Q1. Hexapolis má cca 5 tis. DAU. Hex v NoxEngine až po ověření.
- **Stávající hry mají vlastní cíl:** +10 % výnosů MF a Sectoru přes SGB live ops a social, Sector na úroveň RC.
- **B2B:** Indie skončila (demo zaplacené), Puppet bez kontaktu. Nový směr: oslovit publishery a nabídnout hotové hry.

## 5. Roadmapa 2027 po kvartálech

| | Stávající hry | Reskiny | Rereleasy a nové releasy | Sdílené a podpora |
|---|---|---|---|---|
| **Q1** | **release pro RC, Sector, MF a Hex**; SGB live ops a social v MF a Sectoru; PvP a City V2 v Hexu u hráčů; RC rozhodnutí testu | **reskin #1 výroba v Unity** s AI nástroji, téma z CPI | NoxEngine krok 1 (stará hra 1 : 1) a krok 2 (modernizace); Q1 prototypy (Warcamp, hry z jamu, idle strategie), max 2 sprinty | CPI kola témat MF a Hexu, outsourcing grafiky do 31. 1., oslovení publisherů |
| **Q2** | UGC v Hexu, gate Hexapolis 2 (III), vyhodnocení +10 % | **reskin #1 soft launch III**, global V; **reskin #2 z NoxEngine** | první rereleasy na store; **Hex v NoxEngine** po ověření; greenlight nového titulu #1 (III) | NoxEngine krok 3 (nová hra až po kampaně), City V2 do reskinů, B2B dealy |
| **Q3** | live ops pokračují | **reskin #2 soft launch VI**, reskin #3 výroba | **nový titul #1 soft launch IX** (idle strategie nebo hra z jamu), další rereleasy | City V2 V3 (mapa, útoky) |
| **Q4** | | **reskin #3 soft launch X** | nový titul #1 global XI, **titul #5 soft launch XII** | |

- **Plán vydání:** aspoň 5 nových titulů v soft launchi (3 reskiny, nový titul #1, titul #5) a k tomu rereleasy. Kolik přesně, řídí rovnice: když reskiny vydělávají méně než 39k měsíčně, přidáváme vydání, ne snižujeme laťku.
- **Kde přidat peníze do rovnice:** launche co nejdřív (reskin #2 zkusit už v V), víc reskinů a rereleasů, pokud NoxEngine zkrátí výrobu, +10 % ve stávajících hrách.

## 6. NoxEngine: nasazení ve 3 krocích

| Krok | Co | Kdy | Ověřuje |
|---|---|---|---|
| 1 | stará nebo zrušená hra 1 : 1 jako nový bundle do produkce | I | SDK (reklama, attribution, IAP), store, provoz na reálných zařízeních |
| 2 | modernizace staré hry včetně automatizace store listingu, ASO a loga | I až II | pipeline kolem hry, úspora času marketingu |
| 3 | nový titul z nápadu (idle strategie, Warcamp nebo hra z jamu) přes art a marketing až po kampaně | II až III | celý cyklus od nápadu po UA |

- **Když projdou kroky 1 a 2:** reskin #2 a #3, rereleasy a Hex jedou v NoxEngine. **Když projdou všechny tři,** limitem jsou jen nápady a schopnost je prodat.
- **Když krok 1 neprojde:** všechno jede v Unity, reskin #1 je v Unity tak jako tak.

## 7. Priority Q1 (návrh OKR za Produkci)

| # | Cíl | Měří se |
|---|---|---|
| 1 | Release pro každou hlavní hru, Sector na úroveň RC | 4 releasy do 31. 3.; příspěvek Sectoru proti RC |
| 2 | SGB live ops a social v MF a Sectoru | nasazeno; výnosy MF a Sectoru +10 % proti XII 2026 |
| 3 | PvP a City V2 v Hexu u hráčů | zapnuto, data pro gate Hexapolis 2 a Hex v NoxEngine |
| 4 | Reskin #1 v Unity připravený na soft launch III | výroba podle plánu, čas výroby s AI nástroji proti MF |
| 5 | NoxEngine kroky 1 a 2 v produkci | 2 hry na store z NoxEngine |
| 6 | Témata reskinů a Hexu z CPI, Q1 prototypy rozhodnuté | aspoň 2 kola CPI; 100 % prototypů po 2 sprintech |

## 8. Rizika a plán B

- **Stávající hry propadnou** (jako MF): nová produkce musí dát 50 %. Plán počítá s rezervou, release v Q1 a live ops jsou první obrana.
- **Reskiny nevydělají 39k měsíčně:** víc pokusů levněji (NoxEngine, rereleasy), CPI před každou výrobou, rychlé zabití slabých titulů po soft launchi.
- **NoxEngine neprojde krokem 1:** všechno jede v Unity, reskin #1 je na Unity už teď, rereleasy se omezí na nejsilnější tituly.
- **Kapacita grafiky** (díra cca 10 ČM): AI pipeline a outsourcing.
- **Pořadí škrtů:** Hexapolis 2, City V2 V2 a V3 v nových titulech, titul #5 jako unikátní hra (nahradí ho reskin nebo rerelease), global launch pozdějších titulů.

## 9. K rozhodnutí

| # | Otázka | Návrh | Kdy |
|---|---|---|---|
| S1 | Potvrdit pořadí kroků 2027 a pilíře A až D | ano | 7. 12. |
| S2 | NoxEngine: 3 kroky od ledna; jen reskin #1 v Unity, další reskiny, rereleasy a Hex v NoxEngine po krocích 1 a 2 | ano | 7. 12. |
| S3 | Release pro každou hlavní hru v Q1 a cíl +10 % výnosů MF a Sectoru | ano, vlastník David | 7. 12. |
| S4 | Kdo vlastní reskinovou linku a rereleasy | návrh na poradě | 10. 12. |
| S5 | Rozpočet na outsourcing grafiky a AI kredity | v rozpočtu Produkce | 10. 12. |
| S6 | Gate Hexapolis 2 a Hexu v NoxEngine: čísla a kill kritérium | návrh do konce ledna | 10. 12. |
