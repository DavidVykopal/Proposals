# Příprava na produktovou poradu · po 7. 12. 2026 10:00 · strategie a roadmapa 2027

> Malá porada, jen exekutiva, cca 75 min před ceremonií ve 13:00. Navazuje na poradu 3. 12. (`PORADA_2026-12-03_SHRNUTI.md`). Hlavní podklad: **zkrácená strategie** (`Strategie_Produkce/STRATEGIE_2027_ZKRACENE.md`, PDF `strategie-2027-zkracene.pdf`). Cíl: projít strategii a roadmapu teď, ať ve čtvrtek 10. 12. jen dolaďujeme a schvalujeme.

## 1. Program

| Blok | Výstup | Kdo | Čas |
|---|---|---|---|
| **A · Akutní věci produktu** | stav buildů, RC test verzí, A/B test Hexu, freeze | David | 10 min |
| **B · Produkční strategie 2027** | shoda na 4 pilířích a 5 titulech | David | 25 min |
| **C · Roadmapa 2027** | kvartály, termíny launchů pro timeline OKR | David, Kuba | 15 min |
| **D · NoxEngine na portfoliu** | 3 kroky nasazení, co dodá stávajícím hrám | David | 10 min |
| **E · GameJam** | cíl jamu, co se smí dělat, kdo drží provoz | David | 10 min |
| **F · Ceremonie 13:00** | kdo co říká, co ne | všichni | 5 min |

**Na konci porady musí být rozhodnuto:** S1 až S3 ze zkrácené strategie, termíny launchů pro OKR, jasná odpověď na otázky lidí k jamu.

## 2. Blok A · Akutní věci produktu

- **Buildy:** poslední releasy roku měly být do 4. 12. Co nestihlo, a jestli to jde po jamu, nebo až v lednu.
- **Red Command, test verzí:** retence lepší, ostatní KPI nesignifikantní, crash rate stoupl. Platí varianta A (sbírat data). Po druhém víkendu dat navrhnout: rozšířit na 50 %, nebo zůstat. Rozhodnutí nejpozději 14. 12.
- **Hexapolis:** A/B test vizuálního juice-upu a dalších reklamních umístění. Kdy první čtení.
- **Freeze 14 dní přes svátky:** výjimky jen pád hry, rozbitý nákup nebo event, schvaluje David, zástup DJ. Pohotovost Milan a Akimo.

## 3. Blok B · Produkční strategie 2027

Projít zkrácenou strategii (kap. 1 až 3). Klíčové body:

- **Zadání:** příspěvek 2,46 mil. USD, nová produkce cca 40 % (0,99 mil.), plán B 50 %. Konzervativně dají nové hry 0,23 mil., **mezera 0,76 mil.**
- **Pořadí kroků (verze 8):** přelom roku témata MF a Hexu z CPI, Hex nejdřív ověřit a pak přetvořit v NoxEngine. Q1 jeden release pro každou hlavní hru, Sector na úroveň RC, SGB live ops a social v MF a Sectoru s cílem výnosy +10 %, reskin #1 v Unity s AI nástroji. Od Q2 rereleasy starších titulů a nové releasy (jam, idle strategie) z NoxEngine, další reskiny v NoxEngine.
- **Pilíře:** A stávající hry, B reskiny MF-branch, C Hexapolis, D rereleasy a nové releasy. Sdílený základ SGB, City V2, NoxEngine, CPI.
- **Princip kvality:** umět vydat hodně, vydávat jen kvalitu, říkat ne. Počet vydání řídí cíl roku.

| # | K rozhodnutí | Návrh |
|---|---|---|
| S1 | Pořadí kroků 2027, pilíře A až D, aspoň 5 soft launchů plus rereleasy | ano |
| S3 | Release pro každou hlavní hru v Q1 a cíl +10 % výnosů MF a Sectoru | ano, vlastník David |
| B1 | Jak zavřít mezeru 0,76 mil. | launche dřív v H1, víc reskinů, pokud NoxEngine zkrátí výrobu, live ops; na výjezd přinést plán po zdrojích |
| B2 | Hexapolis 2 dlouhodobě (2028: tahové strategie) | směr ano, v plánu 2027 jen gate |

## 4. Blok C · Roadmapa 2027

Kvartály podle zkrácené strategie (kap. 4). Potřebujeme termíny pro timeline na stránce OKR a měsíční schody kumulativního profitu.

| Měsíc | Událost pro timeline | Dopad na profit |
|---|---|---|
| I | releasy RC, Sector, MF a Hex (PvP, City V2), SGB v MF a Sectoru, NoxEngine krok 1, CPI témat | malý, suchý měsíc |
| II | NoxEngine krok 2, Q1 prototypy rozhodnuté, +3 % MF a Sector | suchý měsíc |
| III | **reskin #1 soft launch**, greenlight titulu #1, gate Hexapolis 2 | UA spend, profit později |
| IV | první rereleasy z NoxEngine, Hex v NoxEngine po ověření, +10 % MF a Sector | |
| V | reskin #1 global, (reskin #2 soft launch, pokud stihne) | první příspěvek nové produkce |
| VI | **reskin #2 soft launch** | |
| IX | **titul #1 soft launch** | |
| X | **reskin #3 soft launch** | |
| XII | **titul #5 soft launch** | do roku skoro nepřispěje |

- **Otázka na Kubu:** UA kapacita na launche (nepřekrývat), CPI kola v I až III.

## 5. Blok D · NoxEngine na současném portfoliu

- **Stav (hovor s Čoudem 4. 12.):** setup jamu ověřený, Survivor remake 1 : 1, test automatizace store z jednoho promptu. Čoud dotahuje metu Sectoru jako šablonu.
- **3 kroky od ledna:** 1) stará hra 1 : 1 jako nový bundle do produkce, 2) modernizace staré hry s automatizací store a ASO, 3) nový titul až po kampaně.
- **Co dodá stávajícím hrám:** live-ops a sociální systémy přes SGB (stack NoxEngine je výchozí, legacy Firebase funguje), rychlé CPI podklady (Hex, reskiny), store assety.

| # | K rozhodnutí | Návrh |
|---|---|---|
| S2 | Nasazení ve 3 krocích od ledna; jen reskin #1 v Unity, další reskiny, rereleasy a Hex v NoxEngine po krocích 1 a 2 | ano |
| D1 | Která stará hra jde jako krok 1 | návrh Čoud a David do konce jamu |

## 6. Blok E · GameJam (st 9. až čt 17. 12., vyhodnocení pá 18. 12.)

Jirka dostával otázky, co je cílem jamu a co se smí. Odpověď pro lidi:

- **Cíl:** každý si vyzkouší celý vývojový cyklus s AI a vyrobí základ pro projekty 2027. Nejlepší hry můžou jít v lednu do CPI testů.
- **Smí se všechno, co pomůže:** stavět na ukázkách NoxEngine (Warcamp, Hexapolis, Sector Defense, merge hry, šablona), jakékoli AI nástroje, licencované assety. Výsledek musí běžet v NoxEngine.
- **Nesmí:** cizí IP (kopie existujících her, postav, značek), práce na live hrách mimo výjimky z freeze.
- **Témata:** volná, ale napojení na strategii 2027 je kritérium hlasování: tweaky Hexu, strategické idle hry, reskiny a twisty MF-branch.
- **Repa:** `games` je sdílené živé repo, `samples` jen pro čtení. Přístup do `samples` pro celou firmu (David).
- **Provoz:** support NoxEngine David a Čoud, nákupy nástrojů Akimo (ukázka 8. 12.), marketing se účastní naplno.

| # | K rozhodnutí | Návrh |
|---|---|---|
| E1 | Ceny jamu | rozhodnuto: 1. až 3. místo 10, 5 a 3 tis. Kč (tým dělí rovným dílem), tři kategorie (vizuál, hratelnost, potenciál 2027), cena Jirky lahev slivovice; potvrdit jen názvy kategorií |
| E2 | Kolik her z jamu dostane slot v CPI testech v lednu | top 1 až 3, při shodě exekutiva |

## 7. Blok F · Ceremonie 13:00

- **Říkáme:** review a retro roku, čísla roku (opravený deck podle kontroly hubu), SGB a NoxEngine (nové slidy), začátek roku 2027 a pizza zisku jen v procentech (3/5 stávající hry, 2/5 nová produkce), pravidla, témata a nástroje jamu (Claude účty, Higgsfield, Artlist).
- **Neříkáme:** cíl 22 mil., odměny, bonus 2026 a systém. To až na All Hands 18. 12.
- **Deck:** year review opravený 4. 12. (revenue 3,14M, H2 +163k), připomínky Kuby z MD zapracovat do 6. 12.

## 8. Po poradě

| Kdy | Co | Kdo |
|---|---|---|
| po 7. 12. 13:00 | ceremonie konce roku | David |
| út 8. 12. | den přednášek (nahrává se celý) | David, Čoud |
| st 9. 12. | start GameJamu | všichni |
| čt 10. 12. | výjezd: OKR, strategie, odměny vedení, rozpočty | exekutiva |
| 18. 12. | All Hands: finance, bonusy, vyhodnocení jamu | Jirka, DJ |
