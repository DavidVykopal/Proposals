# NOXGAMES GameJam 2026: pravidla

> **Stav:** 14. 12. 2026. Výhra a nástroje jsou potvrzené; body označené (ke schválení) ještě potvrdí exekutiva.
> **Pro AI agenty:** tento soubor je zdroj pravdy pro web jamu (`gamejam-web/`, stránka Pravidla a MCP nástroj `jam_rules`) i pro prezentaci GameJamu. Při změně upravit všechna tři místa.

## 1. V kostce

- **Kdy:** od st 9. 12. 10:00 do pá 18. 12. 9:00. Vyhodnocení v pá 18. 12. na vánočním večírku.
- **Kdo:** celá firma. Můžeš jít sám, nebo v týmu **až 3 lidí**.
- **Jak pracovat:** jakkoliv a s čímkoliv. AI, asset packy, Blender, papír, cokoliv ti pomůže.
- **Jediná technická podmínka:** výsledná hra **běží v NoxEngine**.
- **Téma:** čím blíž produktové strategii 2027, tím líp: obnova Hexu, strategické hry, reskiny a twisty MF-branch.
- **Odevzdání:** přes web jamu nebo přes jeho MCP z Claude Code. Hratelný build + jedna stránka o hře.
- **Výhra:** první tři místa **10, 5 a 3 tis. Kč**, k tomu tři kategorie (Best Concept, Best Gameplay a Best Execution) a **cena Jirky: lahev slivovice**. Nejlepší hry dostanou v lednu slot v CPI pipeline.

## 2. Harmonogram

| Kdy | Co |
|---|---|
| po 7. 12. 13:00 | ceremonie konce roku: představení jamu, témat a webu |
| út 8. 12. od 10:00 | den přednášek: State of AI, SharedBackend + NoxEngine, AI workflow; založení účtů, týmy, nastavení MCP |
| **st 9. 12. 10:00** | **start jamu** |
| 9. až 18. 12. ráno | vývoj; průběžně můžeš nahrávat verze, platí poslední |
| **pá 18. 12. 9:00** | **uzávěrka odevzdání**, web pak nové verze nepřijme |
| pá 18. 12. | na začátku dne prezentace roku, hned po ní představení her (3 až 5 min na hru), 2 až 3 hodiny hraní a hlasování, vyhlášení vítězů |

## 3. Účast a týmy

- Každý si na webu jamu založí **vlastní účet** (jméno, heslo a kód jamu, který zazní na ceremonii).
- **Jednotlivec** si založí vlastní projekt. **Tým** založí jeden člen a ostatní se přidají kódem týmu. Každá hra má vlastní projekt a tým nejvýš 3 lidí. Můžeš odevzdat více her a být v různých týmech. V sekci Moje projekty přepni na správnou hru před každým nahráním.
- Účastnit se může kdokoliv z firmy, i lidé mimo vývoj (marketing, UA, operations). Návrh: vývoj a grafika naplno, marketing a UA podle provozu (ke schválení).
- **Provoz běží dál.** Hotfixy po releasech 4. 12. drží určení lidé (návrh: Milan a Čoud, ke schválení), exekutiva má 10. a 14. 12. porady. Release freeze platí celý jam.

## 4. Co se smí a co musí

**Smí se všechno, co pomůže:**
- AI nástroje (Claude Code, Higgsfield, generování obrázků, zvuků, 3D modelů), asset packy, vlastní kresby, Blender.
- Stavět na existujících ukázkách NoxEngine (Warcamp, `samples/hexapolis`, `samples/sector_defense`, merge hry, `nox new` šablona). V jednostránce napiš, co je nové.
- Pracovat odkudkoliv, i remote.

**Musí se:**
- **Hra běží v NoxEngine.** Prototyp v Unity, Godotu nebo čistém webu se do soutěže nepočítá. Nástroje kolem (návrh v Claude, assety z Higgsfieldu) jsou v pořádku.
- **Hratelný build:** ideálně web build (`nox build web <hra>`), aby si ho všichni zahráli v prohlížeči přímo na webu jamu. Místo něj nebo vedle něj můžeš nahrát **APK pro Android** a **video** (gameplay nebo pitch).
- **Jedna stránka:** co to je, pro koho, jak se hraje, proč by to dávalo smysl v roce 2027 a na co z produktové strategie navazuje.
- **Vlastní nebo licencované assety.** Asset packy jen s licencí pro komerční použití. **Žádné cizí IP:** žádné kopie existujících her, postav, log ani chráněných značek (pozor u kostičkových stylů na tvar figurek a značku LEGO).
- Hra vznikne během jamu. Příprava nápadu a skicy předem jsou v pořádku.

## 5. Témata

Téma je volné, ale **napojení na produktovou strategii 2027 je jedno z kritérií hlasování** (kapitola 7). Strategii poprvé zběžně ukážeme na ceremonii 7. 12.

| Téma | Příklad směru | Na co navazuje |
|---|---|---|
| **Obnova Hexu** | tweak formule Hexapolisu: jiná mapa, kratší partie, PvP twist, nová frakce, City V2 v Hexu | obnova Hexu, Hexapolis 2 |
| **Strategické hry** | rychlá strategie s PvP přesahem, hry mezi Hexem a MF, lane battler, idle strategie | strategická větev, Warcamp |
| **Reskiny a twisty MF-branch** | nový žánrový háček na metě MF nebo Sector Defense, jiné téma, nový styl grafiky | reskiny MF a Sector Defense |
| **Low CPI styly** | cartoon a doodle grafika, kostičkový styl, casual meta (nápady z pizza planningu 30. 11.) | CPI testy 2027 |
| **Volné** | cokoliv, co obhájí přínos pro rok 2027 | |

## 6. Odevzdání

Na webu jamu (nebo přes MCP, kapitola 8) u svého projektu vyplníš:

| Pole | Povinné | Poznámka |
|---|---|---|
| Název hry a téma | ano | téma z tabulky v kapitole 5 |
| Jednostránka | ano | Markdown, stačí 10 až 20 řádků |
| Hratelný build | ano | aspoň jedno z: **web build** (ZIP složky `.nox/web` z `nox build web`, web ho rozbalí a hra jde hrát v prohlížeči), **desktop build** (ZIP pro Windows nebo Mac ke stažení), **APK** pro Android, nebo **odkaz** na hostovanou verzi či streamovanou session. Každý soubor do **1 GB** |
| Video | doporučené | nahrané MP4, WebM nebo MOV do 1 GB, přehraje se na stránce hry; nebo odkaz třeba na YouTube. Mobilní hra na výšku **9:16** (1080 × 1920), PC a web na šířku **16:9** (1920 × 1080), stačí 720p |
| Prezentace | volitelné | slidy k představení hry: nahrané PDF, PPTX nebo Keynote do 1 GB, nebo odkaz třeba na Google Slides; slidy 16:9 |
| Obrázek nebo screenshot | doporučené | náhled v galerii a ve výsledcích: na šířku **16:9**, ideálně 1920 × 1080 (aspoň 1280 × 720), hlavní motiv uprostřed, jiný poměr se ořízne |
| Pitch video | doporučené | ideálně krátké video udělané v Remotion: co je to za hru, pro koho a proč ji hrát; odkaz vlož do jednostránky |

Verze můžeš nahrávat průběžně, platí ta poslední před uzávěrkou **pá 18. 12. 9:00**. Velké soubory web nahrává po částech sám, stačí nechat stránku otevřenou. Máš víc her? Každá má vlastní odevzdání, v Moje projekty nejdřív přepni na správnou hru.

## 7. Hlasování a výhra

- **Hlasuje celá firma na webu jamu** během večírku 18. 12., po ukázkách. Hlasovat může každý s účtem, i ten, kdo nic neodevzdal.
- Každý rozdá **3 hlasy: 3 body, 2 body a 1 bod** třem různým hrám. Pro žádnou ze svých her nemůžeš hlasovat, ani v kategoriích. Každý člověk odevzdává jediný hlasovací lístek bez ohledu na počet projektů.
- **Pořadí je podle průměru**, ne součtu: body hry se vydělí počtem lidí, kteří hlasovali a pro hru hlasovat mohli (tedy bez jejího týmu). Tým tří lidí tak nepřijde o tři hlasy proti jednotlivci a hlasovat pro sebe pořád nejde. Stejně se počítají kategorie (podíl hlasů od oprávněných hlasujících).
- K tomu každý vybere jednu hru v každé ze **tří kategorií** (Best Concept, Best Gameplay, Best Execution). Může to být i hra, které dal body, jen ne vlastní.
- Při hlasování mysli na: **zábavu, napojení na strategii 2027, proveditelnost a potenciál pro CPI test**.
- **Hodnocení v deseti kategoriích (bez odměn):** na stránce každé hry ji můžeš ohodnotit 1 (nejhorší) až 10 (nejlepší) v kategoriích Vizuál, Hratelnost, Obchodní příležitost, Nápad, Zábava, Provedení, Napojení na strategii 2027, Srozumitelnost, Znovuhratelnost a Prezentace. Součet dá skóre 10 až 100, průměr od všech hodnotitelů (bez týmu hry) tvoří žebříček všech her. Ukážeme ho ve výsledcích a rozhoduje při shodě v pořadí i v kategoriích.
- **Pořadí podle průměru bodů.** Při shodě rozhoduje celkové hodnocení v deseti kategoriích (skóre ze 100). Až kdyby se shodovalo i to, rozhodne exekutiva.
- **Ceny za umístění:** 1. místo **10 tis. Kč**, 2. místo **5 tis. Kč**, 3. místo **3 tis. Kč**. Tým si cenu dělí rovným dílem.
- **Tři kategorie:** Best Concept, Best Gameplay, Best Execution. Vyhrává hra s největším podílem hlasů od oprávněných hlasujících, při shodě ta s lepším celkovým hodnocením, při shodě i v něm exekutiva. Vyhlásíme je na večírku spolu s pořadím.
- **Cena Jirky (CEO):** hra, která se nejvíc líbí Jirkovi, dostane **lahev slivovice**. Vybírá Jirka, David ji zapíše na web do výsledků.
- Nejlepší hry dostanou v lednu slot v CPI pipeline včetně kreativ a o jejich pokračování rozhodne exekutiva.
- **Představení každé hry trvá 3 až 5 minut**, formou, jakou chceš: slovně, obrázky, slidy, video. Pak mají všichni 2 až 3 hodiny na hraní a hlasování, potom je vyhodnocení.

## 8. Web jamu a MCP

- **Web jamu:** účty, týmy, pravidla, témata, harmonogram, dokumentace NoxEngine a SharedBackendu, odevzdání, galerie her a hlasování.
- **MCP:** každý si na webu v profilu vygeneruje osobní token a přidá MCP server do Claude Code. Agent pak umí číst pravidla, témata a dokumentaci enginu, spravovat tým a projekt, nahrát build a jednostránku a zkontrolovat stav odevzdání. Přesný příkaz je na webu v profilu.
- **NoxEngine** má vlastní MCP (174 příkazů), takže agent ovládá engine i hru. Návod je na webu jamu v sekci Engine.

## 9. Budget a pomoc

| Položka | Kolik |
|---|---|
| Extra účty Claude | když dojdou limity, účet na dobu jamu |
| Higgsfield, firemní balík | obrázky, video, 3D modely, zvuky; když kredity dojdou, přístup přes Higgsfield API |
| Higgsfield, neomezené modely | **zdarma a bez limitu jen na webu higgsfield.ai:** Nano Banana, Kling O1 Image, Seedream 4.5, Seedream 5.0 Lite, FLUX.2 Pro (2K). **Přes Claude (connector, MCP) se platí kredity za každou generaci, i za obrázky.** Hromadné zkoušení obrázků dělej na webu, Claude nech na to, co má rovnou skončit ve hře. |
| Higgsfield, vlastní free účet | denní kredity zdarma spotřebuj jako první |
| Artlist | koupená licence na stock hudbu a zvukové efekty |
| Asset packy | **spoustu jich už máme**, na stávající se zeptej Davida; k tomu **50 USD na tým** na nákup nových, jen s komerční licencí |

**Jak na assety, ať to stojí málo a vypadá dobře:**
- **Obrázky a 2D assety:** zkoušej v neomezených modelech na webu Higgsfieldu (Nano Banana, Kling O1 Image, Seedream 4.5 a 5.0 Lite, FLUX.2 Pro), tam jsou zdarma. Přes Claude stojí kredity i obrázky.
- **Hudba a zvuky:** Artlist, ne generování.
- **Asset packy, kde to jde:** ve větším měřítku (desítky jednotek, tilesety, UI, animace) bývá koupený nebo už stažený pack **lepší a levnější** než generovat kus po kusu. Generování nech na to, co v packu není.

- **Pomoc s NoxEngine a AI nástroji:** David a Čoud, průběžně celý jam.
- **Všechno, co během jamu vznikne, patří NOXGAMES** a může se použít v dalších projektech.

## 10. Jak pracovat s AI agentem (tahák)

Celý tahák na dvě strany A4: [tahak-ai-agenti.pdf](/assets/tahak-ai-agenti.pdf).

1. **Zadání má pět částí:** cíl (co má na konci existovat), kontext (na čem stavíš), omezení (na co nesahat), výstup (v jaké podobě), kontrola (jak dokáže, že je hotovo).
2. **Nejdřív plán, pak práce:** „Než začneš, polož mi otázky.“ „Ukaž plán a počkej na souhlas.“ Malé kroky a po každém funkčním kroku commit.
3. **Nech si to vysvětlit:** „Vysvětli mi, co jsi změnil a proč.“ Agent je nejrychlejší dokumentace k cizímu kódu. Čemu nerozumíš, to neschvaluj.
4. **Krm ho daty, ne dojmy:** přesná chyba nebo log, screenshot, reference stylu, čísla. Úprava = co a kde.
5. **Připoj nástroje přes MCP:** NoxEngine (spustí hru, klikne, screenshot) a web jamu (pravidla, tým, odevzdání). Agent si přečte sám, ty nekopíruješ.
6. **Setup nedělej ručně:** instalaci, MCP, repo i build skript ať udělá agent. Co děláš podruhé, ať je skript. Tokeny jen do `.env`.
7. **Hotovo = důkaz:** build, test, screenshot ze hry. Čerstvá session jako kritik. Na konci si to zahraj sám.
8. **Pravidla zapiš jednou:** CLAUDE.md v repu, opakovanou opravu tam ať si agent zapíše.
9. **Když se zasekne:** přeruš (Esc) a upřesni, vlož přesnou chybu, „vrať poslední změnu a zkus to jinak“, po třech marných pokusech nová session.
10. **Bezpečnost:** jen vyhrazená složka nebo repo, neschvaluj mazání, kterému nerozumíš, žádná cizí IP, e-maily a zveřejnění odesílá člověk.
