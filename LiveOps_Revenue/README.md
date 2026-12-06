# LiveOps revenue split (Q4 2026)

Rozpad revenue na core / core-liveops / slevové offery / seasonal liveops pro exekutivu.

- `liveops_split.py` — vstupní čísla (Cashflow + BigQuery, dotazy 5.–6. 12. 2026), mapování produktů a placementů do kategorií, grafy do `grafy/`. `python3 -I liveops_split.py`
- `LIVEOPS_REVENUE_EXEC.md` — zdroj PDF. Render: `python3 -I ../Konec_Roku_2026/render_exec.py "$PWD/LIVEOPS_REVENUE_EXEC.md" "$PWD/liveops-revenue-exec"` (kopie PDF do ~/Downloads).

Gotchas pro další běh:
- Živé hry nákupy nevalidují (plán 2027). Sector a MF IAP = `t_monetization` `monetization_purchase` bez restored, bez účtů s falešným `gems_6` (vyřazujeme všechny jejich nákupy). Párování s SDK `in_app_purchase` (prefix `std_` Sector, `mf_` MF) slouží jen jako důkaz podvodu, ne jako filtr: SDK událost se ztrácí i u legitních nákupů.
- `gems_6` je od X/2026 cíl podvodných nákupů (upravený klient), `r_daily_monetization` je proto nadsazená.
- Hexapolis: `Events.Currency_events` (product_id, price_usd; -1 = selhaná konverze). `Ads_events` za víc než měsíc přetéká limit 100 MB, dotazovat po měsících.
- Red Command (`tng`) nemá BigQuery; mix je proxy podle MF.
