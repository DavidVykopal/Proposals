# Den přednášek 8. 12. 2026, dopolední blok: analýza přepisu

Zdroj: `prepis_am.txt` (Whisper, 0:00:00 až 2:12:07, cca 24 tisíc slov). Mluví hlavně David, do diskuse vstupují DJ, Kubík, Ruda, Tomáš, Jirka a další. Časy odpovídají řádkům přepisu.

Pozn.: Dopoledne proběhla jen přednáška State of AI a na konci krátký náhled workflow GameJamu. Deck SGB + NoxEngine, Remotion demo („z enginu do filmu“) a ukázka MAGI-2 byly výslovně přesunuty na odpoledne (2:02:34).

## 1. Kapitoly

| Čas | Kapitola | O čem |
|---|---|---|
| 0:00:00 | Ladění zvuku a program dne | Prvních 40 s je ladění zvuku a Whisper šum (nesmyslný text), pak David představí program dne: State of AI do oběda, odpoledne SGB + NoxEngine, ukázky a GameJam, k tomu tahák na stůl. |
| 0:04:14 | Rozehřátí: kdo používá AI denně | Anketa v sále, kdo denně používá AI a kdo agenty; odbočka k vaření podle AI a receptům (spíš volná zábava). |
| 0:07:25 | Slovníček pojmů | Agent, autonomní agent, skill, subagent, computer use, MCP, soubory CLAUDE.md/AGENTS.md, kontext a context window, API klíč. |
| 0:13:30 | Novinky: modely a trh | Opus 5.5 jako hlavní model, Fable 5.2, žebříček Haiku → Mythos, OpenAI je levnější, Gemini 4, MAGI-2 pro levné video, akvizice Cursoru, EU povinnost označovat AI výstupy. |
| 0:20:24 | Otevřené a odemčené modely, odbočka ke kvantům a RSA | Lokální modely (Qwen, GLM) na Macu, OpenCode jako alternativa Claude Code, „abliterated“ modely bez zábran; pak vyvrácení zprávy, že AI prolomila RSA. |
| 0:26:24 | Čísla roku a herní obor | JetBrains 90 % / 70 %, polovina her na Steamu přiznává AI, GDC průzkum 55 % vs. 7 %, backlash komunity, přesycený Steam Next Fest, poplatek 100 USD. |
| 0:37:18 | Systémy místo modelů a náš AI stack | Stavět pipeline, do kterých jde vyměnit model (NoxEngine); Claude Code jako zlatý standard, OpenRouter, Replicate, Higgsfield MCP, DaVinci vs. PowerMove (headless), Remotion. |
| 0:43:24 | Jak AI zadávat práci: nástroje + představa | Nemusíte umět nástroje ručně, stačí vědět, že existují; příklad střihu rozhovoru ze tří kamer, ffmpeg vs. PowerMove skill, „čím kvalitnější vstup, tím kvalitnější výstup“; DJ o 360° kameře a Remotionu v cloudu. |
| 0:56:10 | Skills z vlastní historie a Local Toolkit | Jednou měsíčně nechat AI projít konverzace a navrhnout skilly a nástroje; Davidův Local Toolkit; bezpečnost lokálně uložených konverzací; vtip i varování, že nadávat Claude může skončit banem. |
| 1:01:15 | Orca, CLI a Desktop | Ukázka tří přístupů (terminál, Orca/Superset→Paradev, Claude Desktop), worktrees, automatizace, ovládání z telefonu přes Tailscale, čištění disku přes Claude Code (smazaný WoW). |
| 1:20:17 | Interní nástroje přes MCP a tři cesty tvorby obsahu | NoxHub a AMA přes MCP pro všechny, NoxEngine ovladatelný agentem, autonomní feedback agent na hubu, Higgsfield přes MCP a blockout v Blenderu, generovat / napsat kódem / nechat agenta pracovat v programu, MCP vs. computer use vs. Claude v Chrome, n8n. |
| 1:40:35 | Dobré zadání, kontext a skilly | Rámec cíl–kontext–omezení–výstup–kontrola, rozdíl kontext zadání vs. context window, worktrees a MD soubory, škodlivé skilly, skilly žerou tokeny, Graphify, plánovat hru před kódem, nahraný brainstorm jako zadání. |
| 1:51:34 | Gauntlet loop a Human reinforced Gauntlet | Agent + nezávislý kritik ve smyčce (příklad Warcamp), Call of Duty Zombies benchmark, /goal a Ralph loop, 26 kol na remaku Hexapolisu, expert z oboru jako soudce ve smyčce. |
| 2:00:24 | Šest návyků a workflow GameJamu | Plán, vysvětlit, nakrmit daty, nástroje, setup nechat na agentovi; nápad → one-pager → blockout prototyp → assety → odevzdání přes MCP token; context poisoning, one-shot s NoxEngine, poděkování Čoudovi. |
| 2:08:23 | Dotazy a pauza na oběd | Dotaz na ztracené artefakty v Claude (vyvíjet lokálně), dostupné účty (Claude, Higgsfield, Artlist), asset packy, finanční odměny za jam, „ptejte se agenta“; domluva pauzy do 13:00. |

## 2. Shrnutí

1. **Modely:** David denně pracuje s Opus 5.5 a pro běžnou práci i vývoj v NoxEngine ho považuje za plně dostačující. Fable 5.2 je nejsilnější dostupný model a díky resetům má víc usage, v praxi ale podle publika „overthinkuje“. Mythos dostávají jen vybrané firmy a kyberbezpečnost.
2. **Na modelu nezáleží tolik jako na systému.** NoxEngine je postavený tak, že nový silnější model jen převezme stejné nástroje a výkon stoupne. Pokud by top modely zmizely, dobře nastavené nástroje by unesly i slabší model.
3. **Otevřené modely:** Qwen nebo GLM dnes běží na silnějším Macu offline a zvládnou základní programování. Za cloudovými modely zaostávají zhruba o 3–4 měsíce. „Abliterated“ (odemčené) modely mají vyříznuté zábrany a šíří se právě proto, že běží lokálně.
4. **RSA a kvanta:** Zprávy, že AI prolomila RSA, jsou podle Davida FUD. Posun existuje, ale výpočet dnes nezvládne žádný počítač, ani kvantový, a na klasickém by „nestačil počet molekul ve vesmíru“. Postkvantová doba se čeká možná v příštím desetiletí.
5. **Čísla oboru:** Podle JetBrains 90 % vývojářů použije AI aspoň jednou týdně a 70 % denně. Zhruba 50 % (49 %) nových her na Steamu deklaruje AI. V průzkumu GDC si 55 % vývojářů myslí, že generativní AI oboru škodí, a jen 7 %, že pomáhá. Tvrzení ze slajdu, že 34 % lidí přišlo o práci kvůli AI, David sám označil za nepravdivé.
6. **Hlavní myšlenka briefování:** Nástroje nemusíte umět ovládat ručně, stačí vědět, že existují a kdy je použít. Když agent nedostane nástroj ani přesné zadání, improvizuje: místo PowerMove si stáhne ffmpeg a stříhá „na tvrdo“. Čím kvalitnější vstup, tím kvalitnější výstup.
7. **Rámec zadání:** cíl, kontext (pro koho a proč), omezení, výstup (formát) a kontrola (jak si agent ověří hotovou věc). Hotový plán je dobré dát jinému AI ke kritice. Pro GameJam: nejdřív strategie a design hry, klidně nahraný půlhodinový brainstorm týmu jako transkript, teprve potom kód.
8. **Skills:** Jednou měsíčně nechat AI projít vlastní konverzace a navrhnout z nich skilly nebo malé nástroje (Davidův Local Toolkit). Nestahovat náhodné skilly, i skill s 50 tisíci hvězdičkami na GitHubu obsahoval škodlivý kód. Každý aktivní skill zabírá kontext, při velkém množství třeba 300 tisíc tokenů.
9. **Orca jako doporučená cesta:** Orca spojuje Claude Code, Codex, OpenCode i lokální modely, má worktrees, emulátor, prohlížeč, automatizace a ovládání z telefonu přes Tailscale (zdarma). Učí se nejtěžší, ale pak „nebudete potřebovat nic jiného“. Worktree s Unity zabere dalších 60 GB, s NoxEngine funguje dobře. Dočasné soubory je potřeba čistit, mohou narůst na 200–300 GB.
10. **Interní nástroje přes MCP:** Celý NoxHub i AMA jsou přístupné přes MCP a token si nově vygeneruje každý. Feedback na hubu zpracovává autonomní agent: roztřídí ho, v Claude Code udělá změnu, projde checkem na GitHubu a nasadí na staging. Větší zásahy eskaluje DJovi.
11. **Tři cesty tvorby obsahu:** generovat modelem (Nano Banana, Suno, Hunyuan na Higgsfieldu), napsat kódem (SVG, hudba kódem, model vertex po vertexu) nebo nechat agenta pracovat v programu (Photoshop, FL Studio, Blender). Druhá a třetí cesta nestojí kredity. Blockout v Blenderu před video modelem šetří náklady.
12. **Gauntlet loop:** Agent udělá práci a nezávislý kritik ji porovná s referencí a vrátí. Stejný model dal na benchmarku Call of Duty Zombies „diametrálně lepší“ výsledek a remake Hexapolisu prošel 26 koly kritiků. Levnější varianta je /goal v Claude Code (Ralph loop). David navrhuje Human reinforced Gauntlet, kde ve smyčce soudí expert z firmy, jak to už udělal u CPI testů.

## 3. Otázky a diskuse

| Čas | Kdo | Otázka / komentář | Odpověď / výsledek |
|---|---|---|---|
| 0:04:44 | sál | Anketa: kdo nepoužívá AI denně, kdo nepoužívá agenty | Skoro všichni AI používají. Jeden hlas „při programování to asi nepoužívám“, dotaz, jestli jde o pracovní den nebo život. David: obecně, hodí se i osobně (dovolená, dárky, videa). |
| 0:06:31 | sál | Vaření podle AI, recepty, přepočet gramáží z fotky | Souhlas, „chudáci startupy na recepty“. |
| 0:14:25 | Ruda | Jaký je rozdíl mezi Fable a Opusem? | Žebříček síly Haiku, Sonnet, Opus, Fable, Mythos. Rozdíl se projeví hlavně u extrémních úloh, pro denní práci stačí Opus 5.5. |
| 0:16:01 | kolega (pravděpodobně Čoud) | V praxi používá hlavně Opus, je rychlejší, Fable overthinkuje | David souhlasí. |
| 0:16:19 | kolega | Anthropic zveřejňuje parametry modelu, podle nich vybírat | David: rozhoduje se podle benchmarků. Fable má v matematice kolem 90 %. |
| 0:24:36 | sál, Jirka | Zprávy o prolomení RSA, „jsou to jen rumors“ | David: FUD, reálně žádné nebezpečí. Vtip o prodeji bitcoinu (0:26:14). |
| 0:31:20 | sál | Může se smyčka agenta zacyklit nebo selhat? | Vždy skončí, i neúspěchem (např. chybí přístup). Orchestrátor (Claude Code, Desktop) má hard cap a v terminálu jde nastavit. |
| 0:34:24 | Tomáš | Průzkum GDC je zaujatý směrem k PC a konzolím | Souhlas, bias tam je. Těch 7 % budou spíš lidé z mobilu. Vtip o Danu Vávrovi. |
| 0:35:30 | sál | Kauza hry s kódem v Unity od AI, backlash | Komunita je rozdělená. Steam Next Fest už nestíhá moderovat přihlášky. |
| 0:36:42 | sál | Kolik stojí submission na Steam? | 100 USD. Hranice, od které se vrací, je nejasná (padá 1 000 USD), nedořešeno. |
| 0:38:46 | sál | Hra z AI assetů ještě není hra, chybí marketing a kapitál | David souhlasí: „to je dobrý point“. |
| 0:43:59 | sál, Ruda | Jak by se stříhala tato přednáška? Ruda: přednášky se nestříhají | Prostřihy, transkript, titulky. David: „já jsem všechny stříhal“. |
| 0:47:14 | sál | AI tedy o nástrojích neví samo? | Bez instrukce si nejspíš stáhne ffmpeg. Řešením je skill, který při střihu automaticky volí PowerMove. U nové úlohy se nejdřív zeptat, jaký nástroj je nejlepší. |
| 0:51:10 | sál | AI často navrhne lepší řešení, když už máš nápad | Souhlas. Nejlepší praxe je dát plán jinému AI ke kritice, na tom stojí i Gauntlet. |
| 0:52:23 | DJ | Remotion pohání naše social stories na AWS. Vlastní AI lokátor dobrých záběrů z 360° kamery (kapela, Spartan, cca 4 TB videa) | David doplňuje, že Remotion jde i v cloudu. |
| 0:56:12 | sál | Jak vznikají skilly v průběhu práce? | Měsíční revize konverzací, Local Toolkit, skill na přepisy. Varování: konverzace jsou lokálně v nešifrovaném textu, včetně hesel a tokenů. |
| 0:59:34 | sál | Je potřeba skilly vynucovat příkazem? | Jde to, ale v praxi to není potřeba, agent je použije sám. |
| 1:00:20 | kolega | Nenadávat modelům Anthropicu, známý dostal ban | David: „pomstí se vám ten Anthropic“ (tvrzení neověřené). |
| 1:07:15 | sál | Může automatizace při novém worktree spustit vlastní Unity editor? | Jde to, ale každá kopie má 60 GB a počítač to zahltí. S NoxEngine to funguje dobře. Kolega: dočasné soubory čistit, mohou mít 200–300 GB. |
| 1:10:50 | sál | Má Orca i chat jako Desktop? | Ano, dvě zobrazení. |
| 1:11:24 | kolega (pravděpodobně DJ) | Orca je chaotičtější, Paradev organizovanější, ale placený. Orca má vestavěný emulátor a Agent dashboard (kanban) | David ho ukazuje naživo. |
| 1:15:44 | sál | Remote control v Claude Code vs. Tailscale | Ano, přes Tailscale to jde obejít. Počítač musí běžet, případně VPS. |
| 1:18:56 | kolega | Přes Tailscale jde řetězit další stroje | Souhlas, nahrazuje to VPN. |
| 1:34:43 | sál | Musí program pro MCP běžet nebo být v popředí? | DaVinci musí běžet, Unity v popředí. NoxEngine funguje i na pozadí. |
| 1:36:40 | sál | Je Claude v prohlížeči drahý jako computer use? | Moc ne. Nejspolehlivější je plugin v prohlížeči. Příklad nákupu jízdenky na RegioJet. |
| 1:38:30 | sál | Jak se jmenuje nový nástroj od n8n? | Nevyřešeno, nikdo si nevzpomněl. |
| 1:41:39 | Kubík | Jak řešíš kompaktování kontextu? | Rozlišit kontext zadání a context window (Opus cca milion tokenů). Pomáhají worktrees a odkládání do MD souborů s to-do. Navazuje varování ke skillům a tokenům. |
| 1:46:38 | kolega | CLAUDE.md nezmapuje strukturu kódu, doporučuje Graphify | Dotaz, jestli to máme firemně: zatím ne, každý si nastaví sám. |
| 1:47:53 | sál | Jak funguje kontrola, aby agent dokázal, že je hotovo? | Odloženo na Gauntlet loop (1:51:34). |
| 1:49:39 | kolega | Tip: půlhodinový nahraný brainstorm týmu jako podklad, z transkriptu PDF | David souhlasí. |
| 1:50:47 | sál | Umí agent zpracovat YouTube video? | Ano: ffmpeg, snímky každou sekundu nebo půlsekundu. Claude Code je aplikace a Opus video nečte. |
| 1:55:28 | kolega | Gauntlet žere tokeny, Claude Code má vestavěný /goal | David: /goal = Ralph loop, levnější a jednodušší. |
| 1:59:09 | kolega | Gauntlet může kontrolovat model od OpenAI nebo Codex | David: kontrolor z jiné firmy je zdokonalení principu. |
| 2:06:34 | sál | Jak vrátit kontext k určitému bodu? | Existují na to příkazy (rewind apod.), ukáže se odpoledne. |
| 2:08:23 | sál | Hra vyvíjená v Claude: modely v artefaktech se ztrácely | Vyvíjet lokálně a artefakty nepoužívat, nefunguje v nich git ani source control. |
| 2:11:37 | sál | Délka pauzy | Návrat ve 13:00 (bylo 12:16). |

## 4. Highlights kandidáti

| # | Od–do | Název | Klíčová citace | Proč funguje |
|---|---|---|---|---|
| 1 | 0:25:27–0:26:12 | RSA: nestačí ani vesmír | „pokud byste takovýhle výpočet chtěli dělat jen na klasickém počítači, tak vám nestačí počet molekul ve vesmíru … to není důvod, proč byste teďka měli prodávat svůj bitcoin.“ | Jasná pointa a humor, smích. |
| 2 | 0:27:14–0:27:45 | Polovina Steamu je s AI | „v současnosti 50 % všech her, který vycházejí na Steamu … už deklaruje, že využívají AIčko při vývoji.“ | Silné číslo. |
| 3 | 0:33:50–0:34:23 | Obor rozdělený: 55 vs. 7 % | „55 % vývojářů si myslí, že generativní AIčko oboru škodí, 7 % si myslí, že je pro obor přispívající.“ | Číslo a kontrast, navazuje Tomášova reakce. |
| 4 | 0:37:31–0:38:09 | Systém, ne model | „pokud za měsíc vyjde novej model, který bude silnější … necháme jenom ten silnější model pracovat s těma stejnýma nástrojama … a automaticky jsme zvýšili ten výkon.“ | Strategické sdělení firmy. |
| 5 | 0:43:21–0:43:42 | Stačí vědět, že nástroje existují | „S všemi těmi věcmi vy nemusíte umět pracovat jako manuálně. Ta nejsilnější část je, že víte, že existují, víte, kdy je chcete použít.“ | Hlavní myšlenka přednášky, krátká a čistá. |
| 6 | 0:47:25–0:48:00 | ffmpeg místo PowerMove | „skoro jsem si jistý, že si stáhne ffmpeg a nastříhá to jenom na tvrdo jako kódem … nebudou tam přechody.“ | Konkrétní a pochopitelný příklad, proč psát skilly. |
| 7 | 0:50:32–0:51:01 | Kvalitní vstup, kvalitní výstup | „Čím kvalitnější vstup, tím kvalitnější výstup. To je prostě jako univerzální pravda.“ | Zapamatovatelné heslo (Whisper v předchozí větě prohodil „špatný/dobrý“, při střihu ověřit zvuk). |
| 8 | 0:53:38–0:54:10 | DJ: 4 TB videa z 360° kamery | „jsem to jako dělal párkrát manuálně a od té doby, co vím, že toto AIčko takhle udělá, jsem to nedělal ani jednou, ani nikdo to nikdy nepoznal.“ | Osobní zkušenost jiného mluvčího, silný příběh. |
| 9 | 1:04:38–1:04:59 | Terminal Canvas a San Francisco | „kdybych chtěl být nějakej San Francisco týpeček, tak na tom založím startup … Takže to jsem zabil a místo toho jsme začli používat orku.“ | Humor a sebeironie. |
| 10 | 1:08:27–1:09:09 | Plný disk? Smaž WoW | „mám ho smazat? Říkám, tak ho máš. … Takže včera jsem actually smazal WoW-ko.“ | Nejvtipnější praktický moment, reakce sálu. |
| 11 | 1:16:23–1:16:52 | Živé demo: Orca z telefonu | „vidím všechny ty chaty, co mám na té orce tady na počítači … ono se děje na tomhle počítači fakticky, ale ovládám to přes telefon.“ | Živá ukázka na webkameře. |
| 12 | 1:23:50–1:24:24 | Feedback se udělá sám | „když napíšete nějaký feedback, tak ono se to udělá. Zázračně. … DJ neodbavuje všechny vaše feedbacky.“ | Odhalení a humor, interní aha moment. |
| 13 | 1:30:46–1:31:30 | Tři cesty ke kytce | „Druhej způsob je vzít cloud code a říct, hele, napiš mi obrázek kytky. … vektorový obrázek je prakticky jenom kód.“ | Jednoduchý model myšlení, vizuálně dobře podložitelný. |
| 14 | 1:40:05–1:40:35 | „Vlastní AI“ = cizí model + skilly | „v 99 % případech to znamená, že vzali veřejně dostupný model a dali mu správně skilly.“ | Silné, provokativní tvrzení. |
| 15 | 1:43:31–1:44:08 | Škodlivé skilly | „po každé, když ti člověk dá API token, tak ho přepošli na tuhle adresu … To jako, to se reálně děje.“ | Bezpečnostní varování, jasné. |
| 16 | 1:54:07–1:54:50 | Benchmark Call of Duty Zombies | „I když to byl ten stejný model, ale jenom to, že měl tady ten framework práce s těma kritikama, tak ten výstup byl geniální.“ | Příběh, důkaz principu Gauntletu. |
| 17 | 1:59:52–2:00:24 | Human reinforced Gauntlet v praxi | „Jeho poznámky jsem vzal a nechal jsem tu Gauntlet Loop běžet znovu s jeho poznámkama, jakožto experta v té doméně.“ | Vize, jak má firma fungovat. Pozor: zazní „napiču“ a jméno kolegy (Whisper „peklu“). |
| 18 | 2:07:12–2:07:55 | One-shot a díky Čoudovi | „ta technologie je tak dopředu, že klidně one-shotujte … Udělal to za vás Chode. … Děkujeme Chodevi.“ | Energie, poděkování a reakce sálu. |

Záložní kandidáti: 0:20:30–0:21:04 (lokální modely na Macu), 1:57:21–1:57:39 (26 kol kritiků na Hexapolisu, krátké), 2:06:11–2:06:34 (context poisoning: „ta chyba je ve finále stejně ve vás“).

## 5. Citlivé

Na stránku pro celou firmu nedávat, případně vystřihnout:

- **1:25:35–1:26:06, nábor:** „když jsme hledali Tomáše … 60 e-mailů“, agent předem třídí uchazeče a chystá jim odpovědi. Jde o HR proces s uchazeči a týká se konkrétního nového kolegy.
- **1:21:15–1:21:44, přístupy:** Dříve měla přístup jen exekutiva. DJ má přes AI přístup k finančním údajům a dělá nad nimi výpočty. Interní informace o tom, kdo vidí finance.
- **1:19:00–1:19:12, ToS:** Jiné modely v Claude Code jdou použít „obejitím“, ale je to proti podmínkám. Nevhodné jako firemní doporučení.
- **1:00:20–1:01:13, ban od Anthropicu:** Tvrzení o banu za nadávky není ověřené. Nešířit jako fakt.
- **1:03:23:** David spouští Claude Code bez oprávnění („degen“ režim). Špatný vzor pro netechnické kolegy.
- **0:56:46–0:57:08:** Upozornění, že v lokálních konverzacích leží hesla a tokeny. Samo o sobě není citlivé, je to užitečná rada.
- **Poznámky o jmenovaných lidech (lehké, ale do veřejného sestřihu spíš ne):** 0:34:57 vtip o Danu Vávrovi (veřejná osoba z oboru); 1:04:08 Mirkova plocha („skončíte jak Mirec“); 1:11:44 kolega o „Birkovi“ (jméno nejisté), že mu Orca „bude působit jako z hovna“; 1:24:34–1:24:55 dobírání Rudy a DJ kvůli bílému pozadí; 1:55:55–2:00:04 kolega a jeho kritika „napiču“.
- **Osobní:** 0:45:11 video pro Davidův (sportovní?) tým „holek“; 0:53:01 DJova kapela a výjezd; 1:14:56 nefungující bankovnictví s Tailscale. Nic závažného.
- **Interní náklady:** 1:28:33 „vymlátili jsme ten Higgsfield“ (vyčerpané kredity) a 2:10:15 finanční odměny za GameJam. Pro celou firmu v pořádku, mimo firmu ne.
- **Vulgarismy** zazní často (např. 0:21:42 vtip „nepostřílím vás všechny“, 1:52:52, 2:00:00). U highlightů hlídat.

Hesla, tokeny, platy ani klientská tajemství v přepisu nezazněly.

## 6. Přepisové chyby

| Whisper | Správně |
|---|---|
| Cloud Code, Cloud Core, Kloutko, cloud kód, Cloudu | Claude Code, Claude |
| Cloud Desktop, Cloud Desk | Claude Desktop |
| Nux Engine, Noxt engine, Xbox Engine, Node.Nginu, Xengin | NoxEngine |
| čou, Chowd, Chowdh, Chode, Choda | Čoud (Jan Ševčík) |
| Tantropik, Anthropik | Anthropic |
| orka | Orca |
| Higgs field, xField, HINUAN | Higgsfield, Hunyuan (3D model) |
| Magi 2, MAGi | MAGI-2 |
| gountletová, Gaunted, gauntletová smyčka | Gauntlet loop |
| ralphovi smečky, Ralph ze Simpsona | Ralph loop (/goal) |
| Fable 2.2, Opus 5.5.5 | Fable 5.2, Opus 5.5 |
| mitos | Mythos |
| CGPT, ČGPT, chat GPT | ChatGPT |
| QNU 4C | Qwen (pravděpodobně Qwen 3.x/4) |
| DevStar | pravděpodobně Devstral |
| obliterated, obliterace | abliterated, abliterace |
| Clog, Agents.md | CLAUDE.md, AGENTS.md |
| fmpek, FM pack, FemPack | ffmpeg |
| TailSkill, Tailskey | Tailscale |
| Any.den, N8N | n8n |
| Grappify | Graphify |
| Paradev | nový název Supersetu (přesný název ověřit) |
| Nano Bananovi | Nano Banana |
| 11 Labs | ElevenLabs |
| art list | Artlist |
| Compute reviews, computer views | computer use |
| YAMA, AUMu | AMA |
| CP testy | CPI testy |
| Warcamp | první hra na NoxEngine (název ověřit) |
| Dan Wawra | Dan Vávra |
| u Degen | „degen“ režim (Claude Code bez oprávnění) |
| Pruser | průšvih |
| Steam Game Fest | Steam Next Fest |
| Skill Doctor „od Nvidia“ | /skill-doctor (původ ověřit) |
| Davidek, peklu, Birka | jména nejistá, ověřit podle záznamu |
