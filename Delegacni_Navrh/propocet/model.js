// Propočet k cíli 2027: jeden model pro dokument (node tabulky.js) i stavebnici (stavebnice.html).
// Vše v tis. USD příspěvku po UA za rok 2027. Kurz 22 Kč/USD.
// Hra jde rovnou do globálu: v měsíci vydání nic, další měsíc polovina, pak plný výkon (náběh 1 až 1,5 měsíce).
// Od výsledku se odečítá náklad vydání (UA na rozjezd, cca 0,29 mil. Kč = 13 tis. USD), republish ho nemá.
(function (root) {
  const M = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const step = (before, after, from) => M.reduce((s, m) => s + (m < from ? before : after), 0);

  const COSTS = { rozpocet: 1493, rovnice: 1205 };        // 32,85 mil. Kč / 22 (po výjezdu, Unity a Odin 350, Akimo a Hutis celí v Produkci); rovnice 1,0 + navýšení mezd 0,205
  const need = (costs) => 1000 + costs + 250;             // EBITDA + náklady + podíly vedení a pool týmu

  // Stávající hry a remaky (plan_prispevku_2027.py), konzervativně a na cílové úrovni.
  // Red Command a Sector se volí zvlášť. Oživení stažených her je krok "republish", ne základ.
  function base(level, rc, sector) {
    const k = level === 'cil';
    const sec = sector >= 35 ? [15, 25, 35].concat(Array(9).fill(sector)) : [15, 15, 15].concat(Array(9).fill(sector));
    const rows = [
      ['Red Command (náš podíl)', 12 * rc],
      ['Sector Defense (od IV)', sec.reduce((a, b) => a + b, 0)],
      ['Mecha Fortress', step(16, k ? 20 : 17.7, 3)],
      ['Hexapolis (dnešní)', step(16.6, k ? 22 : 18, 2)],
      ['Car Race a ostatní staré hry', 12 * (k ? 8 : 7) + 48],
      ['Remake Tanks Arena', step(4.4, k ? 15 : 8, 3)],
      ['Remaky AoT a merge her', step(2.7, k ? 8 : 5, 5) + step(11, k ? 22 : 16, 5)],
    ];
    return { rows, total: rows.reduce((s, r) => s + r[1], 0) };
  }

  // Ceník kroků: tis. USD měsíčně po náběhu, konzervativně / cílová úroveň (MF v létě 2026).
  const KINDS = {
    reskin: { name: 'Reskin MF', kons: 12, cil: 24, launch: 13 },
    novy: { name: 'Nový titul', kons: 6, cil: 15, launch: 13 },
    hex2: { name: 'Hexapolis 2', kons: 10, cil: 22, launch: 13 },
    spinoff: { name: 'Spinoff (Hex idle, MF)', kons: 8, cil: 16, launch: 13 },
    republish: { name: 'Republish staré hry', kons: 0.25, cil: 0.5, launch: 0 },
  };

  const months = (launch) => (launch >= 12 ? 0 : 0.5 + (12 - launch - 1)); // výdělečné měsíce v roce 2027
  const value = (kind, launch, level) => {
    const k = KINDS[kind];
    return k[level] * months(launch) - k.launch;
  };

  // Plán = seznam {kind, month, count}
  const planValue = (plan, level) => plan.reduce((s, p) => s + p.count * value(p.kind, p.month, level), 0);

  // Monte Carlo: výsledek každé hry je násobek výkonu (propadák, průměr, hit), skluzy a riziko NoxEngine.
  const SPREAD = {
    default: [[0.25, 0.25], [0.5, 1], [0.25, 1.75]],
    novy: [[0.5, 0.2], [0.35, 1], [0.15, 3.6]],
  };
  const SLIPS = {
    realne: { dist: [[0.4, 0], [0.35, 1], [0.25, 2]], engine: 0.25 },
    male: { dist: [[0.6, 0], [0.3, 1], [0.1, 2]], engine: 0.15 },
    zadne: { dist: [[1, 0]], engine: 0 },
  };
  function rng(seed) { // mulberry32, stejný výsledek v node i v prohlížeči
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const pick = (r, dist) => { let x = r(), acc = 0; for (const [p, v] of dist) { acc += p; if (x < acc) return v; } return dist[dist.length - 1][1]; };

  function chance(o) {
    const { plan, level, slips, rc, sector, costs, n = 20000, seed = 7 } = o;
    // level 'mix': úroveň studia neznáme, každý běh si ji vylosuje rovnoměrně mezi konzervativní a cílovou (pro všechny hry stejně)
    const r = rng(seed), target = need(costs), s = SLIPS[slips];
    const bk = base('kons', rc, sector).total, bc = base('cil', rc, sector).total;
    const rate = (k, u) => (level === 'mix' ? k.kons + u * (k.cil - k.kons) : k[level]);
    const totals = [];
    for (let i = 0; i < n; i++) {
      const u = level === 'mix' ? r() : level === 'cil' ? 1 : 0;
      const fail = r() < s.engine;
      let t = (bk + u * (bc - bk)) * (0.9 + 0.2 * r());
      for (const p of plan) for (let c = 0; c < p.count; c++) {
        const k = KINDS[p.kind], mult = pick(r, SPREAD[p.kind] || SPREAD.default);
        const launch = Math.min(12, p.month + pick(r, s.dist) + (fail ? 2 : 0));
        t += rate(k, u) * mult * months(launch) - k.launch;
      }
      totals.push(t);
    }
    totals.sort((x, y) => x - y);
    return { p: totals.filter((t) => t >= target).length / n, p10: totals[Math.floor(n / 10)], p50: totals[Math.floor(n / 2)], p90: totals[Math.floor(9 * n / 10)], need: target };
  }

  // Hotové skladby k porovnání
  const PLANS = {
    dnes: { name: 'A. Dnešní roadmapa (III až VI)', plan: [
      { kind: 'reskin', month: 3, count: 1 }, { kind: 'reskin', month: 4, count: 1 }, { kind: 'reskin', month: 5, count: 1 },
      { kind: 'novy', month: 3, count: 1 }, { kind: 'novy', month: 4, count: 2 }, { kind: 'novy', month: 5, count: 1 }, { kind: 'novy', month: 6, count: 2 },
      { kind: 'hex2', month: 6, count: 1 }, { kind: 'republish', month: 7, count: 5 }] },
    q1: { name: 'B. Většina v Q1 (II až V)', plan: [
      { kind: 'reskin', month: 2, count: 1 }, { kind: 'reskin', month: 3, count: 2 },
      { kind: 'novy', month: 2, count: 1 }, { kind: 'novy', month: 3, count: 2 }, { kind: 'novy', month: 4, count: 2 }, { kind: 'novy', month: 5, count: 1 },
      { kind: 'hex2', month: 5, count: 1 }, { kind: 'republish', month: 3, count: 5 }] },
    q1plus: { name: 'C. Q1 a v Q2 navíc 2 reskiny a 2 spinoffy', plan: [
      { kind: 'reskin', month: 2, count: 1 }, { kind: 'reskin', month: 3, count: 2 }, { kind: 'reskin', month: 4, count: 1 }, { kind: 'reskin', month: 5, count: 1 },
      { kind: 'novy', month: 2, count: 1 }, { kind: 'novy', month: 3, count: 2 }, { kind: 'novy', month: 4, count: 2 }, { kind: 'novy', month: 5, count: 1 },
      { kind: 'spinoff', month: 4, count: 1 }, { kind: 'spinoff', month: 6, count: 1 },
      { kind: 'hex2', month: 5, count: 1 }, { kind: 'republish', month: 3, count: 5 }, { kind: 'republish', month: 6, count: 5 }] },
  };

  // Zredukovaný rozpočet 14. 12. (rozhodnutí Davida po řádcích, rozpočet kap. 10), úspora v mil. Kč ročně.
  // pack 1 = zredukovaný rozpočet, pack 2 = navíc fixy z bloku A (rozhoduje Jirka). Variabilní složky mezd se neškrtají.
  const SAVINGS = [
    { id: 'R06', seg: 'Řízení', pack: 1, kc: 0.100, name: 'Konference vedení na polovinu', how: '200 → 100' },
    { id: 'R07', seg: 'Řízení', pack: 1, kc: 0.100, name: 'Vzdělávání vedení na polovinu', how: '200 → 100' },
    { id: 'R08', seg: 'Řízení', pack: 1, kc: 0.050, name: 'Výjezdní zasedání na polovinu', how: '100 → 50' },
    { id: 'R09', seg: 'Řízení', pack: 1, kc: 0.050, name: 'Reprezentace a dárky zrušit', how: '50 → 0' },
    { id: 'R10', seg: 'Řízení', pack: 1, kc: 0.036, name: 'Porady vedení zrušit', how: '36 → 0' },
    { id: 'R14', seg: 'Produkce', pack: 1, kc: 0.630, name: 'Rezerva na grafiky zrušit', how: 'grafika navíc až z lepšího výsledku' },
    { id: 'R15', seg: 'Produkce', pack: 1, kc: 0.175, name: 'Unity a Odin na polovinu', how: '350 → 175, předběžně, dopočítat' },
    { id: 'R17', seg: 'Produkce', pack: 1, kc: 0.104, name: 'Externí designéři na polovinu', how: '209 → 105' },
    { id: 'R18', seg: 'Produkce', pack: 1, kc: 0.088, name: 'Externí specialisté na polovinu', how: '176 → 88' },
    { id: 'R19', seg: 'Produkce', pack: 1, kc: 0.060, name: 'Školení Produkce na polovinu', how: '120 → 60' },
    { id: 'R22', seg: 'Produkce', pack: 1, kc: 0.025, name: 'Jeden interní jam místo dvou', how: '50 → 25' },
    { id: 'R23', seg: 'Produkce', pack: 1, kc: 0.020, name: 'Research a reference na polovinu', how: '40 → 20' },
    { id: 'R26', seg: 'Operations', pack: 1, kc: 0.780, name: 'Externista pro coworking a podklady zrušit', how: '780 → 0, k potvrzení' },
    { id: 'R30', seg: 'Operations', pack: 1, kc: 0.125, name: 'Tým a wellbeing na polovinu', how: '250 → 125' },
    { id: 'R32', seg: 'Operations', pack: 1, kc: 0.075, name: 'Vzdělávání a Game Access na polovinu', how: '150 → 75' },
    { id: 'R33', seg: 'Operations', pack: 1, kc: 0.060, name: 'R&D na polovinu', how: '120 → 60' },
    { id: 'R34', seg: 'Operations', pack: 1, kc: 0.075, name: 'Testovací zařízení na čtvrtinu', how: '100 → 25' },
    { id: 'R37', seg: 'Operations', pack: 1, kc: 0.015, name: 'HR a nábor na čtvrtinu', how: '20 → 5' },
    { id: 'REZ', seg: 'Celek', pack: 1, kc: 0.536, name: 'Rezervy segmentů 5 % místo 10 %', how: '808 → 272' },
    { id: 'U12', seg: 'Produkce', pack: 2, kc: 0.48, name: 'Peko a Mirek fix 140 místo 160 tis.', how: 'blok A, rozhoduje Jirka' },
    { id: 'U13', seg: 'Řízení', pack: 2, kc: 0.37, name: 'Nové fixy vedení až od dubna', how: 'blok A, rozhoduje Jirka' },
  ];
  const saved = (ids) => SAVINGS.filter((x) => ids.includes(x.id)).reduce((s, x) => s + x.kc, 0) * 1000 / 22; // tis. USD
  const pack = (n) => SAVINGS.filter((x) => x.pack <= n).map((x) => x.id);

  const api = { M, COSTS, need, SAVINGS, saved, pack, base, KINDS, months, value, planValue, chance, PLANS };
  if (typeof module !== 'undefined') module.exports = api; else root.Propocet = api;
})(this);
