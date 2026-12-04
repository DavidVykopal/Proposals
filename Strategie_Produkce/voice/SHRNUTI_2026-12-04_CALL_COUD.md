# Shrnutí hovoru David a Čoud · 4. 12. 2026 · NoxEngine, GameJam a strategie

> Plný přepis: `PREPIS_2026-12-04_CALL_COUD.md` (cca 37 min, prvních 2,5 min nečitelných). Nahrávka `CallSCoudemNoxEngineAStrategie.mov`. Čoud je seniorní vývojář, s Davidem vyvíjí NoxEngine.

## Domluveno

| # | Co | Kdo |
|---|---|---|
| 1 | Sector Defense v NoxEngine dotáhnout na co nejbližší klon mety (kombinace mety MF a Sectoru), aby lidi na jamu mohli říct „kopie Sectoru, ale střílí se shora“ a agent měl hotový základ | Čoud |
| 2 | Vydat tagnutý release enginu (uzavřít 0.x) jako základní verzi pro jam | Čoud |
| 3 | Repo `samples`: přístup pro celou firmu, nebo poznámka v instrukcích. Dnes agent ostatních hlásí, že se tam nedostane | David |
| 4 | Buildovací systém: místo přihlášení firemním e-mailem jeden MCP token, nebo osobní kódy | Čoud |
| 5 | Test automatizace store: z jednoho promptu jednoduchá hra (Flappy Bird) až po APK nahrané na store, podle DJova researche | Čoud, dnes |
| 6 | Aktualizovat dokumentaci a prezentaci k NoxEngine na úterý 8. 12. | Čoud, víkend |
| 7 | Vedlejší větev: emulátor Androidu v editoru, asistent ovládá hru přes UI (automatické testování našich her) | Čoud, nízká priorita |

## Co zaznělo

- **Setup jamu funguje:** každý dostane repa s instrukcemi a návod. David to včera nastavil Jirkovi na nepřipraveném stroji a fungovalo to. Agent si sám doinstaloval Blender, když potřeboval modelovat.
- **Repa:** `games` je živé sdílené repo, kde lidi vidí a „evolvují“ projekty ostatních. `samples` je jen pro čtení, ukládají se tam uzavřené výstupy (meta, přístupy).
- **Modulární meta (plug and play):** až po jamu. Teď stačí jedna funkční verze a agent si ji rozvine.
- **Survivor v NoxEngine:** remake staré hry vypadá 1 : 1 jako originál, v prohlížeči běží cca 60 fps na 10 let starém OnePlus 5. Reskin s kostičkovými efekty (rozpad na bricky) vypadá velmi dobře. Fallback grafiky pro starší prohlížeče opravený, na iOS už jede.
- **Riziko zařízení:** různé GPU a prohlížeče, sbírat testovací zařízení.
- **Analýza cizích her (Tinysoft):** automat, který hraje hru a sbírá data, bez reverse engineeringu kódu. Zajímavý experiment, ale bez priority. Hodnoty ze serveru a remote configu tak nezískáme a jde o právně citlivou oblast.

## Davidův pohled na strategii (pro revizi)

- **Cíl je schopnost, ne objem:** mít pipeline, se kterou bychom mohli vydat desítky her měsíčně, ale vydávat jen to, co má kvalitu. Lidé na pozicích jsou nejvyšší kontroloři kvality.
- **Říkat ne:** čím víc prostoru, tím důležitější umět říct, co nedělat (např. „brainrot merger“). Hlídá David.
- **Plán nasazení NoxEngine po Vánocích ve 3 krocích:**
  1. starý nebo zrušený merger 1 : 1, jen nový bundle, vydat a ověřit v produkci (SDK, store, provoz),
  2. modernizace staré hry včetně automatizace kroků kolem (store listing, ASO, logo),
  3. nový titul z nápadu (Warcamp nebo hra z jamu) přes art a marketing až na store a kampaně.
  Když projde, limitem jsou už jen nápady a schopnost je prodat.
- **Reskiny 2027:** reskin #1 klasickou Unity pipeline (jistota, čísla), reskin #2 a #3 zkusit v NoxEngine se stejnou kvalitou.
- **Obnova Hexu:** byla ve strategii na vedlejší koleji kvůli riziku. S NoxEngine je levná, dá se udělat klidně v lednu. Podklady k CPI pro Hex vznikly za dvě iterace i s modely.
- **Prezentace strategie příští týden:** od prvního bodu konečně dává smysl.
