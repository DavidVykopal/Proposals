#!/usr/bin/env python3
"""Plán příspěvku her 2027 (tis. USD po UA). Zdroj čísel pro PLAN_PRISPEVKU_2027.md (Delegacni_Navrh).
Spuštění: python3 -I plan_prispevku_2027.py
Dnes = hub cashflow 1. 9. až 7. 12. 2026 (3,22 měsíce), mkt_profit / měsíc.
Titul vydělává od 3. měsíce po soft launchi (jako rovnice 2027)."""

M = range(1, 13)
NEED = 1000 + 1505 + 250          # EBITDA + provozní náklady (rozpočet firmy 10. 12.) + podíly a pool
RAMP = 3


def flat(v):
    return [v] * 12


def step(before, after, from_m):
    return [before if m < from_m else after for m in M]


def title(launch, rate):
    return [rate if m >= launch + RAMP else 0 for m in M]


def scen(s):
    k = s == "cil"
    games = {
        "Red Command": flat(50 if k else 42),
        "Sector Defense": [15, 25, 35] + [55 if k else 50] * 9,
        "Mecha Fortress": step(16, 20 if k else 17.7, 3),
        "Hexapolis (dnešní)": step(16.6, 22 if k else 18, 2),
        "Car Race": flat(8 if k else 7),
        "Ostatní staré hry": flat(4),
    }
    remakes = {
        "Tanks Arena": step(4.4, 15 if k else 8, 3),
        "AoT a příbuzné": step(2.7, 8 if k else 5, 5),
        "Merge hry": step(11, 22 if k else 16, 5),
        "Oživení stažených": step(2.5, 6 if k else 4, 7),
    }
    r_rate, n_rate, h_rate = (24, 15, 22) if k else (12, 6, 10)
    r_launch = [3, 4, 4, 5, 6, 8, 9] + ([4] if k else [])
    n_launch = [2, 3, 5, 6, 8, 10] if k else [2, 4, 6, 8, 10]
    new = {
        f"Reskiny ({len(r_launch)})": [sum(x) for x in zip(*[title(l, r_rate) for l in r_launch])],
        f"Nové hry ({len(n_launch)})": [sum(x) for x in zip(*[title(l, n_rate) for l in n_launch])],
        "Hexapolis 2": title(6, h_rate),
    }
    return games, remakes, new


def q(row):
    return [round(sum(row[i:i + 3]) / 3, 1) for i in (0, 3, 6, 9)]


if __name__ == "__main__":
    print("need/yr", NEED, "need/month", round(NEED / 12, 1))
    for s in ("konz", "cil"):
        print("\n==", s)
        tot = [0] * 12
        for name, grp in zip(("Stávající", "Remaky", "Nová produkce"), scen(s)):
            sub = [0] * 12
            for g, row in grp.items():
                print(f"  {g:22s} Q {q(row)}  rok {round(sum(row))}  XII {row[-1]}")
                sub = [a + b for a, b in zip(sub, row)]
            print(f" {name:23s} Q {q(sub)}  rok {round(sum(sub))}  XII {round(sub[-1],1)}")
            tot = [a + b for a, b in zip(tot, sub)]
        print(f" CELKEM Q {q(tot)} rok {round(sum(tot))} XII {round(tot[-1],1)}  gap {round(NEED - sum(tot))}")
