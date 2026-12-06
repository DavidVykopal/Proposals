#!/usr/bin/env python3
"""Rozpad revenue na core / core-liveops / slevové offery / seasonal liveops (Q4 2026, 1. 10. až 2. 12.).
Vstupy: NoxHub Cashflow (by_game) + BigQuery (IAP po produktech, reklamy po placementech), dotazy 5.–6. 12. 2026.
Výstup: čísla na stdout + SVG grafy do grafy/. Spuštění: python3 -I liveops_split.py"""
import re, json
from pathlib import Path
OUT = Path(__file__).resolve().parent / 'grafy'
OUT.mkdir(exist_ok=True)

CATS = ['core', 'core_liveops', 'offers', 'seasonal']
NAMES = {'core': 'Core', 'core_liveops': 'Core-liveops', 'offers': 'Slevové offery', 'seasonal': 'Seasonal liveops'}

# --- Cashflow 1. 10. až 2. 12. 2026 (USD; TNG = náš 50% podíl) ---
FIN = {  # (ads, iap)
    'Sector Defense': (127496, 51446),
    'Mecha Fortress': (38147, 12567),
    'Hexapolis': (36230 + 2670, 16187 + 1119),
    'Red Command': (165033, 39628),
}
PORTFOLIO, MANUAL_OTHER = 611784, 17259
OTHER_GAMES = PORTFOLIO - MANUAL_OTHER - sum(a + i for a, i in FIN.values())

# --- IAP po produktech. Sector a MF: jen validované nákupy Google (custom event spárovaný s SDK in_app_purchase) ---
IAP = {
'Sector Defense': dict(premium_permanent_card=14749, premium_monthly_card=5466, starter_pack_offer_1=5424, stepbystep_14=2881, battlepass_all_special_offer=2383, starter_pack_offer_2=2276, level_up_fund_premium=2238, starter_pack_offer_3=2171, stepbystep_12=2090, stepbystep_2=1570, stepbystep_4=1563, gems_4=1538, stepbystep_10=1371, permanent_card=1283, stepbystep_8=1178, battlepass_premium=1063, gems_3=1011, stepbystep_6=930, battlepass_dungeon_premium=924, battlepass=921, premium_permanent_card_sale=881, premium_daily_gifts_offer=789, gems_2=783, cardpack_offer_1=773, gemcore_offer_1=508, gems_5=486, gems_6=341, monthly_card=262, dungeon_tickets_bundle=184, gems_1=145, permanent_card_sale=30),
'Mecha Fortress': dict(premium_permanent_card=2023, premium_monthly_card=1389, battlepass_all_special_offer=722, gems_5=653, gems_3=634, gems_4=504, stepbystep_1=472, gems_2=446, battlepass_dungeon_premium=417, starter_pack_offer_06=302, level_up_fund_premium=294, premium_permanent_card_sale=275, mech_offer_void=270, premium_daily_gifts_offer=268, battlepass=254, battlepass_premium=220, starter_pack_offer_02=215, permanent_card=209, maintower_offer_1=157, battlepass_board_premium=146, elemental_pack_low_6=138, starter_pack_offer_04=120, monthly_card=108, starter_pack_offer_01=100, elemental_pack_low_4=95, starter_pack_offer_03=94, maintower_offer_2=84, board_dice_offer_3=83, hero_offer_04=75, upgradekit_offer_2=71, dungeon_tickets_bundle=71, boss_challenge_tickets_bundle=71, cardpack_offer_1=70, starter_pack_offer_05=66, stage_offer_05=65, elemental_pack_2=65, elemental_pack_1=60, gems_1=55, stage_offer_06=54, gems_6=54, upgradekit_offer_1=49, board_dice_offer_5=48, gemcore_offer_1=44, elemental_pack_low_1=44, elemental_pack_4=35, board_dice_offer_4=33, elemental_pack_low_2=32, elemental_pack_3=31, permanent_card_sale=31, elemental_pack_6=30, stage_offer_01=30, stage_offer_02=21, elemental_pack_low_5=20, stage_offer_04=16, stage_offer_03=11, elemental_pack_low_3=10),
'Hexapolis': {'hex_premium_battlepass': 2473, 'ad_tickets_large': 2145, 'battlepass_all': 1910, 'premium_battlepass_2': 1501, 'hex_battlepass': 1005, 'hero_rare': 864, 'battlepass_2': 617, 'hero_mythic': 606, 'hero_legendary': 570, 'gems_basic_5': 568, 'hero_epic': 536, 'universal_timed_offer_10': 396, 'gems_basic_4': 363, 'universal_timed_offer_100': 326, 'seasonality_offer_4': 325, 'seasonality_offer_2': 309, 'premium_battlepass_3': 307, 'seasonality_offer_1': 301, 'vip': 262, 'seasonality_offer_3': 254, 'ad_tickets_small': 249, 'gems_basic_3': 231, 'universal_timed_offer_15': 229, 'hero_ultimate': 228, 'hex_multiday_offer': 217, 'ad_tickets_medium': 192, 'universal_timed_offer_1': 191, 'universal_timed_offer_30': 182, 'universal_timed_offer_4': 165, 'universal_chapter_pack_2': 165, 'universal_timed_offer_3': 159, 'universal_timed_offer_6': 146, 'universal_chapter_pack_15': 134, 'universal_chapter_pack_4': 120, 'universal_timed_offer_0.75': 120, 'seasonality_offer_6': 119, 'battlepass_3': 118, 'universal_chapter_pack_30': 115, 'universal_timed_offer_2': 102, 'universal_chapter_pack_10': 98, 'universal_chapter_pack_20': 95, 'universal_chapter_pack_3': 91, 'gems_basic_2': 90, 'universal_chapter_pack_8': 70, 'gems_basic_1': 68, 'conversion_offer_02': 67, 'seasonality_offer_0': 59, 'universal_chapter_pack_1.50': 54, 'universal_chapter_pack_1': 52, 'universal_timed_offer_40': 42, 'universal_chapter_pack_6': 38, 'universal_chapter_pack_7.5': 35, 'universal_chapter_pack_5': 27, 'universal_chapter_pack_60': 12, 'universal_chapter_pack_40': 8},
}
# nevalidované nákupy (custom event bez SDK in_app_purchase), Google, 1. 10. až 2. 12.
FAKE = {'Sector Defense': {'gems_6': 238915, 'ostatní': 18545}, 'Mecha Fortress': {'gems_6': 5354, 'ostatní': 5958}}

# --- reklamy po placementech (rewarded + inter). Sector a MF 1. 10. až 2. 12., Hexapolis X + XI ---
ADS = {
'Sector Defense': {'SkillChoiceUnlock': 28856, 'AfterLevelDouble': 20813, 'magic_button': 17885, 'LegendarySkillCard': 12133, 'ProgressiveCardPacks': 8814, 'elite_skill_reveal_unlock': 9807, 'ShopCardPackAd': 8399, 'SkillChoiceReroll': 6097, 'RaidOffer': 3612, 'FreeCoinsPeriodic': 1343, 'QuestWatchAdsVoluntaryAd': 655, 'FreeEnergyPeriodic': 675, 'Mine_skip_generation': 687, 'LuckyDraw': 2, 'SeasonalityOfferWindow': 1},
'Mecha Fortress': {'SkillChoiceUnlock': 7634, 'magic_button': 5269, 'AfterLevelDouble': 4898, 'LegendarySkillCard': 4031, 'SkillChoiceReroll': 3892, 'elite_skill_reveal_unlock': 2538, 'LoadoutFreeCardPack': 1978, 'ShopCardPackAd': 1405, 'RaidOffer': 1260, 'FreeEnergyPeriodic': 388, 'QuestWatchAdsVoluntaryAd': 271, 'FreeCoinsPeriodic': 145, 'DiceShopFree': 100, 'ProgressiveCardPacks': 70, 'Mine_skip_generation': 119},
'Hexapolis': {'_CityCoinsForAd': 4543 + 6391, '_ReviveUnit': 1018 + 1301, '_UnitSelfHeal': 793 + 1212, '_FreeLimitedTimeOffer': 701 + 940, '_Shop_AdCornerClaim': 736 + 911, '_Chest': 689 + 865, '_CrystalWheelSpin': 650 + 861, '_MagicButton': 657 + 855, '_StageRewardBonus': 540 + 832, '_AfterLevelDoubleRew': 567 + 775, '_ShopChestBonus': 567 + 705, '_FreeDailyDealGems': 514 + 574, '_DoubleDailyRew': 377 + 470, '_RaidOffer': 369 + 503, '_CurrAdSkip': 266 + 356, '_FreeCoinsShop': 232 + 317, '_CityLvlUpRewReroll': 243 + 335, '_TimedChest': 454 + 626, '_QuestboardEntryClaim': 252 + 315, '_DoubleOffline': 89 + 123, '_building_skips': 150 + 220, '_EnergyRecharge': 32 + 46, '_ExtraTurns': 19 + 22, '_RefreshDailyDeals': 20 + 27, '_RefreshAdCorner': 16 + 20, '_QuestEntryNoReward': 15 + 18},
}
# útrata gemů 1. 10. až 2. 12. (tis. gemů, r_daily_economy; Sector zkreslený falešnými gemy)
GEM_SINKS = {'Sector Defense': {'building_upgrade': 48339, 'lucky_wheel': 32487, 'challenge': 1262, 'building_speedup': 1084, 'generator_skip': 770, 'daily_pass': 433},
             'Mecha Fortress': {'building_upgrade': 10863, 'lucky_wheel': 2478, 'challenge': 865, 'generator_skip': 356, 'building_speedup': 332, 'daily_pass': 218, 'skill_choice_elite_unlock': 205, 'progression_bonus_double': 173, 'magic_button': 83}}


def cat_iap(p):
    if re.match(r'(board_dice|battlepass_event|battlepass_board|seasonality_offer)', p): return 'seasonal'
    if p.endswith('_sale'): return 'offers'
    if re.search(r'battlepass|monthly_card|permanent_card|level_up_fund|daily_gifts|^vip$|tickets_bundle', p): return 'core_liveops'
    if re.match(r'(starter_pack|stepbystep|stage_offer|conversion_offer|universal_|hex_multiday)', p) or '_offer' in p: return 'offers'
    return 'core'


def cat_ad(c):
    if re.search(r'Seasonality|DiceShop', c): return 'seasonal'
    if re.search(r'RaidOffer|LimitedTimeOffer', c): return 'offers'
    if re.search(r'Periodic|Quest|AdCorner|DailyDeal|DailyRew|WheelSpin|FreeCoinsShop|LuckyDraw|BattlePass', c): return 'core_liveops'
    return 'core'


def shares(d, fn):
    s = {c: 0.0 for c in CATS}
    for k, v in d.items(): s[fn(k)] += v
    t = sum(s.values())
    return {c: s[c] / t for c in CATS}


R = {}
for g in ['Sector Defense', 'Mecha Fortress', 'Hexapolis']:
    fa, fi = FIN[g]
    si, sa = shares(IAP[g], cat_iap), shares(ADS[g], cat_ad)
    R[g] = dict(iap={c: fi * si[c] for c in CATS}, ads={c: fa * sa[c] for c in CATS}, si=si, sa=sa)
# Red Command: reskin staré MF, bez dat. Proxy = mix MF.
fa, fi = FIN['Red Command']
R['Red Command'] = dict(iap={c: fi * R['Mecha Fortress']['si'][c] for c in CATS}, ads={c: fa * R['Mecha Fortress']['sa'][c] for c in CATS})
R['Ostatní hry'] = dict(iap={c: 0 for c in CATS}, ads={c: (OTHER_GAMES if c == 'core' else 0) for c in CATS})
for g, r in R.items():
    r['tot'] = {c: r['iap'][c] + r['ads'][c] for c in CATS}

def pct(d):
    t = sum(d.values()); return {c: 100 * d[c] / t for c in CATS}

MEAS = ['Sector Defense', 'Mecha Fortress', 'Hexapolis']
agg = lambda games, key: {c: sum(R[g][key][c] for g in games) for c in CATS}
summary = {
    'per_game_total_pct': {g: pct(R[g]['tot']) for g in MEAS},
    'per_game_iap_pct': {g: pct(R[g]['iap']) for g in MEAS},
    'measured_total': agg(MEAS, 'tot'), 'measured_total_pct': pct(agg(MEAS, 'tot')),
    'measured_iap_pct': pct(agg(MEAS, 'iap')), 'measured_ads_pct': pct(agg(MEAS, 'ads')),
    'portfolio': agg(list(R), 'tot'), 'portfolio_pct': pct(agg(list(R), 'tot')),
    'rc_pct': pct(R['Red Command']['tot']), 'other_games': OTHER_GAMES,
}
# složení core-liveops IAP: předplatné karty / battle passy / ostatní
def cl_mix(g):
    m = {'Karty (předplatné)': 0, 'Battle passy': 0, 'Ostatní stálé': 0}
    for p, v in IAP[g].items():
        if cat_iap(p) != 'core_liveops': continue
        k = 'Karty (předplatné)' if re.search(r'card|^vip$', p) else 'Battle passy' if 'battlepass' in p else 'Ostatní stálé'
        m[k] += v
    t = sum(m.values()); return {k: 100 * v / t for k, v in m.items()}
summary['cl_mix'] = {g: cl_mix(g) for g in MEAS}
# citlivost: gemy utracené v kole štěstí, denním passu a výzvách = core-liveops
def gem_shift(g):
    s = GEM_SINKS[g]; lo = (s.get('lucky_wheel', 0) + s.get('daily_pass', 0) + s.get('challenge', 0)) / sum(s.values())
    gem_rev = sum(v for p, v in IAP[g].items() if p.startswith('gems')) / sum(IAP[g].values()) * FIN[g][1]
    return lo, gem_rev * lo
summary['gem_shift'] = {g: gem_shift(g) for g in ['Sector Defense', 'Mecha Fortress']}
lo_rev = sum(v[1] for v in summary['gem_shift'].values())
summary['measured_liveops_with_gems_pct'] = 100 * (sum(summary['measured_total'][c] for c in CATS[1:]) + lo_rev) / sum(summary['measured_total'].values())
print(json.dumps(summary, indent=1, ensure_ascii=False, default=lambda x: round(x, 1)))

# ---------------- grafy (styl rovnice_2027.py) ----------------
INK, INK2, SURF = '#191919', '#666666', '#ffffff'
COL = {'core': '#bdbdbd', 'core_liveops': '#257de0', 'offers': '#f47230', 'seasonal': '#00b894'}
fmt = lambda v: f'{v:,.0f}'.replace(',', ' ')

def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="100%" '
            f'style="max-width:{w}px;display:block;margin:6px 0 10px;font-family:inherit" role="img">{body}</svg>')

def text(x, y, s, size=12, color=INK, anchor='start', weight=400):
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}">{s}</text>'

def legend(items, x, y):
    out, cx = [], x
    for name, col in items:
        out.append(f'<rect x="{cx}" y="{y-9}" width="10" height="10" rx="2" fill="{col}"/>')
        out.append(text(cx + 14, y, name, 11, INK2)); cx += 26 + len(name) * 6.2
    return ''.join(out)

def stacked(rows, parts, w=700, label_w=150, mode='pct', right=''):
    """rows: [(label, [vals], right_label)]; mode pct = 100% pruhy, abs = společná osa."""
    bar_h, gap, top = 24, 12, 30
    mx = 100 if mode == 'pct' else max(sum(v) for _, v, _ in rows)
    scale = (w - label_w - (90 if mode == "pct" else 135)) / mx
    b = [legend(parts, label_w, 14)]
    for i, (lab, vals, rl) in enumerate(rows):
        y = top + i * (bar_h + gap); x = label_w
        b.append(text(label_w - 8, y + bar_h / 2 + 4, lab, 12, INK, 'end', 600))
        for j, v in enumerate(vals):
            ww = v * scale
            if ww <= 0.5: continue
            col = parts[j][1]
            b.append(f'<rect x="{x:.1f}" y="{y}" width="{max(ww-2,1):.1f}" height="{bar_h}" rx="3" fill="{col}"/>')
            if ww > 34:
                lbl = f'{v:.0f} %' if mode == 'pct' else fmt(v / 1000) + 'k'
                tc = INK if col in ('#bdbdbd', '#f2a600', '#00b894') else SURF
                b.append(text(x + ww / 2 - 1, y + bar_h / 2 + 4, lbl, 11, tc, 'middle', 600))
            x += ww
        if rl: b.append(text(x + 6, y + bar_h / 2 + 4, rl, 11, INK2, 'start', 600))
    return svg(w, top + len(rows) * (bar_h + gap) + 4, ''.join(b))

P = [(NAMES[c], COL[c]) for c in CATS]
lo = lambda d: sum(d[c] for c in CATS[1:])
rows = [(g, [summary['per_game_total_pct'][g][c] for c in CATS], f'liveops {lo(summary["per_game_total_pct"][g]):.0f} %') for g in MEAS]
rows.append(('Tři hry celkem', [summary['measured_total_pct'][c] for c in CATS], f'liveops {lo(summary["measured_total_pct"]):.0f} %'))
(OUT / 'rozpad-her.svg').write_text(stacked(rows, P))

rows = [(g, [summary['per_game_iap_pct'][g][c] for c in CATS], f'liveops {lo(summary["per_game_iap_pct"][g]):.0f} %') for g in MEAS]
rows.append(('IAP tří her', [summary['measured_iap_pct'][c] for c in CATS], f'liveops {lo(summary["measured_iap_pct"]):.0f} %'))
rows.append(('Reklamy tří her', [summary['measured_ads_pct'][c] for c in CATS], f'liveops {lo(summary["measured_ads_pct"]):.0f} %'))
(OUT / 'iap-vs-reklamy.svg').write_text(stacked(rows, P))

port = [(g, [R[g]['tot'][c] for c in CATS], f'{fmt(sum(R[g]["tot"].values())/1000)}k USD') for g in ['Red Command', 'Sector Defense', 'Hexapolis', 'Mecha Fortress', 'Ostatní hry']]
(OUT / 'portfolio.svg').write_text(stacked(port, P, mode='abs'))

MIXC = [('Karty (předplatné)', '#257de0'), ('Battle passy', '#f2a600'), ('Ostatní stálé', '#8fb8ec')]
rows = [(g, [summary['cl_mix'][g][k] for k, _ in MIXC], '') for g in MEAS]
(OUT / 'core-liveops-slozeni.svg').write_text(stacked(rows, MIXC))

FC = [('Validované nákupy', '#257de0'), ('Falešné gems_6', '#e5484d'), ('Ostatní nevalidované', '#f5a3a5')]
rows = []
for g in ['Sector Defense', 'Mecha Fortress']:
    ok = sum(IAP[g].values()); f = FAKE[g]
    rows.append((g, [ok, f['gems_6'], f['ostatní']], f'nevalidováno {100*(f["gems_6"]+f["ostatní"])/(ok+f["gems_6"]+f["ostatní"]):.0f} %'))
(OUT / 'podvody.svg').write_text(stacked(rows, FC, mode='abs'))
print('grafy ->', OUT)
