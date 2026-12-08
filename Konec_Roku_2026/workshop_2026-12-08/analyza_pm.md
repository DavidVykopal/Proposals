# Den přednášek 8. 12. 2026, odpolední blok: analýza přepisu

Zdroj: `prepis_pm.txt` (Whisper, 0:00:00 až 1:51:52). Mluví hlavně David, Čoud se připojuje vzdáleně (0:54:19, 1:03:25), DJ doplňuje v části o Claude Code (cca 1:27:45 až 1:28:15, 1:38:25 až 1:40:13). Přepis má díry bez textu: 0:24:49 až 0:27:35, 0:30:16 až 0:31:00, 0:49:31 až 0:50:07 a 1:16:43 až 1:18:06 (tady se nejspíš pouštělo video).

Poznámka: prezentace ke GameJamu se **nekonala**. David ji na konci (1:51:40) odložil na začátek dalšího dne, protože nebyli přítomni všichni. Nastavení jamu (repa, branche, odevzdání, web jamu, Orca, worktrees, příkazy) ale zaznělo průběžně v kapitolách 9 až 14.

## 1. Kapitoly

| Čas | Název | Kdo mluví | O čem |
|---|---|---|---|
| 0:00:00 | Úvod, technika (**šum / setup**) | David | Do 0:00:48 je jen Whisper halucinace („GTA 5“, „roads dependence“), pak kontrola mikrofonu a nahrávání, vulgární pozdrav do streamu a program odpoledne (dvě prezentace). |
| 0:03:12 | SGB: proč ho stavíme | David | Cizí služby (Firebase, Unity Game Services, PlayFab) nejsou dělané pro hry, cíl je růst o 60–70 % a bez nové tvorby se neobejdeme. Proti levné konkurenci nás má chránit velikost, marketing a sociální funkce. |
| 0:11:06 | SGB: co umí | David | Sdílené účty, savy, nákupy, žebříčky, Nox ID, cross-promo, analytika, ověřování nákupů, vlastní ad network, agenti na LiveOps, komunita, PvP, UGC a CPI flow. Moduly se dají vypínat, postupně nasazovat a A/B testovat. |
| 0:24:49 | Otázky k SGB a PvP | David + publikum | Kdy SGB použít a kdy stačí NoxEngine, jak testovat PvP lokálně, AI boti pro balanc, Warcamp 2v2 (v přepisu je tu díra 0:24:49 až 0:27:35). |
| 0:31:13 | NoxEngine: vznik a architektura | David | Engine vznikl z one-on-one s Čoudem. Je v Rustu, staví na ECS, vše řídí příkazy (vhodné pro MCP) a simulace je deterministická. Jeden kód běží na webu (WASM), Androidu, iOS i Macu. Následuje otázka na ochranu proti cheatům. |
| 0:38:35 | NoxEngine pro agenty | David + publikum | Editor není nutný a agent udělá totéž přes příkazy. Kompaktní MCP šetří kontext, což pomůže i slabším a lokálním modelům. Dál editor, profiler, 200 simulovaných zápasů Warcampu a hot swap. |
| 0:45:17 | Reskiny, Gauntlet, remaky | David | Reskin je jen složka s daty, takže odpadají branche a mergování. Gauntlet běží ve smyčce builder, kritik, verdikt a oprava. Remake hry stál zhruba 3 zprávy, zombie reskin MF vznikl popsáním feelu a CPI balíček se generuje automaticky. |
| 0:49:18 | Determinismus, výkon, Q&A | David, Čoud + publikum | Při 502 tazích nebyla jediná odchylka. Android build má 6 MB (prázdné Unity 35 MB) a Tank Survivor běží na 10 let starém OnePlusu při 160 FPS. Padly otázky na velké mapy, ECS jednotky a testování herní AI. |
| 0:58:06 | Co engine umí a jam jako beta test | David | Engine má vše potřebné pro mobilní hru. Jam poslouží jako ostrý test s 15 lidmi a v enginu je zabudovaný feedback systém. |
| 0:59:51 | 8 her za necelý měsíc | David | Warcamp, Hexapolis, Sector Defense, Merge, Merge Master, Tank Survivor (LEGO) a Kingshot ukázka. Doodle Defense měl nejlevnější CPI. Rok 2026 byl experiment a do konce roku proběhnou finální testy. |
| 1:02:19 | Jak začít na jamu, tipy | David, Čoud | Dvě repa (engine a hry) a vlastní branch. Odevzdává se web build nebo APK, nahrávání obstará AI s tokenem. Přístup na web jamu chrání kód jamu, NoxEngine web se přihlašuje firemním e-mailem. K dispozici je cloud build a 396 tisíc assetů. Padla otázka na češtinu a vtip o čínských tokenech. |
| 1:10:42 | Jak to děláme: LEGO, blockout, MAGI-2, Remotion | David | LEGO merger vznikl jen z fotky krabice a prošel napoprvé. Dál přišla struktura promptu pro Gauntlet, blockout v Blenderu přes MCP jako reference pro MAGI-2 a video kreativy v Remotion ze simulací NoxEngine. Zazněla ukázka, která se nepovedla (**video 1:16:43 až 1:18:06, bez přepisu**). |
| 1:20:43 | Cloudflare | David | Cloudflare je AI friendly. Přístup jde přes API token (Passbolt) nebo Wrangler a výsledek je adresa na workers.dev. Hodí se na prezentační weby a interní nástroje. |
| 1:23:57 | Setup: Orca, repa, worktrees, příkazy | David, DJ + publikum | Instalace Orca, klonování repozitářů, worktrees, přihlášení do Claude a příkazy /login, /compact, /clear, /resume, /btw, /status a /usage. Živě se zadalo „Udělej mi rychlej klon CoD Zombies“ a ukázala se fronta zpráv a Ctrl+Enter. |
| 1:35:52 | Modely, effort, režimy, závěr | David, DJ + publikum | Výchozí je Opus 5.5 na medium, effort a jak funguje, plan mode, Bypass permissions jen v Claude Code. Dál asistent v NoxEngine (používá přihlášený Claude Code), iterace přes editor nebo web a diktování. Vtipy o neurálním rozhraní a hrách generovaných ve snu (**off-topic 1:50:12 až 1:51:35**). Prezentace ke GameJamu se přesouvá na zítřek. |

## 2. Shrnutí

1. **Proč SGB:** firma míří na zhruba 60–70% růst, což David označil za „ještě konzervativní“. Současné tituly na to nestačí, takže je potřeba zlepšovat stávající hry (LiveOps, nákupy, sociální funkce) a přidat nové tituly včetně reskinů (0:06:41 až 0:07:52).
2. **SGB je modulární a už běží:** má desítky modulů (inboxy, přátelé, analytika, cross-promo, push, denní odměny, promokódy). Každý jde vypnout, postupně nasadit a A/B testovat napříč hrami a při chybě hra nespadne (graceful fail). Má MCP, takže se dá ovládat agentem. Už teď přes něj běží celý CPI flow a weby. Milan dokončuje ověření a hromadné nasazení do současných her se plánuje na začátek roku 2027 (0:13:40, 0:24:22).
3. **Nox ID a monetizace:** hráč dostane nejdřív anonymní účet a za odměnu si ho propojí (e-mail, telefon). Firma ho pak může oslovit cross-promo, e-mailem a nabídkami. Vlastní ad network má fungovat tak, že když by reklama vydělala méně, než stojí nákup hráče, zobrazí se místo ní reklama na vlastní hru (0:14:56 až 0:19:42).
4. **UGC už existuje experimentálně:** na experimentálních větvích je editor map a scénářů pro Hexapolis a webový editor zápasů pro Mecha Fortress. Nápad do budoucna je zápas týdne (0:22:40 až 0:23:35).
5. **Pravidlo pro PvP (zkušenost z Voodoo):** hráč má prvních zhruba 5 zápasů hrát proti postupně silnějším botům, klidně maskovaným za lidi, aby nenarazil na griefera nebo smurfa (0:21:31).
6. **NoxEngine:** vznikl z one-on-one Davida s Čoudem (podle decku 2. 11.). Je v Rustu, staví na ECS, vše řídí příkazy a simulace je deterministická. Za necelý měsíc v něm vzniklo 8 her a desítky reskinů. Android build má 6 MB (prázdný Unity projekt 35 MB), Android už běží i na reálném zařízení a Tank Survivor jede na 10 let starém OnePlusu při 160 FPS. Nasazení do ostrého provozu (Play) má proběhnout „dnes odpoledne, potažmo zítra“ (0:33:11, 0:51:01 až 0:52:46).
7. **Determinismus přináší simulace:** u Warcampu se pustilo 200 zápasů bez grafiky (strany vyšly 112 : 98) a při 502 tazích nebyla jediná odchylka. PvP je díky tomu „prakticky zdarma“, balanc se dá ověřit tisíci simulacemi a herní logiku hlídají automatické testy (0:43:05, 0:50:37, 0:56:50).
8. **Reskiny a Gauntlet:** reskin je jen složka s daty (assety, barvy, mechaniky) a žádné branche se nemergují. Remake konkurenční hry stál vývojáře zhruba 3 zprávy (v decku je uvedeno 127 commitů nebo kroků Gauntletu). Zombie reskin Mecha Fortress vznikl tak, že David popsal feel a reference a zbytek udělala AI. CPI balíček (ikona, screenshoty) se vygeneruje sám a přijde jako odkaz (0:45:17 až 0:49:18).
9. **CPI fun fact:** nejlevnější akvizici měl kreslený Doodle Defense, druhý byl LEGO styl (1:01:12).
10. **Pravidla jamu:** SGB na jam není potřeba, NoxEngine má vlastní základní leaderboardy a PvP. Pracuje se ve dvou repech (engine a hry), každý ve vlastní branchi NoxEngine. Odevzdat lze web build (hraje se přímo na webu jamu) nebo APK a nahrání zařídí AI s tokenem z webu jamu. Na web jamu se vstupuje s kódem jamu a web není indexovaný. Na NoxEngine web se přihlašuje kódem poslaným na firemní e-mail. Je tam cloud build a knihovna 396 tisíc assetů. Jam slouží zároveň jako beta test enginu a chybějící funkce si každý může nechat dodělat ve své branchi, David s Čoudem je pak projdou. Podklady přijdou jako PDF (1:02:26 až 1:08:46, 0:58:59).
11. **Pracovní nástroje:** doporučuje se Orca (worktrees, Claude, mobilní aplikace) nebo Claude Desktop, ne 30 terminálových oken. Užitečné příkazy jsou /login, /compact (při 1M tokenů se spustí sám a Opus lze nově omezit na 400k), /clear, /resume, /btw, /status, /usage, /model, /effort a /goal. Výchozí je Opus 5.5 na medium effort, na obecný návrh se hodí High a plan mode. Bypass permissions je jen v Claude Code, ne v Desktopu. Odeslanou zprávu je lepší neupravovat a raději založit nový chat (1:24:56 až 1:43:31).
12. **Výroba videa a webů:** blockout scény v Blenderu přes MCP (kvádry, kamera, timing) se ladí levně a pak slouží jako reference pro MAGI-2 nebo Seedance, takže odpadá placení za „30 milionů tokenů“ (funguje i na statické kreativy). Remotion plus Claude Code generují série video kreativ ze simulací NoxEngine bez generování obsahu. Na hosting webů slouží Cloudflare přes API token z Passboltu nebo Wrangler (1:12:49 až 1:23:08).

## 3. Otázky a diskuse

| Čas | Otázka / komentář | Odpověď |
|---|---|---|
| 0:13:30 | Má SGB MCP? | Ano, prakticky všechno jde dělat přes agenta. |
| 0:15:10 | Získáme od hráče e-mail a můžeme mu poslat info o nové hře? | Ano, přes anonymní účet, který si hráč za odměnu propojí. Pak jde o cross-promo a upozornění na updaty. |
| 0:16:09 | Řešili jste e-mailový cross-promo? | Ano. E-mail marketing pořád vydělává, protože e-mail máš napořád. V SGB je samostatný cross-promo systém, dřív se to dělalo složitě přes Firebase Remote Config. |
| 0:23:13 | U UGC je level předdefinovaný? Kde se definuje? | Ve webové aplikaci (zápasy pro MF, mapy pro Hex), hraje se pak ve hře. Překladovou vrstvu řeší SGB. |
| 0:25:07 | Podporuje leaderboardy a PvP i NoxEngine bez SGB? | Ano. NoxEngine má jednoduché vlastní řešení pro prototypy, SGB je těžší řešení pro produkci. |
| 0:27:39 | Jak si PvP vyzkoušet? | Pustit si dvě instance hry na počítači, nebo hrát proti AI botovi. |
| 0:28:52 | Dá se trénovat AI soupeře (easy/hard)? | AI se hodí hlavně na balanc. Zápas lze pustit třeba 10 000x a sledovat win rate. AI soupeři jsou většinou logické stromy a stavové automaty, které napíše AI a simulace pak ověří jejich sílu. |
| 0:30:00 | Má Warcamp autoritativní server? Šel by hrát 2v2? | Odpověď v přepisu chybí (díra). Klienti komunikují přes platformu. |
| 0:37:23 | Jde na PC hru kontrolovat proti cheatům? | Základní ochrana existuje, ale není hotová. Obfuskace hru vždy jen zpomalí a sníží výkon, aplikaci dnes otevře každý. |
| 0:40:36 | Těch 2 200 tokenů je na testování přes MCP? | Je to velikost MCP. Velký MCP zabírá context window, kompaktní server ho šetří a umožní práci i se slabšími nebo lokálními modely (32–64k tokenů kontextu). |
| 0:42:54 | Dá se pustit profiler? | Ano, jde napojit. |
| 0:52:46 | Byly to 2D sprity? | I 3D, i LEGO verze. |
| 0:52:52 | Zvládne Hexapolis obří mapu s tolika jednotkami? | Není ověřené, ale podle architektury by to neměl být problém. Pomůže LOD, kdy se logika každé jednotky počítá a grafika jen tam, kde je potřeba. |
| 0:53:56 | Počítá se každá jednotka zvlášť, nebo po skupinách? | Odpovídal Čoud: každá jednotka se rozhoduje sama, ale díky ECS jsou data uložená efektivně, takže to stojí mnohem méně paměti. |
| 0:55:28 | (Ruda) Jak ověřit, že herní AI je dost kompetentní? | AI hráč je jen algoritmus (rozhodovací strom, pathfinding typu A*). Výhoda enginu je, že logiku hlídají automatické testy přes simulace (třeba 100 scénářů), i když se později změní mechanika, například zvuk z dosahu na ray tracing. |
| 1:03:26 | Komentář Čouda | Editor používal hlavně na to, aby hru viděl. Úpravy dělal agent, rychleji a lépe než on. |
| 1:06:13 | Kde vezmu kód jamu? / A co roboti? | Kód přijde s přístupem a je jedinou ochranou, web není indexovaný. Riziko robotů připuštěno, proto je tam kód. |
| 1:09:37 | Umí to česky? | Ano, jakýkoli jazyk. Fun fact: v čínštině vyjde stejný text zhruba na poloviční počet tokenů. Námitka z publika, že překlad nemusí sedět, byla uznána. |
| 1:24:42 | Přenese se nastavení Claude do Orca? | Částečně ano. David pak ukázal instalaci Orca a klonování repozitářů. |
| 1:27:00 | Jde worktree vytvořit přímo tam? | Ano. |
| 1:29:12 | Po aktualizaci se může zeptat na automatický compact / limit 400k? | Ano. Opus lze nově omezit na 400k, David si nechává 1M a hlídá si to sám. |
| 1:31:15 | Komentář (asi DJ): nová funkce botů nebo orchestrátoru v Orca | Bot si stáhne repa, nastaví se a seskupí chaty pod sebe. |
| 1:33:07 | Tip: vyzkoušejte /goal a /btw | Ukázka /btw za běhu agenta. |
| 1:34:03 | Jak poslat zprávu hned (Ctrl+X / Ctrl+Enter)? Jak na Windows? | Ctrl+Enter vynutí odeslání z fronty, Escape agenta přeruší. Windows zkratka vyvolala smích. |
| 1:36:30 | Ptá se to na effort při výběru modelu? | Nastavuje se zvlášť přes /effort. |
| 1:37:09 | Co vlastně effort znamená? | Model si víc píše sám se sebou, takže odpovídá pomaleji a spotřebuje víc tokenů, i když to nemusí platit vždy. Výchozí je Opus 5.5 medium. |
| 1:39:13 | DJ vysvětluje režimy | Bypass, Auto, Manual a Plan mode. Plan mode navrhne řešení, které lze konzultovat, než se začne psát kód. |
| 1:41:14 | Zapisuje plan mode do projektu? | Ne, jen plánuje. Pak se přepne do jiného režimu. |
| 1:42:07 | Jde v Desktopu upravit odeslanou zprávu? | Šipka nahoru zprávu pošle znovu. Upravovat ji nemá smysl, protože už je v kontextu a úprava by ho jen „otrávila“. Lepší je nový chat. |
| 1:44:33 | Píše se přímo asistentovi v NoxEngine? | Jde to. Asistent na pozadí pouští přihlášený Claude Code, ale hlavní práce má běžet v Orca. |
| 1:45:29 | (Tom?) Jde v editoru použít jiný model, třeba Codex? | Původně to šlo přes OpenRouter, teď přes Claude. Kdo chce jiný model, použije ho v Orca. |
| 1:47:04 | Jak iterovat, na emulátoru, nebo pokaždé hostovat na webu? | Na iteraci je nejjednodušší editor. Hostování na web s aktualizovaným odkazem jde taky a build trvá kolem 9 s. |
| 1:49:54 | Dá se ovládat z mobilu? | Orca má mobilní aplikaci. Pak přišly vtipy o neurálním rozhraní a hrách generovaných ve spánku. |

## 4. Highlights kandidáti

| Od | Do | Název | Klíčová citace | Proč to funguje |
|---|---|---|---|---|
| 0:06:41 | 0:07:19 | Bez nové tvorby to nepůjde | „úplný základ je, že se bez nové tvorby neobejdeme … budeme mířit zhruba na nějaký 60 až 70% růst“ | Silný strategický rámec a číslo (pozor, viz Citlivé, pokud půjde ven) |
| 0:13:19 | 0:13:40 | SGB vs. NoxEngine jednou větou | „shared backend je cokoliv, co Nox potřebuje, ale je to online … Má MCP? Ano, samozřejmě.“ | Jednoduchá analogie a rychlá reakce z publika |
| 0:21:31 | 0:22:05 | Prvních pět zápasů proti botům | „Pokud uděláte PvP hru … rozhodně by v úvodní části té hry neměla být PvP.“ | Konkrétní praktická rada (zmiňuje Voodoo) |
| 0:31:21 | 0:31:58 | Jak vznikl NoxEngine | „Čoudová práce se redukovala na to, že promptuje AI a pak kontroluje jeho práci.“ | Humor a příběh vzniku |
| 0:33:55 | 0:34:23 | 8 her za necelý měsíc | „Mezitím fakt vzniklo … raketa her. Vlastně tady 8 nějakých her. Přes desítky nějakých reskinů.“ | Číslo a ukázky na plátně |
| 0:43:05 | 0:43:47 | 200 zápasů bez grafiky | „pustilo 200 vlastně zápasů … levá strana 112 na 98“ | Konkrétní demo determinismu s čísly |
| 0:46:33 | 0:47:08 | Remake na tři zprávy | „co se týče čistě času vývojáře … to bylo ideálně vlastně napsání třech zpráv“ | Silné tvrzení se srovnáním obrázků (pozor: remake konkurence) |
| 0:48:49 | 0:49:18 | CPI balíček na jeden pokyn | „za nějaký čas mi prostě vyskočí odkaz se všemi hotovými podkladami pro ten CPI test“ | Jasně vidět automatizaci a výsledek |
| 0:51:07 | 0:51:34 | 6 MB vs. 35 MB | „naše buildy na Androidu jsou třeba 6 MB … čistý Unity projekt, tak je to 35“ | Číslo, srovnání s Unity |
| 0:52:37 | 0:52:52 | 160 FPS na starém OnePlusu | „Remake Survivora na 10 let starým OnePlusu … normálně na 160 FPS. – I to LEGO takhle vyžil.“ | Číslo a reakce publika |
| 0:58:59 | 0:59:36 | Jam jako beta test | „vy vlastně budete všichni beta testeři toho engineu … 15 lidí na tom také bude snažit se něco vytvořit“ | Výzva k jamu, motivační moment |
| 1:01:12 | 1:01:30 | Doodle vyhrál CPI | „nejlevný na akvizice vyšel ten Doodle Defense … a druhý nejlevnější byl ten Lego“ | Překvapivé číslo z praxe, krátké |
| 1:03:26 | 1:03:55 | Čoud: editor skoro nepoužívám | „ty věci v tom editoru jsem jako skoro nevyužíval, protože ten agent to dělá všechno jako rychlejc … a líp“ | Silné tvrzení autora enginu |
| 1:09:53 | 1:10:34 | Čínština jako národní buff | „oni mají prostě národní buff, že prostě mají levnější AIčka. Protože mluví čínsky.“ | Humor, reakce sálu |
| 1:11:24 | 1:12:03 | LEGO z fotky krabice | „reference pro tenhle projekt byla fotka krabice … za mě byl napoprvé vlastně schvalitelný“ | Silný výsledek s minimálním vstupem |
| 1:12:49 | 1:13:25 | Blockout místo 30 milionů tokenů | „bez toho, abyste museli platit za 30 milionů tokenů Seedance … pomocí MCPčka ovládat Blender“ | Jasný a přenositelný workflow tip |
| 1:34:21 | 1:34:50 | Živě: klon CoD Zombies a /btw | „Udělej mi rychlej klon CoD Zombies … a ten agent furt funguje, ale mezitím mi odpovídá“ | Živé demo s reakcemi publika („Udělej mi GTA 6“) |
| 1:50:12 | 1:50:47 | Neurální rozhraní a hry ze snů | „další level je neurální interface … ze sna generovat hry, ano“ | Humor, odlehčené zakončení |

## 5. Citlivé

Na stránku pro celou firmu nebo do highlights bych nedával nebo bych zvážil:

- **0:01:12 a 0:01:20:** vulgární pozdrav do streamu („Hej, mrdání prdelí zdar!“). Vystřihnout.
- **Sprosté výrazy v běžné řeči:** 0:04:57, 0:55:12, 1:30:44 („kurva resume“), 1:37:09, 1:44:15, 0:44:31 a další. Interně v pořádku, při výběru klipů hlídat.
- **0:06:51 až 0:07:19:** cíl růstu 60–70 % a nedostatečnost současných příjmů. Firma to slyšela, ale jde o interní obchodní plán, takže ne ven.
- **0:15:20 až 0:15:56:** Nox ID a údaje hráčů („věci, které jsme jinak nebyli schopni legálně získat, nebo byly extrémně drahý“). Formulace o sběru osobních údajů je mimo kontext nešťastná (GDPR, PR riziko). Ne ven a v highlights se jí vyhnout.
- **0:32:58 a 0:46:33 až 0:46:47:** „remakey konkurenčních her“ a „kdybychom to prodávali … na statických obrázcích, protože … tyhle jsou skoro úplně stejný“. Klony cizích her (Voodoo Tribal Rush, Kingshot) jsou interně OK, ven ne.
- **0:21:37, 1:00:00:** zmínky o Voodoo (zkušenost ze spolupráce, inspirace jejich hrou). Partner nebo klient, ven ne.
- **0:44:18 až 0:44:31:** citace rozhovoru s nejmenovaným „týpečkem, Slovákem“ z jiné firmy (asi partner) o determinismu. Neutrální, ale je to obsah cizího rozhovoru.
- **0:16:55 až 0:17:13:** „Rudu dneska používám jako takovou panenku“ (Ruda jako netechnický příklad, Mirek jako technický). Myšleno přátelsky, ale je to poznámka o jmenované osobě. Do highlights spíš ne.
- **Přístupy na obrazovce (zkontrolovat ve videu, z audia se ověřit nedají):** 1:05:56 až 1:06:38 (web jamu, David přihlášený, kód jamu, token pro AI), 1:06:56 až 1:08:18 (NoxEngine web, buildy, adresa), 1:21:36 až 1:22:36 (Cloudflare účet, Passbolt, workers.dev adresa „zaheslovaná“) a 1:32:24 (Davidův přehled všech firemních Claude účtů a jejich limitů). Pokud jsou na záznamu vidět URL, kódy, tokeny nebo e-maily, rozmazat. Žádné heslo ani token nezazněly nahlas.
- Platy ani osobní údaje kolegů nezazněly.

## 6. Přepisové chyby

| Whisper | Správně |
|---|---|
| Nox engine, Knox Engine, Nox Engines | NoxEngine |
| Shared Backend, ShelfBack.com, shared gamepacking, shared gamebackend | SharedGameBackend (SGB) |
| OXID | Nox ID |
| Chowd, Čout, Šout, Show, Showdown, Chouz | Čoud |
| MCBčko, MCPčka | MCP |
| orka, orce | Orca |
| Fork (1:26:11) | pravděpodobně taky Orca (aplikace na správu repozitářů a worktrees), případně git klient Fork |
| Worktribs, worktrom | worktrees |
| Cloud, Cloud Code, Cloud Desktop, Cloud Disk, cloud účet | Claude, Claude Code, Claude Desktop, účet Claude |
| CDNC, CDANCE | Seedance |
| Higgs Field | Higgsfield |
| MAGI 2 | MAGI-2 |
| gauntlet, Gauntletová loopa | Gauntlet (loop) |
| lifehop, life-hopy, lifehub | LiveOps |
| mechafort, Mechaford, nejmechafortresu | Mecha Fortress |
| sektor, Sektor defenz | Sector Defense |
| HEX, Hexu, ExaPolis | Hexapolis |
| Workcamp | Warcamp |
| Tanksurvar, Survivor | Tank Survivor |
| King Shot | Kingshot |
| Tribal Clash | Tribal Rush (Voodoo, opraveno přímo v sále) |
| vůdu, Voodoo | Voodoo |
| Supersale | Supercell |
| kolegové z Pixelu na Slovensku | Pixel Federation |
| Doc a ECS | DOTS a ECS |
| Daytree | DirectX |
| Devstar, Dev star | nejasné (pravděpodobně „Rust“ nebo název build služby), ověřit |
| Team City | TeamCity |
| eFort | effort (/effort) |
| BTV, Btv | /btw (by the way) |
| kot zombies | CoD Zombies (Call of Duty) |
| Compact, Resume, Clear, New, Usage, Status, Goal | /compact, /resume, /clear, /new, /usage, /status, /goal |
| Danger | --dangerously-skip-permissions (Bypass permissions) |
| Cloud Account with Subscription | Claude account with subscription |
| S Vojtím V (1:23:34) | Wrangler („kovboj, co se stará o krávy“) |
| kodex, astre | Codex, (astre = nejasné, asi Orca) |
| usg tokenu | usage tokenů |
| noxengine.noxgames.ai.com | adresa zkomolená, ověřit skutečnou URL |
| Bírka (0:34:19) | nejasné, možná Jirka |
| D.I.L.E. Game Factory | nejasné, ověřit (dřívější firma nebo merger) |
| Unity Muse | Unity Muse (správně) |
| CPIčka | CPI testy |
