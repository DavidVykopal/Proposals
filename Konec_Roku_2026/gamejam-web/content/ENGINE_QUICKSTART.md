# NoxEngine: rychlý start pro GameJam

NoxEngine je náš engine v Rustu postavený pro AI agenty. Každá akce v enginu je příkaz (je jich přes 170) a agent v Claude Code je volá přes MCP stejně, jako ty klikáš v editoru. Obsah hry (jednotky, ekonomika, balanc) je v JSON datech, která se načtou hned za běhu. Vzhled je skin ve složce.

## 1. Co potřebuješ

- Mac (Windows a Linux jdou, ale na jamu je ověřený Mac).
- `git`, `rustup` (toolchain si engine stáhne sám podle `rust-toolchain.toml`) a Claude Code (`claude`), přihlášený.
- Přístup k repu `github.com/NoxgamesStudio/NoxEngine` (řekni si Davidovi nebo Čoudovi).
- Blender jen tehdy, když chceš generovat 3D modely přes pipeline enginu.

## 2. Stažení a první spuštění

```
git clone https://github.com/NoxgamesStudio/NoxEngine.git
cd NoxEngine
./run.sh              # zahraj si Warcamp (první build trvá asi 3 minuty)
./run.sh nox          # postaví nástroj nox a editor
```

## 3. Vlastní hra

```
target/nox/nox new moje_hra                 # složka s hrou, která hned běží (šablona hello_sim)
target/nox/nox run moje_hra --editor        # editor ve stylu Unity: Play, hierarchie, inspektor
target/nox/nox test moje_hra                # testy a scénáře hry
```

Můžeš začít i z existující ukázky: zkopíruj `samples/hexapolis`, `samples/sector_defense`, `samples/warcamp`, `samples/doodle_defense` nebo některou merge hru a uprav ji. V jednostránce pak napiš, co je nové.

## 4. Claude Code a MCP enginu

Spusť hru nebo editor a v jiném terminálu:

```
claude mcp add --transport http noxengine http://127.0.0.1:27500/mcp
```

Nová hra z `nox new` poslouchá na portu **27500**, Warcamp na 27530. Port je v `game.json` hry (`mcp_port`). Agent pak vidí přesně to, co hráč (screenshoty), kliká v UI, mění data, spouští simulace bitev a měří výkon. Pro agenty je hlavní dokumentace **Agent guide** (tady na webu v sekci Engine, nebo `docs/AGENT_GUIDE.md` v repu).

## 5. MCP webu jamu

Na webu jamu v **Profilu** si vygeneruj token a přidej druhý MCP server:

```
claude mcp add --transport http gamejam https://nox-gamejam.studio-0b0.workers.dev/mcp --header "Authorization: Bearer <tvůj token>"
```

Agent pak umí číst pravidla, témata a tuhle dokumentaci, založit projekt nebo se přidat do týmu, vyplnit jednostránku a nahrát build.

## 6. Web build a odevzdání

```
target/nox/nox build web moje_hra --target dev --serve   # statický web v moje_hra/.nox/web
cd moje_hra/.nox/web && zip -r ../../build.zip . && cd -
```

ZIP nahraj na webu jamu v **Můj projekt**, nebo ho nech nahrát agenta přes MCP (`get_build_upload_url` vrátí adresu pro `curl`). Web build rozbalí a hra jde hrát v prohlížeči v galerii.

## 7. Tipy

- Hratelnost drž v datech (`data/*.json`), ne v kódu. Agent i ty to měníš bez buildu.
- Reskin = nová složka ve `skins/`. Hodí se pro téma reskinů MF-branch.
- Determinismus a PvP relay jsou hotové, ale na jam stačí hra proti botům.
- Když si nevíš rady, napiš Davidovi nebo Čoudovi. Živý web s buildy a videi: https://noxengine.studio-0b0.workers.dev
