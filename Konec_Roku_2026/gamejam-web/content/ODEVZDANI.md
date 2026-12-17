# Jak odevzdat hru

> Uzávěrka je **pá 18. 12. v 9:00**. Do té doby můžeš nahrávat znovu, platí poslední verze.

## Co nahrát

Všechno se nahrává v [Moje projekty](/projekt), nebo to za tebe udělá agent přes MCP jamu (`update_submission` a `get_*_upload_url`). Soubory do 1 GB, velké se nahrávají po částech, nech stránku otevřenou, dokud se nedokončí.

| Co | Formát | K čemu |
|---|---|---|
| **Web build** | ZIP obsahu složky `moje_hra/.nox/web` z `nox build web` | hraje se rovnou v galerii jamu |
| **Desktop build** | ZIP s buildem pro Windows nebo Mac | když se web build seká nebo je hra velká |
| **APK** | soubor `.apk` z `nox build android` | hraní na telefonu nebo v Nox Playeru |
| **Video** | MP4, WebM nebo MOV, 9:16 pro mobil, 16:9 pro PC, stačí 720p | gameplay nebo pitch na stránce hry |
| **Prezentace** | PDF (otevře se v prohlížeči), PPTX nebo Keynote, slidy 16:9 | představení hry na večírku |
| **Obrázek do galerie** | na šířku, ideálně 1600 × 900 | karta hry v galerii a ve výsledcích |
| **Jednostránka** | text v Markdownu přímo ve formuláři | co to je, pro koho, jak se hraje, proč v 2027 |

Hlasovat se dá jen pro hru s jednostránkou nebo hratelnou verzí. Nejjistější je mít **web build i jednu zálohu** (desktop build nebo APK).

### Odkazy místo souborů

Ve formuláři Odevzdání jsou pole **Odkaz na hratelnou verzi, APK, video a prezentaci**. Hodí se, když hra běží jinde (vlastní web, itch.io, Drive se zipem, YouTube, Google Slides). Odkaz musí začínat `https://` a uložit ho tlačítkem **Uložit** pod formulářem.

## Vlastní stránka s prezentací na Cloudflare

Kdo chce víc než PDF, může hru i prezentaci vystavit jako vlastní web na Cloudflare účtu **studio@noxgames.com** (přístup ti dá David). Adresa pak vypadá jako `https://moje-hra-web.studio-0b0.workers.dev`, příklad je [Short Straw](https://shortstraw-web.studio-0b0.workers.dev/).

1. Ve složce stránky měj `public/index.html` (prezentace) a třeba `public/play/` (obsah `.nox/web`, hra v `<iframe src="play/index.html">`).
2. Vedle vytvoř `wrangler.jsonc`:

```json
{
  "name": "moje-hra-web",
  "compatibility_date": "2026-12-01",
  "assets": { "directory": "./public" }
}
```

3. `npx wrangler login` (přihlásit účtem studio@noxgames.com) a `npx wrangler deploy`.
4. Adresu vlož do formuláře jako **Odkaz na prezentaci** (a pokud tam jde hrát, i jako **Odkaz na hratelnou verzi**).

Claude Code to zvládne za tebe: řekni mu „nasaď složku public jako Cloudflare Worker se statickými soubory“.

## Hra se na webu seká

1. **Aktualizuj NoxEngine a udělej nový build.** Oprava výkonu web buildů je v enginu od 14. 12. (commit „Address web performance feedback“). Build ze staršího commitu se v prohlížeči seká víc. `git pull` v NoxEngine, znovu `nox build web moje_hra` a nahrát nový ZIP.
2. **Změř, kde to drhne.** Otevři hru přes **Nové okno** na stránce hry a za adresu přidej `?diag`: ukáže fps, výkyvy snímků, rozlišení plátna a jestli běží WebGPU nebo WebGL. Tlačítko Copy report pošli agentovi.
3. **Vyzkoušej přepínače v adrese:** `?scale=0.5` kreslí v polovičním rozlišení, `?msaa=1` vypne vyhlazování hran, `?gl=1` přepne na WebGL2. Kombinují se přes `&`, třeba `?scale=0.5&msaa=1`. Když pomůžou, napiš je do jednostránky, ať hráči vědí.
4. **Hráčům:** Chrome nebo Edge se zapnutou hardwarovou akcelerací, hra v samostatném okně (Nové okno) a ne v náhledu na stránce, ostatní záložky s hrami zavřít.
5. **Pořád to nejde?** Nahraj **desktop build** nebo **APK**, ať je hra hratelná i bez prohlížeče.

## Cloud buildy

Build nemusí běžet na tvém počítači. Po `nox login` jde `nox build web moje_hra` i `nox build android moje_hra` na build server DevStar (`--local` staví u tebe).

- Engine i hra musí být **pushnuté**, server staví přesně ty commity, na kterých jsi.
- Hotový build je na portálu [noxengine.noxgames-ai.com](https://noxengine.noxgames-ai.com) (web build jako ZIP, Android jako APK) a výsledek přijde na Discord. `nox builds` ukáže seznam, `nox builds <id> --download` stáhne soubor.
- Stažený ZIP nebo APK pak nahraj do jamu jako obvykle.

## Nox Player: zahrát web build a APK bez telefonu

[Nox Player](https://noxengine.noxgames-ai.com/s/nox-player/) (Mac a Windows, bez přihlášení) přehraje web build i APK z jamu.

- **Web build:** přetáhni ZIP do okna Nox Playeru a hra se hned spustí. Hodí se na kontrolu před nahráním.
- **APK (Mac):** přetáhni APK do Nox Playeru, spustí si vlastní Android emulátor (první start trvá asi minutu) a hru otevře. Výkon emulátoru není výkon telefonu, na ten vezmi skutečný telefon.

## Jak pustit desktop build

1. Stáhni ZIP ze stránky hry a **rozbal ho** (nespouštěj z náhledu ZIPu).
2. **Windows:** když se objeví „Systém Windows ochránil váš počítač“, klikni na **Další informace** a **Přesto spustit**.
3. **Mac:** aplikaci otevři **pravým tlačítkem a Otevřít**. Když hlásí, že je poškozená, v Terminálu spusť `xattr -dr com.apple.quarantine "/cesta/k/Hra.app"` a otevři ji znovu.

## Pomoc

Napiš do kanálu jamu nebo Davidovi a Čoudovi. Agent přes MCP jamu umí nástroj `jam_submit_guide`, který vrátí tenhle návod.
