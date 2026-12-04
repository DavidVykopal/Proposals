# Produkční strategie 2027 ve zkratce · revize 4. 12. 2026

> Zkrácená verze `STRATEGIE_PRODUKCE.md` (verze 7) pro produktovou poradu 7. 12. a výjezd 10. 12. Vychází z porady 3. 12., hovoru s Čoudem 4. 12., rovnice 2027 a dat hubu k 26. 11. Částky v USD, pokud není uvedeno jinak. Návrh Davida k diskusi.

## 1. Zadání v jedné větě

- **Firmě 1 mil. USD EBITDA po všech odměnách**, tedy příspěvek po UA **2,46 mil. USD, o 72 % víc než 2026** (1,43 mil.).
- **Stávající hry** (Red Command, Sector Defense, staré portfolio) dají cca **3/5**. **Nová produkce musí dát cca 40 % (0,99 mil.), plán B 50 %**, kdyby stávající hry dopadly jako Mecha Fortress.
- **Konzervativně dají nové hry 0,23 mil., mezera je 0,76 mil.** Reskin by musel vydělávat cca 39k měsíčně (MF v létě 24k, na vrcholu 49k).
- **Rozhoduje H1:** nová hra potřebuje cca 2 měsíce do zisku, launch v H2 do roku skoro nepřispěje. Leden a únor budou suché.

## 2. Strategie na jedné stránce

| Pilíř | Co | Proč |
|---|---|---|
| **A. Stávající hry** | live ops a sociální featury ze SGB do Red Command, Mecha Fortress a Sector Defense; Sector srazit UA na úroveň RC | nejlevnější a nejrychlejší růst, nese 3/5 rovnice |
| **B. MF-branch reskiny** | 3 reskiny se silnými tématy z CPI testů, reskinová linka | ověřený recept na rychle splatnou hru |
| **C. Hexapolis** | obnova původního Hexu (PvP, City V2, UGC), Hexapolis 2 jen po gate | ověřený trh, kde nemáme konkurenci kromě Polytopie |
| **D. Strategická větev** | hry mezi Hexem a MF (víc idle, větší rozhodnutí, PvP), aspoň 2 tituly | nový segment, PvP otevírá monetizaci, kterou nemáme |
| **Sdílený základ** | SharedGameBackend, City V2, MF meta, NoxEngine pipeline, CPI testy | každá další hra je levnější a rychlejší |

**Princip kvality:** chceme umět vydat hodně her (klidně desítky měsíčně), ale vydáváme jen to, co má naši kvalitu. Lidé na pozicích jsou nejvyšší kontroloři kvality. Čím víc možností, tím důležitější je říct, co neděláme.

## 3. Co se změnilo od listopadu

- **NoxEngine je reálný kandidát na pipeline:** jam v něm běží, Survivor remake je 1 : 1 a jede 60 fps i na starém telefonu, testuje se automatizace od promptu po store. Pořád platí: nic z plánu na něm nestojí, dokud neprojde ověření v produkci.
- **Featury Hexu se letos nenasadily,** jdou hráčům v Q1. S NoxEngine je obnova Hexu levná a málo riziková. Hexapolis má cca 5 tis. DAU.
- **B2B:** Indie skončila (demo zaplacené), Puppet bez kontaktu. Nový směr: oslovit publishery a nabídnout hotové hry, potřebujeme vlastní case study.
- **Rovnice dala strategii čísla:** 40 % z nové produkce a důraz na H1.

## 4. Roadmapa 2027 po kvartálech

| | Stávající hry | Reskiny (linka A) | Nové tituly (linka B) | Sdílené a podpora |
|---|---|---|---|---|
| **Q1** | live ops a social do RC, MF, Sectoru; **PvP a City V2 v Hexu k hráčům**; RC rozhodnutí testu | reskin #1 výroba (Unity), téma z CPI | Q1 prototypy (Warcamp + hry z jamu), každý max 2 sprinty | **NoxEngine krok 1 a 2**, CPI kola, outsourcing grafiky do 31. 1., oslovení publisherů, iOS know-how |
| **Q2** | UGC v Hexu, gate Hexapolis 2 (III) | **reskin #1 soft launch III**, global V; reskin #2 výroba (NoxEngine, když kroky 1 a 2 projdou) | greenlight titulu #1 (III), výroba IV až VIII | NoxEngine krok 3 (nový titul až na store), City V2 do reskinů, B2B dealy |
| **Q3** | live ops pokračují | **reskin #2 soft launch VI**, reskin #3 výroba | **titul #1 soft launch IX**, titul #5 pre-produkce | City V2 V3 (mapa, útoky) |
| **Q4** | | **reskin #3 soft launch X** | titul #1 global XI, **titul #5 soft launch XII** | |

- **Pět titulů v soft launchi:** 3 reskiny, strategický titul #1, titul #5 (strategický #2 nebo hra z jamu). Hexapolis 2 jen místo titulu #5 nebo nad plán.
- **Kde přidat peníze do rovnice:** launche co nejdřív v H1 (reskin #2 zkusit už v V), víc reskinů, pokud NoxEngine zkrátí výrobu, live ops ve stávajících hrách.

## 5. NoxEngine: nasazení ve 3 krocích

| Krok | Co | Kdy | Ověřuje |
|---|---|---|---|
| 1 | stará nebo zrušená hra (merger) 1 : 1 jako nový bundle do produkce | I | SDK (reklama, attribution, IAP), store, provoz na reálných zařízeních |
| 2 | modernizace staré hry včetně automatizace store listingu, ASO a loga | I až II | pipeline kolem hry, úspora času marketingu |
| 3 | nový titul z nápadu (Warcamp nebo hra z jamu) přes art a marketing až po kampaně | II až III | celý cyklus od nápadu po UA |

- **Když projdou všechny tři kroky,** limitem jsou už jen nápady a schopnost je prodat. Reskin #2 a #3 pak jedou v NoxEngine.
- **Zároveň:** workflow reskinu (assety, sprite sheety, store) automatizovat po krocích tak, aby fungovaly v Unity i NoxEngine.

## 6. Priority Q1 (návrh OKR za Produkci)

| # | Cíl | Měří se |
|---|---|---|
| 1 | Live ops a sociální featury v RC, MF a Sectoru | výchozí stav do konce roku, růst denního profitu stávajících her |
| 2 | PvP a City V2 v Hexu u hráčů | zapnuto pro hráče, data pro gate Hexapolis 2 |
| 3 | Reskin #1 připravený na soft launch III | výroba podle plánu, skutečné ČM proti předpokladu |
| 4 | NoxEngine kroky 1 a 2 v produkci | 2 hry na store z NoxEngine |
| 5 | Témata reskinů a nového Hexu z CPI | výsledek aspoň 2 kol |
| 6 | Q1 prototypy rozhodnuté | 100 % po 2 sprintech, kandidát na titul #1 |

## 7. Rizika a plán B

- **Stávající hry propadnou** (jako MF): nová produkce musí dát 50 %. Plán počítá s rezervou, live ops jsou první obrana.
- **Reskiny nevydělají 39k měsíčně:** víc pokusů levněji (NoxEngine), CPI před každou výrobou, rychlé zabití slabých titulů po soft launchi.
- **NoxEngine neprojde krokem 1:** všechno jede v Unity, reskin #1 je na Unity už teď.
- **Kapacita grafiky** (díra cca 10 ČM): AI pipeline a outsourcing.
- **Pořadí škrtů:** Hexapolis 2, City V2 V2 a V3 v nových titulech, titul #5 jako unikátní hra (nahradí ho reskin #4), global launch pozdějších titulů.

## 8. K rozhodnutí

| # | Otázka | Návrh | Kdy |
|---|---|---|---|
| S1 | Potvrdit 4 pilíře a 5 titulů v soft launchi | ano | 7. 12. |
| S2 | NoxEngine: nasazení ve 3 krocích od ledna, reskin #2 a #3 v něm po krocích 1 a 2 | ano | 7. 12. |
| S3 | Live ops stávajících her jako priorita Q1 | ano, vlastník David | 7. 12. |
| S4 | Kdo vlastní reskinovou linku a strategickou větev | návrh na poradě | 10. 12. |
| S5 | Rozpočet na outsourcing grafiky a AI kredity | v rozpočtu Produkce | 10. 12. |
| S6 | Gate Hexapolis 2: čísla a kill kritérium | návrh do konce ledna | 10. 12. |
