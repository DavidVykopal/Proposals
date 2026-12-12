# Brief pro prezentace konce roku 2026 (pro lidi i AI agenty)

## Kontext
NOXGAMES (mobilní herní studio, Brno, ~16 lidí, 250M+ stažení) zakončuje rok 2026. Harmonogram: `../KONEC_ROKU_A_GAMEJAM.md` kapitola 2 a `../HARMONOGRAM_KONEC_ROKU_EXEC.md`. Pravidla jamu: `../PRAVIDLA_GAMEJAMU.md`.

| Deck | Soubor | Kdy | Publikum |
|---|---|---|---|
| Year review 2026 + směr 2027 + odměny | `public/year-review/index.html` | pá 18. 12. na začátku dne, pak následuje představení her | celá firma |
| Výsledky GameJamu | `public/vysledky-gamejamu/index.html`, data ve `vysledky.js` | pá 18. 12. po 2 až 3 hodinách hraní | celá firma |
| State of AI | `public/state-of-ai/index.html` | den přednášek út 8. 12. 10:00 až 11:30 (program dne je slajd 2) | celá firma |
| SharedBackend + NoxEngine | `public/sgb-noxengine/index.html` | den přednášek út 8. 12. | celá firma |
| Jak to děláme (ukázky workflow, část naživo) | `public/ukazky/index.html` | den přednášek út 8. 12. 13:00 | celá firma |
| GameJam | `public/gamejam/index.html` | ceremonie 7. 12. a start jamu 8. 12. | celá firma |

## Technika (povinné)
- Každý deck je jeden soubor HTML vycházející z `public/_template.html`: stage 1920×1080, sdílené `/assets/deck.css` + `/assets/deck.js` (absolutní cesty), `window.DECK.parts` = části v horní liště, `data-part` a `data-who` na každém slajdu (`david`, `martin` = DJ, `jirka`, `kuba`, `czode` = Čoud, `team`). Klávesy: šipky, N poznámky, F fullscreen.
- Vizuální svět = deck `../../Strategie_Produkce/strategie-2027-prezentace.html` (navy a cyan, Montserrat nadpisy, Inter text). Projdi ho a použij třídy z `deck.css` (agenda, tl, split/hero-n, branches, facts, rows, pill, lesson, cols, pie, photos, video, rm, dec, gates...). Vlastní CSS jen do `<style>` v decku, s prefixem názvu decku, nic neměň v `assets/`.
- Každý slajd má `<aside class="notes">` s poznámkami řečníka (co říct, 2 až 4 věty).
- Obrázky a videa ukládej do `public/<deck>/` vedle index.html; žádné hotlinky na cizí obrázky. Textové odkazy na zdroje jsou v pořádku.
- Grafy jako inline SVG nebo CSS (třídy `cols`, `hbar`, `pie`), žádné JS knihovny.
- Ověření: `python3 -m http.server 8790 -d public` (z adresáře `prezentace/`, na pozadí), headless Chrome screenshot `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --window-size=1920,1080 --screenshot=<scratch>.png "http://127.0.0.1:8790/<deck>/#<n>"` pro každý slajd, zkontroluj přetečení textu a překryvy, oprav, pak **server zabij** a temp soubory smaž. Nic nedeployuj a necommituj.

## Obsah a jazyk
- Čeština, tykání celé firmě, krátké věty, slajd = jedna myšlenka. Žádné pomlčky (em-dash) v textu, žádné emoji. Čísla jen z citovaných zdrojů; co nevíš, označ jako `[doplnit]` a vypiš v reportu.
- Fakta značky: NOXGAMES (vždy velkými, jedním slovem), Brno, 250M+ stažení, franšíza Puppet 100M+.
- Lidé: Jirka (CEO), David V. (produkce, autor), DJ = Martin B. (operations), Kuba (marketing), Mirek a Peko (spoluzakladatelé), Čoud = Jan Š. (senior Unity dev, autor nápadu NoxEngine), Milan, Aldy (David B.), Karel, Akimo (Martin V.), Kubík / Hutis (Jakub H.), Richi, Ruda, Ondra, David C.
- Design: přečti `~/.claude/skills/impeccable/reference/craft-floor.md` a drž se ho (žádné karty v kartách, žádné ikonky nad každým nadpisem, šedý text na barvě, gradient text).
