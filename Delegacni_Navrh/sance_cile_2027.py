#!/usr/bin/env python3
"""Šance na cíl 2027 při roadmapě deseti her do června (Monte Carlo, tis. USD příspěvku po UA).
Spuštění: python3 -I sance_cile_2027.py
Navazuje na plan_prispevku_2027.py: stejné stávající hry a remaky, titul vydělává od 3. měsíce po soft launchi.
Potřeba = EBITDA 1 000 + náklady podle rozpočtu po výjezdu (33,31 mil. Kč / 22) + podíly a pool 250.
Rozdělení výsledků titulů a zpoždění jsou předpoklady (viz PRED), ne data."""
import random

N = 20000
NEED = 1000 + round(33307 / 22) + 250
RAMP = 3
M = range(1, 13)

# roadmapa deseti her (měsíc soft launche)
RESKINS = [3, 4, 5]
NEW = [3, 4, 4, 5, 6, 6]
HEX2 = [6]

PRED = {
    # (pravděpodobnost, tis. USD měsíčně po náběhu)
    "reskin": [(0.2, 3), (0.5, 12), (0.3, 26)],
    "new": [(0.5, 1), (0.35, 6), (0.15, 32)],
    "hex2": [(0.3, 5), (0.5, 12), (0.2, 30)],
    "slip": [(0.4, 0), (0.35, 1), (0.25, 2)],          # zpoždění jednoho vydání v měsících
    "engine_fail": 0.25,                                # NoxEngine neprojde gate 31. 1.: vše v něm +2 měsíce
    "rc": [(0.5, 30), (0.35, 42), (0.15, 50)],          # Red Command, náš podíl
    "sector": [(0.25, 15), (0.35, 30), (0.4, 50)],      # Sector od dubna
}


def pick(dist):
    r, acc = random.random(), 0
    for p, v in dist:
        acc += p
        if r < acc:
            return v
    return dist[-1][1]


def title(launch, rate):
    return sum(rate for m in M if m >= launch + RAMP)


def step(before, after, from_m):
    return sum(before if m < from_m else after for m in M)


def base(rc, sector):
    sec = [15, 25, 35] + [sector] * 9 if sector >= 35 else [15] * 3 + [sector] * 9
    noise = lambda v: v * random.uniform(0.85, 1.1)
    old = 12 * rc + sum(sec) + noise(step(16, 17.7, 3) + step(16.6, 18, 2) + 84 + 48)
    remakes = noise(step(4.4, 8, 3) + step(2.7, 5, 5) + step(11, 16, 5) + step(2.5, 4, 7))
    return old + remakes


def run(shift=0, extra_reskins=(), extra_new=()):
    hits, totals = 0, []
    for _ in range(N):
        fail = random.random() < PRED["engine_fail"]
        delay = lambda: pick(PRED["slip"]) + (2 if fail else 0)
        new = 0
        for kind, lst in (("reskin", RESKINS + list(extra_reskins)), ("new", NEW + list(extra_new)), ("hex2", HEX2)):
            for l in lst:
                new += title(max(2, l - shift) + delay(), pick(PRED[kind]))
        t = base(pick(PRED["rc"]), pick(PRED["sector"])) + new
        totals.append(t)
        hits += t >= NEED
    totals.sort()
    return hits / N, totals[N // 10], totals[N // 2], totals[9 * N // 10]


def show(label, r):
    p, p10, p50, p90 = r
    print(f"{label:48s} šance {p:5.0%}  medián {p50:5.0f} ({p50 - NEED:+5.0f})  P10 {p10:5.0f}  P90 {p90:5.0f}")


OPTIM = {
    "reskin": [(0.1, 5), (0.4, 15), (0.5, 30)],
    "new": [(0.35, 2), (0.4, 8), (0.25, 35)],
    "hex2": [(0.2, 8), (0.5, 15), (0.3, 30)],
    "slip": [(0.6, 0), (0.3, 1), (0.1, 2)],
    "engine_fail": 0.15,
    "rc": [(0.4, 30), (0.4, 42), (0.2, 50)],
    "sector": [(0.15, 15), (0.35, 30), (0.5, 50)],
}
REAL = dict(PRED)

if __name__ == "__main__":
    print("potřeba", NEED)
    for name, cal in (("REALISTICKY", REAL), ("CÍLOVÁ ÚROVEŇ (MF v létě)", OPTIM)):
        PRED.clear(); PRED.update(cal)
        print("\n==", name)
        for shift in (0, 1):
            for k, ex in enumerate([(), (4,), (4, 5), (4, 5, 6), (4, 4, 5, 6), (4, 4, 5, 5, 6, 6), (3, 4, 4, 5, 5, 6, 6, 6)]):
                random.seed(7)
                show(f"{'o měsíc dřív, ' if shift else ''}+{len(ex)} reskinů", run(shift=shift, extra_reskins=ex))
        random.seed(7)
        show("+4 nové tituly (V, V, VI, VI)", run(extra_new=(5, 5, 6, 6)))
        for key, val in (("engine_fail", 0), ("sector", [(1.0, 50)]), ("rc", [(1.0, 42)])):
            old = PRED[key]; PRED[key] = val; random.seed(7)
            show(f"jen {key} = {val}", run()); PRED[key] = old
