# Konec roku 2026: web GameJamu a prezentace

Pro lidi i AI agenty. Zdroj pravdy pro termíny: `KONEC_ROKU_A_GAMEJAM.md` (kapitola 2). Pravidla jamu: `PRAVIDLA_GAMEJAMU.md`.

| Co | Kde | Adresa |
|---|---|---|
| Web GameJamu (účty, týmy, odevzdání, MCP, galerie, hlasování, admin) | `gamejam-web/` | https://nox-gamejam.studio-0b0.workers.dev |
| Hraní nahraných buildů (oddělená doména, veřejná) | `gamejam-web/play/` | https://nox-gamejam-play.studio-0b0.workers.dev |
| Prezentace za heslem (rozcestník + 4 decky) | `prezentace/` | https://nox-konec-roku.studio-0b0.workers.dev |
| Sdílená verze pro celou firmu (bez decků 18. 12. a kalkulačky) | `prezentace/` → `dist-share/` | https://nox-prednasky-2026.studio-0b0.workers.dev |

Obě aplikace jsou Cloudflare Workers na účtu NOXGAMES (`CF_PROFILE=nox`).

## Tajné hodnoty (macOS Keychain, ne v gitu)

- Kód jamu pro registraci: `security find-generic-password -a david -s nox-gamejam-code -w` (Worker secret `JAM_CODE`, změna: `cd gamejam-web && npm run cf:secrets`). Je i na slajdu 13 decku GameJamu.
- Heslo ke kalkulačce odměn (`/kalkulacka`, jen vedení; samo stačí, přihlášení otevře i prezentace): `security find-generic-password -a david -s nox-kalkulacka-heslo -w` (Worker secret `KALK_PASSWORD`, změna: `cd prezentace && npm run cf:password:kalk`).
- Heslo k prezentacím: `security find-generic-password -a david -s nox-konec-roku-heslo -w` (Worker secret `SITE_PASSWORD`, změna: `cd prezentace && npm run cf:password`).
- Heslo ke sdílené verzi (`nox-prednasky-2026`): `security find-generic-password -a david -s nox-prednasky-heslo -w` (změna: `cd prezentace && npm run cf:password:share`). Nasazení: `npm run cf:deploy:share` (skript `scripts/build-share.sh` vynechá `year-review`, `vysledky-gamejamu` a `kalkulacka`).

## Web GameJamu (`gamejam-web/`)

```
npm install
npm run check          # zkopíruje obsah (pravidla + dokumentace NoxEngine) a typecheck
npm run cf:deploy      # produkce: hlavní Worker i play Worker
npm run cf:migrate     # D1 migrace (nox-gamejam)
```

- `scripts/content.mjs` vloží `../PRAVIDLA_GAMEJAMU.md`, `content/ENGINE_QUICKSTART.md` a dokumentaci z `Experiments/NoxEngine/docs` do `src/content.generated.ts` (necommituje se). **Po změně pravidel nebo dokumentace enginu znovu `npm run cf:deploy`.**
- Data: D1 `nox-gamejam` (users, sessions, mcp_tokens, projects, members, votes, upload_tokens, settings), R2 `nox-gamejam` (`builds/<projekt>/<verze>/…`, `covers/<projekt>/…`).
- **Admin:** uživatelé z `ADMIN_USERS` ve `wrangler.jsonc` (dnes `david`) vidí `/admin`: přepínání fází, účastníci, projekty, průběžné výsledky. David se musí zaregistrovat s loginem `david`.
- **Fáze:** registrace → jam → uzavřeno → hlasování → výsledky. Přepíná je admin ručně. Nahrávání buildů se otevře samo v `JAM_START` (st 9. 12. 10:00) a zavře v `JAM_DEADLINE` (pá 18. 12. 9:00, posunuto ze čt 17. 12. 18:00). Admini mohou nahrávat vždy (testování).
- **Hlasování** 18. 12.: v adminu přepnout na Hlasování, po skončení na Výsledky. Každý dá 3, 2 a 1 bod (méně her = méně bodů), ne vlastní hře. Hlasovat se dá jen pro hry s jednostránkou nebo buildem. Při shodě (v pořadí i v kategoriích) rozhoduje celkové hodnocení z 10 kategorií (`ratingTotals` v `store.ts`), při shodě i v něm exekutiva.
- **MCP:** `POST /mcp`, JSON-RPC přes HTTP, osobní token z Profilu (`Authorization: Bearer gj_…`). Nástroje: `jam_info`, `jam_rules`, `jam_submit_guide`, `jam_themes`, `engine_docs`, `my_project`, `create_project`, `join_team`, `leave_project`, `update_submission`, `get_build_upload_url`, `get_apk_upload_url`, `get_video_upload_url`, `get_cover_upload_url`, `list_projects`. Upload jde přes jednorázovou adresu `PUT /upload/<build|cover>/<token>` (30 min).
- **Build:** ZIP obsahu `<hra>/.nox/web` z `nox build web`, do 80 MB. Web ho rozbalí do R2, hraje se z play domény (oddělený origin, aby nahraný kód neviděl session cookies webu jamu).
- **APK a video** (migrace 0002): nahrání na stránce projektu nebo přes MCP `get_apk_upload_url` / `get_video_upload_url`, do 95 MB (limit těla requestu Workers je 100 MB). R2 `apks/<projekt>/…apk` (content-disposition attachment) a `videos/<projekt>/…mp4|webm|mov`; formát se pozná z hlavičky souboru. Play worker vrací u videa 206 na Range (jinak iPhone Safari nepřehraje).
- **Kategorie a cena Jirky:** hlasující kromě 3, 2, 1 bodu vybere hru v každé ze tří kategorií (tabulka `category_votes`). Cenu Jirky zapíše admin v `/admin` (settings `jirka_prize`). Obojí je na `/vysledky` a v adminu.
- Zapomenuté heslo: smazat uživatele nebo přepsat `pw` v D1 (`npx wrangler d1 execute nox-gamejam --remote --command "…"`), uživatel se zaregistruje znovu.
- Lokálně: `.dev.vars` s `JAM_CODE=…`, `npm run cf:migrate:local`, `npx wrangler dev`. Session cookie je `Secure`, takže curl na http ji neposílá, posílej ji ručně hlavičkou. Dev server po testu vypni.

## Prezentace (`prezentace/`)

```
npm install
npm run cf:deploy      # nasadí public/ za heslo
```

- `public/index.html` rozcestník, decky v `public/<deck>/index.html`: `year-review` (prezentace roku, pá 18. 12. na začátku dne, končí předáním slova hrám z jamu), `vysledky-gamejamu` (vyhodnocení jamu, pouští se po 2 až 3 hodinách hraní), `gamejam`, `state-of-ai`, `sgb-noxengine`, `ukazky` (odpoledne 8. 12., ukázky naživo).
- Den přednášek 8. 12.: 10:00 State of AI, 11:30 oběd, 12:00 SGB + NoxEngine, 13:00 Jak to děláme, 14:10 příprava na jam, 15:00 konec.
- Záloha ukázky blockoutu: `prezentace/demo-blockout/render.sh` (Blender bez okna vyrenderuje šedý blockout do `blockout.mp4` za ~12 s; MAGI-2 je na Higgsfieldu).
- Sdílený engine decků: `public/assets/deck.css` + `deck.js` (stage 1920×1080, `window.DECK.parts`, `data-part`, `data-who`). Ovládání: šipky, `N` poznámky řečníka, `F` celá obrazovka, `#číslo` v URL = slajd. Tisk do PDF z prohlížeče (1 slajd = 1 strana).
- Pravidla psaní decků pro agenty: `prezentace/BRIEF.md`. Nový deck: zkopírovat `public/_template.html` (na web se nenasazuje).
- **Výsledky jamu se doplňují jen do `public/vysledky-gamejamu/vysledky.js`** (hry, kategorie, cena Jirky, pořadí, názvy obrázků ve stejné složce). Prázdné pole = volné místo na slidu. Bez internetu nebo rychle před vyhlášením: `python3 -m http.server 8790 -d public` a otevřít `/vysledky-gamejamu/`.
- **Year review: volné slidy** čekají na DJ a Jirku do čt 17. 12. (finanční rok, bonus 2026): `grep -n "VOLNÝ SLIDE" prezentace/public/year-review/index.html`. Čísla jsou z hubu k 9. 12., den před prezentací je přepsat.
- Deck se starou podobou jamu (pravidla, registrace) je `gamejam`, v prezentaci roku už není.

## Kalkulačka odměn 2027 (`prezentace/public/kalkulacka/`)

- Statická stránka, výpočet v prohlížeči, nic se neposílá na server (stav jen v localStorage prohlížeče). Bez jmen a skutečných příjmů.
- Pravidla podle `Delegacni_Navrh/kalkulacka/LOGIKA.md` a porad 29. 10., 23. 11. a 1. 12.: hodnota role (seniorita 0,6 / 0,8 / 1,0), narovnání, variabilní podíl 10/25/50 %, garance fixu, strop 150, dva kroky, variabilní ve dvou skupinách 50 : 50 (objektivní, subjektivní) s podbody, bez malusu.
- **Vedení po lidech** (jen v pásmu Exekutiva): rada tří a exekutiva jmenovitě, fix, podíl ze zisku, variabilní ve mzdě = fix minus podíl při cílovém zisku, odměna při 100 / 75 / 50 %. Výchozí návrh je v `PEOPLE0` v `index.html` (jména a dnešní příjmy, proto stránka jen za heslem vedení).
- Brána: worker pustí `/kalkulacka` s cookie `kr_k` (heslo `KALK_PASSWORD`); heslo prezentací k tomu není potřeba, přihlášení do kalkulačky nastaví i cookie prezentací. Na rozcestníku decků odkaz není.
