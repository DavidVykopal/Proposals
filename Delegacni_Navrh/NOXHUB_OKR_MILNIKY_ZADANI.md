# Zadání pro NoxHub: cíle s projekcí k datu a skrytá období cílů

> Zadání pro implementačního agenta. Repo `~/Documents/Projects/NoxHub`, aplikace `apps/hub` (Next.js + Supabase), modul Cíle (`/okrs`). Sepsáno 4. 12. 2026 podle stavu kódu na commitu `1f42d08b`. Obchodní logika je v `_PROPOSALS/Delegacni_Navrh/PRIPRAVA_2026-12-10.md`, kapitola 3 „Systém milníků“. Termín: použitelné do 15. 1. 2027, kdy se zapisují OKR 2027. Část B (skrytá období) má přednost, protože cíle H1 a Q1 2027 se začnou vyplňovat hned po výjezdu 10. 12.

## 0. Jak modul funguje dnes (ověřeno v kódu)

| Co | Kde | Poznámka |
|---|---|---|
| Hierarchie | `goal_periods` → `goal_categories` → `goals` → `goal_tiers` (+ přiřazení lidí) | typy v `apps/hub/src/types/goals.ts` |
| Typ období | `goal_periods.type`: `quarterly`, `half_yearly`, `yearly`; sloupce `quarter`, `half`, `start_date`, `end_date`, `is_active`, `is_archived` | |
| Cíl | jedna hladina `target_value`, tři tiery Bronze/Silver/Gold (`goal_tiers.target_value`), `current_value` ručně nebo ze syncu | žádný časový průběh |
| Sync hodnot | `src/app/api/goals/sync/route.ts` + cron `api/goals/sync/cron` → `runGoalsSync` | počítá `current_value` z Cashflow (`data_source_type = 'cashflow_api'`) |
| Vazba Q na H a rok | `components/goals/ParentPeriodGoals.tsx`, `findParentPeriods()` | jen prezentační, podle dat; v DB vazba není |
| Kdo smí editovat | SQL `public.can_edit_goals()` (poslední verze v `supabase/migrations/20260421000008_admin_as_flag.sql`): `is_admin`, role `founder`/`executive`, custom role `founder`/`executive`/`admin`; v UI `GoalsDashboard.tsx:80` `canEdit = isAdmin \|\| isFounder \|\| isExecutive` | tohle je naše „exekutivní úroveň“ |
| Kdo smí číst | RLS `goal_periods_select`, `goal_categories_select`, `goals_select` = `USING (true)` pro každého přihlášeného (`20260225_add_target_value_and_fix_seed.sql:114-116`) | |
| Skrytí období | `PeriodTabs.tsx`: `periods.filter(p => p.is_active \|\| isEditMode)` | **jen vizuální.** Neaktivní období dál čte mobilní app (`apps/mobile/src/lib/goals-api.ts` stahuje všechno), AMA ho indexuje (`tools/ama-worker/src/knowledge/sources-hub.ts:174`, čte `goals` bez filtru), a při splnění tieru odchází notifikace (`20260414000014_notify_on_goal_completion.sql`, `20260927140000_goal_notifications_silent_outside_period.sql`) |

---

## Část A · Cíle s projekcí k datu (milníky)

### Co chceme

- U číselného cíle nebude jen jedna hladina na celé období. Cíl dostane **projekci po měsících**: kolik čekáme k danému datu. Příklad: kumulativní profit 2027 = 30, 60, 105, 180 … 1 250k USD k poslednímu dni každého měsíce.
- **Stav cíle = skutečnost proti projekci k dnešku:** zelená ≥ 100 %, oranžová 80 až 99 %, červená < 80 %.
- Každý bod projekce může mít **událost**, která ho vysvětluje (např. „reskin #1 soft launch“).
- **Cíl roku se nemění, projekce se reviduje** jednou za kvartál. Původní projekce musí zůstat vidět vedle revidované.
- Cíle kvartálu a pololetí mají **cílovou hodnotu odvozenou z projekce ročního cíle** (Q1 = bod projekce k 31. 3.). Projekci zapíšeme jednou a Q a H z ní dostanou cílovou hodnotu samy.

### Datový model (nová migrace)

1. **`goals`, nové sloupce:**
   - `tracking_mode text not null default 'final' check (tracking_mode in ('final','projection'))`. `final` = dnešní chování, `projection` = stav proti projekci.
   - `interpolation text not null default 'linear' check (interpolation in ('linear','step'))`:
     - `linear` pro spojité veličiny (profit, výnosy): očekávaná hodnota k dnešku se lineárně interpoluje mezi body;
     - `step` pro počty událostí (soft launche, hry na store): platí poslední dosažený bod.
   - `direction text not null default 'higher_better' check (direction in ('higher_better','lower_better'))`. U `lower_better` (např. CPI) se poměr počítá obráceně: `expected / actual`.
   - `status_green numeric not null default 1.0`, `status_amber numeric not null default 0.8`: prahy jako poměr, ať jdou upravit u jednotlivého cíle.
   - `parent_goal_id uuid null references goals(id) on delete set null` a `target_from_parent boolean not null default false`. Když je `true`, `target_value` se dopočítá jako očekávaná hodnota rodiče k `end_date` období, do kterého cíl patří (viz níže).
2. **Nová tabulka `goal_checkpoints`** (body projekce):
   - `id uuid pk`, `goal_id uuid not null references goals(id) on delete cascade`, `checkpoint_date date not null`.
   - `expected_value numeric not null`: aktuální, revidovaná projekce.
   - `original_value numeric not null`: projekce při zveřejnění. Při revizi se nemění.
   - `event_label text null`, `revised_at timestamptz null`, `revised_by uuid null`, `revision_note text null`.
   - `unique (goal_id, checkpoint_date)`.
3. **Nová tabulka `goal_value_snapshots`** (historie skutečnosti pro graf a zpětné vyhodnocení):
   - `goal_id uuid not null references goals(id) on delete cascade`, `snapshot_date date not null`, `value numeric not null`, `source text` (`sync` / `manual`), `primary key (goal_id, snapshot_date)`.
   - Zapisuje se upsertem při každém syncu a při ručním uložení `current_value` (jeden řádek na den, poslední vyhrává).
4. **RLS:** čtení obou tabulek se řídí viditelností období (Část B), zápis přes `public.can_edit_goals()`. Snapshoty ze syncu zapisuje service role.

### Výpočet (jedna sdílená funkce, ne kopie v UI)

- Do `packages/core` (nebo `apps/hub/src/lib/goals/projection.ts`) přidat čistou funkci `expectedAt(checkpoints, date, interpolation, periodStart, startValue = 0)`:
  - Před prvním bodem se interpoluje od `startValue` k `periodStart`.
  - Po posledním bodě vrací poslední hodnotu.
  - U `step` vrací poslední bod s datem ≤ `date`.
- `goalStatus(goal, checkpoints, today)` vrátí `{ expected, actual, ratio, status: 'green' | 'amber' | 'red' | 'none' }`.
  - `none` znamená cíl bez bodů nebo s `tracking_mode = 'final'`.
  - Před prvním bodem s `expected = 0` vrací `green`, aby se nedělilo nulou.
- Stejnou funkci musí použít web, mobil, dashboard widget i AMA. Unit testy na:
  - lineární interpolaci;
  - step;
  - `lower_better`;
  - datum před prvním bodem a po posledním;
  - nulovou očekávanou hodnotu.
- **Odvozený cíl Q/H:** když `target_from_parent = true`, při uložení rodiče nebo jeho bodů se přepočítá `target_value` u dětí (`expectedAt(parent, child_period.end_date)`). Tiery dítěte zůstávají v procentech jeho cílové hodnoty, výchozí Bronze 80 %, Silver 100 %, Gold 120 %. Implementace: trigger, nebo server action volaná po uložení. Hlavně ať to nejde obejít editací z mobilu.
- **Pozor na sémantiku `current_value`:** u projekce kumulativní veličiny musí sync vracet kumulativní hodnotu od začátku období. U profitu tedy `period = 'ytd'`, ne `month`. Editor má varovat, když je `tracking_mode = 'projection'`, zdroj je `cashflow_api` a perioda je `day`, `7d_avg` nebo `30d_avg`.

### UI

- **`EditGoalDialog.tsx`, nová sekce „Projekce (milníky)“** (jen pro `tracking_mode = 'projection'`):
  - tabulka měsíců období s polem očekávané hodnoty a polem události;
  - tlačítko „Rozložit rovnoměrně do cíle“;
  - vložení 12 hodnot ze schránky (řádek z tabulky nebo Sheetu oddělený taby nebo mezerami);
  - přepínač linear/step, směr a prahy.
- **Revize:** po zveřejnění období (Část B) se `original_value` zamkne. Změna `expected_value` vyžaduje poznámku k revizi. `target_value` ročního cíle po zveřejnění mění jen admin.
- **`GoalCard.tsx`:**
  - barevný štítek stavu a řádek „Očekáváno k dnešku 375k · skutečnost 342k · 91 %“;
  - malý graf se třemi čarami: původní projekce přerušovaně, revidovaná projekce plně, skutečnost ze snapshotů;
  - události jako body na ose s tooltipem.
- **Přehled období:** souhrn „X zelených · Y oranžových · Z červených“. Filtr „jen červené“ na poradu: vysvětlení se chce jen u červených.
- **`OkrProgressWidget.tsx`** na dashboardu a **mobil** (`apps/mobile/src/app/okr.tsx`, `lib/goals-api.ts`) ukazují stejný stav. Mobil může bez grafu.
- **AMA** (`sources-hub.ts`): do indexovaného textu cíle přidat očekávanou hodnotu k dnešku, stav a nejbližší další bod s událostí. AMA pak odpoví na otázku „jak jsme na tom s profitem proti plánu“.

### Data k otestování (nezakládat do produkce před schválením 10. 12.)

Hlavní projekce z `PRIPRAVA_2026-12-10.md`, kap. 3: kumulativní profit 2027 v tisících USD k poslednímu dni měsíce, `linear`:

| I | II | III | IV | V | VI | VII | VIII | IX | X | XI | XII |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 30 | 60 | 105 | 180 | 270 | 375 | 500 | 635 | 780 | 930 | 1 085 | 1 250 |

Kontrola odvození: Q1 cíl 105, H1 375, Q3 (k 30. 9.) 780.

Druhý testovací cíl je typu `step`: soft launche kumulativně 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 5.

---

## Část B · Období cílů viditelná jen exekutivě, dokud nejsou hotová

### Co chceme

- Exekutiva založí záložku H1 2027 a Q1 2027 a postupně ji vyplňuje. Ostatní lidé záložku ani její cíle **nevidí nikde**: ve webu, v mobilu, v AMA, v notifikacích ani na dashboardu.
- Až je hotovo, jedno tlačítko **„Zveřejnit“** ukáže celé období všem najednou, s jednou notifikací pro celou firmu.

### Datový model a RLS (nová migrace)

1. **`goal_periods`, nové sloupce:**
   - `visibility text not null default 'published' check (visibility in ('draft','published'))`;
   - `published_at timestamptz null`, `published_by uuid null`.
   - Existující období zůstanou `published`, aby se nic dnes viditelného neschovalo.
   - Nepřetěžovat `is_active`. Ten dál znamená „aktuální období“.
2. **Helper:** `public.goal_period_visible(p_period_id uuid) returns boolean`, `STABLE SECURITY DEFINER`, `search_path` pevně nastavený. Vrací `true`, když je období `published`, nebo když platí `public.can_edit_goals()`. Kvůli rychlosti a rekurzi ještě `goal_visible(p_goal_id)` přes kategorii.
3. **Přepsat SELECT politiky** (`DROP POLICY` + `CREATE POLICY`, ve stylu dosavadních migrací):
   - `goal_periods`: `USING (public.goal_period_visible(id))`;
   - `goal_categories`: `USING (public.goal_period_visible(period_id))`;
   - `goals`, `goal_tiers`, tabulka přiřazení lidí ke cílům, `goal_checkpoints`, `goal_value_snapshots`: přes `goal_visible(goal_id)`.
   - Zápisové politiky zůstávají na `can_edit_goals()`.
4. **Kód se service role obchází RLS, musí filtrovat sám:**
   - `tools/ama-worker/src/knowledge/sources-hub.ts`: indexovat jen cíle z období `published`. Při zveřejnění období spustit přeindexování (existuje fronta `knowledge_dirty_queue`, migrace `20260907110000`).
   - Notifikační triggery na splnění tieru a cíle: u období `draft` mlčet. Rozšířit podmínku z `20260927140000_goal_notifications_silent_outside_period.sql`.
   - Webhooky (`api/goals/webhook`, Discord): pro `draft` neodesílat.
   - `api/goals/bonus-spoiler`: zkontrolovat, že nepočítá s cíli z draftu.
   - Sync (`runGoalsSync`) **počítá i draft**, ať jsou hodnoty při zveřejnění hotové, ale nesmí kvůli tomu vyvolat notifikaci.
   - Ověřit, jakým klientem čte mobil (`apps/mobile/src/lib/db.ts`). S tokenem uživatele to vyřeší RLS. Kdyby šel přes service klíč, filtrovat ručně.

### UI

- **`EditPeriodDialog.tsx`:** nové období má výchozí stav **Koncept**, když ho zakládá exekutiva. Přepínač Koncept / Zveřejněno.
- **`PeriodTabs.tsx`:** u draftu štítek „Koncept · vidí jen exekutiva“ a ikona zámku. Běžný uživatel draft nedostane z API vůbec, filtr v UI je jen pro pohodlí.
- **Tlačítko „Zveřejnit“** (jen `canEdit`) otevře potvrzení s kontrolou úplnosti. Kontrola jen varuje, neblokuje:
  - cíle bez vlastníka;
  - cíle v režimu projekce bez bodů;
  - prázdné kategorie;
  - cíle bez cílové hodnoty.
  Po potvrzení se nastaví `visibility = 'published'`, `published_at` a `published_by`, `original_value = expected_value` u všech bodů období a odejde **jedna** notifikace všem: „Cíle Q1 2027 jsou zveřejněné“ s odkazem.
- **Vrátit do konceptu** smí jen admin. Notifikace se nevrací.
- **„Duplikovat období“** (`useGoals.ts`, kolem ř. 747 dnes nastavuje `is_active: true`) má kopii zakládat jako koncept.

### Akceptační testy

1. Běžný uživatel (bez admin, founder a executive) přes REST `select * from goal_periods/goals/goal_tiers/goal_checkpoints` nedostane žádný řádek z draft období. Exekutiva ho dostane.
2. Mobilní app běžného uživatele draft nezobrazí.
3. AMA na dotaz na cíle draftu nic nenajde. Po zveřejnění najde do jednoho cyklu indexace.
4. Splnění tieru v draftu nepošle notifikaci ani webhook.
5. Zveřejnění pošle právě jednu notifikaci a období se objeví všem bez reloadu (realtime na `goal_periods` už existuje v `useGoals.ts:118`).
6. Existující období 2026 jsou po migraci dál viditelná všem.
7. Unit testy projekce z Části A a odvození Q1 = 105, H1 = 375 z testovacích dat.

## Pořadí prací

1. **Část B** (migrace, RLS, filtry service role, Zveřejnit). Potřebujeme ji hned po 10. 12.
2. **Část A, datový model a výpočet:** `goal_checkpoints`, sdílená funkce, stav na kartě.
3. **Část A, editor, snapshoty a graf;** pak odvozené cíle Q a H, mobil a AMA.

Migrace se aplikují před nasazením kódu. Jak se v hubu nasazuje, je v README nebo CLAUDE.md v repu NoxHub.
