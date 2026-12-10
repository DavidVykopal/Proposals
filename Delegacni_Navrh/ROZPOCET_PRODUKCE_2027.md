# Rozpočet Produkce 2027 · návrh Davida k výjezdu 10. 12. 2026

> Doplňuje blok D v `PRIPRAVA_2026-12-10.md`. Ročně v mil. Kč, kurz 22 Kč za USD. Mzdy jsou konečné: 6,34 je celý náklad na lidi, nic navíc. Ostatní položky jsou odhady k ověření v Q1. Dokument je zároveň vzor pro rozpočty ostatních segmentů: struktura, pravidla čerpání a checklist v kapitole 5 se dají převzít.

## 1. Shrnutí

- **Celkem 15,37 mil. Kč:** mzdy 12,70, z toho tým 6,34 (konečné) a Peko a Mirek 6,36 (každý fix 160 a variabilní 105 tis. měsíčně při 100 %, od 10. 12. v Produkci), a ostatní náklady 2,67 (cca 121 tis. USD) včetně 10 % rezervy. Od 10. 12. včetně licencí Unity a vývojářských nástrojů (0,47), které podle rozpočtu Operations (K2) nese Produkce.
- **Proti prvnímu návrhu:** ostatní náklady rostou z cca 0,08 na 2,67 mil. Kč. První návrh měl oceněné jen assety a research, zbytek byl „k doplnění“. Největší položky jsou rezerva na vlastní grafiky (0,63) a AI kredity nad rámec subscription (0,32).
- **Změny podle Davida 7. 12.:** nákup assetů zdvojnásoben na 300 USD měsíčně. Přidán rozpočet na AI špičky (jam, experimenty, B2B): kredity, API a dočasné účty Claude nad rámec subscription, které platí Operations. Přidána práce na zakázku (externí designéři a specialisté). Outsourcing grafiky nebude, díru v grafice kryje AI pipeline a rezerva na vlastní grafiky.

## 2. Rozpočet po položkách

| Položka | Ročně | Jak spočteno | Stav |
|---|---|---|---|
| **Mzdy týmu Produkce** | **6,34** | při 100 % plnění, fixy 5,85, dnes 5,19; přemostění Q1, systém od Q2; celý náklad, nic navíc | konečné |
| **Mzdy Peko a Mirek** | **6,36** | 2 × (fix 160 + variabilní 105) tis. měsíčně při 100 %, při 50 % plnění 5,10 | nové 10. 12. |
| **Rezerva na 1 až 2 grafiky** | **0,63** | horní hranice z 0,38 až 0,63; jen při potřebě, kryje díru v grafice cca 10 ČM spolu s AI pipeline | z prvního návrhu, místo outsourcingu |
| Externí designéři na zakázku | 0,21 | review game designu a monetizace u gate 5 titulů (5 × 30 h × 50 USD) plus 40 h ad hoc | nové |
| Externí specialisté | 0,18 | zvuk nad rámec Artlistu, animace, UI polish, cca 8 tis. USD | nové |
| Nákup assetů | 0,08 | **300 USD měsíčně** (dříve 150), asset packy s komerční licencí | zdvojnásobeno |
| Research a reference | 0,04 | 150 USD měsíčně, hry, nástroje, předplatné na zkoušku | beze změny |
| **AI kredity nad rámec subscription** | **0,32** | 14,7 tis. USD, rozpad v tabulce níže | nové |
| Provoz SGB a NoxEngine | 0,05 | Cloudflare a servery při live ops ve všech hrách, cca 200 USD měsíčně | potvrzeno: herní backend nese Produkce |
| **Licence Unity a vývojářské nástroje** | **0,47** | Unity, ODIN a dev tools 39 tis. měsíčně, vývojářské účty v obchodech | převzato z Operations (K2) 10. 12. |
| Testovací zařízení | 0,10 | 4 starší Androidy, 2 starší iPhony, 1 tablet, plus cloudová farma zařízení | nové |
| Playtesty | 0,08 | 5 titulů × 15 testerů × 50 USD, odměny lokálním testerům | nové |
| Lokalizace | 0,07 | AI překlad plus kontrola rodilým mluvčím, 5 titulů × 600 USD | nové |
| Školení a konference | 0,12 | kurzy produktového myšlení pro leady, 1 až 2 konference | nové |
| Placené tryouty kandidátů | 0,03 | testovací úkoly při náboru do Produkce | nové |
| Interní jamy | 0,05 | 2 ročně, ceny 18 tis. plus asset packy 50 USD na tým | nové |
| **Rezerva 10 %** | **0,24** | z ne-mzdových položek, protože jsou to odhady | upřesněno z 5 až 10 % |
| **Celkem** | **15,37** | z toho mzdy 12,70 a ostatní náklady 2,67 | |

**AI kredity nad rámec subscription (0,32 mil. Kč):**

| Část | USD ročně | K čemu |
|---|---|---|
| Průběžné dobíjení a API | 4 800 | 400 USD měsíčně: Higgsfield nad balík, API agentů, Replicate, OpenRouter |
| AI výroba assetů pro tituly | 3 000 | 5 titulů × 600 USD: 3D modely, video, sprite sheety, na kterých stojí úspora 40 % artu |
| Špičky | 4 500 | 3 akce × 1 500 USD: jam, experimenty, B2B sprint (extra účty Claude na měsíc, kredity) |
| Dočasné seaty | 2 400 | 12 seat-měsíců × 200 USD: noví lidé před nástupem do subscription, externisté, B2B tým |

**Grafika bez outsourcingu:** díru cca 10 ČM kryje AI pipeline (Higgsfield na koncepty, 2D a 3D, grafik dělá art direction a čištění) a rezerva na vlastní grafiky. Rezerva se čerpá jen tehdy, když kontrola koncem března na reskinu #1 ukáže, že AI nestačí. Do celku je započtená horní hranice 0,63.

## 3. Kritika rozpočtu: co bylo nízko nebo chybělo

| # | Nález | Riziko | Návrh |
|---|---|---|---|
| K1 | Díra v grafice cca 10 ČM bez outsourcingu stojí na AI pipeline a rezervě na grafiky | když AI úsporu nedá, padá titul #5 nebo reskin | rezerva 0,63 v celku, kontrola na skutečných ČM reskinu #1 koncem března; při nedostatku titul #5 mění na reskin #4 |
| K2 | Práce na zakázku nebyla nikde: externí designéři, zvuk, animace | ad hoc nákupy bez krytí | 0,39 mil. Kč, cílené na gate titulů, ne dlouhodobá kapacita (viz vyhodnocení externích designérů) |
| K3 | AI kredity počítaly jen se subscription | jam, experimenty a B2B už letos vyžadovaly extra účty a kredity; bez outsourcingu nese AI i díru v grafice | samostatná řádka 0,32 mil. Kč s pravidlem čerpání (kap. 4) |
| K4 | Úspora 40 % artu z AI pipeline předpokládá kredity na 3D a video, které nejsou v balíku zdarma | úspora se nekoná, díra v grafice roste | v AI řádce 3 tis. USD na tituly; po reskinu #1 přepočítat |
| K5 | Rozpočet je v USD, náklady částečně taky | posun kurzu o 2 Kč mění ne-mzdové náklady o cca 10 % | počítá se v rezervě, ověřit při čtvrtletní kontrole |
| K6 | Provoz SGB a NoxEngine roste s live ops ve všech hrách | nikdo ho nemá v rozpočtu | 0,05 mil. Kč v Produkci, nebo převést do Operations |
| K7 | Rise of a Nation a další B2B: extra kredity, účty a práce na zakázku | B2B náklady by se míchaly s vlastními hrami | B2B náklady jdou do nákladů projektu a hradí se z dealu, ne z tohoto rozpočtu |
| K8 | Hexapolis 2 s externím týmem | v rozpočtu není | samostatná investice po gate, mimo rozpočet segmentu |

**K ověření u ostatních segmentů (Produkce předpokládá, že to nesou jinde):**

- **Operations:** subscriptions včetně seatů pro nové lidi a zdražení, licence Unity a dalších nástrojů, vývojářské účty v obchodech, hardware lidí (počítače, build Mac, CI).
- **Marketing:** UA na 5 soft launchů a rereleasy ve stropu UA, CPI testy včetně her z jamu v lednu, store kreativy a trailery.
- **Řízení:** pool týmu 5 % zisku a bonusy, pokud nejsou v mzdách „při 100 %“.

## 4. Pravidla čerpání

- **Do 500 USD na položku** rozhoduje David v rámci schválené řádky. Nad 500 USD a všechno mimo řádky schvaluje Jirka.
- **AI špičky:** před akcí (jam, experiment, B2B sprint) se určí strop a vlastník. Dočasné účty se po akci ruší, nevyčerpané peníze zůstávají v řádce.
- **B2B:** každý extra nákup na B2B se eviduje na projekt a přefakturuje nebo započte do marže dealu.
- **Rezerva na grafiky:** nábor jen po kontrole konec března, schvaluje Jirka.
- **Práce na zakázku:** vždy s odhadem hodin a výstupem předem, schvaluje David do limitu.
- **Rezerva:** čerpá se jen se souhlasem Jirky. Co zbude, nepřechází do dalšího roku automaticky.
- **Kontrola:** čtvrtletně skutečnost proti rozpočtu, první velká kontrola konec března po reskinu #1.

## 5. Checklist pro rozpočet segmentu

Na co nezapomenout, ať nic nechybí. Každý vedoucí může projít tento seznam proti svému návrhu.

- **Lidé:** mzdy dnes a při 100 % jako celý náklad, nábor a nástupy během roku, placené tryouty.
- **Externí kapacita:** práce na zakázku, konzultanti, freelanceři na špičky.
- **Nástroje a AI:** co je v subscription, co jde nad rámec (kredity, API, dočasné účty), růst počtu lidí.
- **Obsah a licence:** assety, hudba, fonty, stock, licence s komerčním použitím.
- **Provoz a infrastruktura:** servery, cloud, zařízení na testování, hardware.
- **Kvalita:** playtesty, lokalizace, QA.
- **Rozvoj lidí:** školení, konference, interní akce (jamy, workshopy).
- **Projekty mimo běžný provoz:** B2B dealy (náklady na projekt), investice po gate (mimo segment).
- **Rizika:** kurz USD, rezerva 5 až 10 % z ne-mzdových položek, pravidla čerpání a kdo schvaluje.
- **Rozhraní:** co předpokládám, že nese jiný segment, napsat výslovně a ověřit.
