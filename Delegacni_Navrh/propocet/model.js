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
    republish: { name: 'Republish staré hry', kons: 1.5, cil: 3, launch: 0 },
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

  // Návrhy úspor provozních nákladů, mil. Kč ročně (rozpočet po výjezdu). Balík: 1 lehký, 2 střední, 3 velký.
  const SAVINGS = [
    { id: 'U1', seg: 'Řízení', pack: 1, kc: 0.18, name: 'Petr kvartálně místo měsíčně', how: '4 × 22 tis. místo 12 × 22 tis.' },
    { id: 'U2', seg: 'Řízení', pack: 1, kc: 0.10, name: 'Konference vedení 2 ročně místo 4', how: '2 × 50 tis.' },
    { id: 'U3', seg: 'Řízení', pack: 1, kc: 0.10, name: 'Vzdělávání vedení 25 tis. na člověka', how: 'místo 50 tis.' },
    { id: 'U4', seg: 'Produkce', pack: 1, kc: 0.32, name: 'Druhý grafik jen při potřebě po kontrole v březnu', how: 'rozpočtovat jen prvního' },
    { id: 'U5', seg: 'Produkce', pack: 1, kc: 0.19, name: 'Externí designéři a specialisté na polovinu', how: 'review u gate interně a s AI' },
    { id: 'U6', seg: 'Produkce', pack: 1, kc: 0.06, name: 'Školení a konference Produkce na polovinu', how: '60 tis.' },
    { id: 'U7', seg: 'Operations', pack: 1, kc: 0.17, name: 'Přechod na Mac a AI hub odložit podle výsledků', how: 'nákup až po pololetí, z výsledku' },
    { id: 'U8', seg: 'Operations', pack: 1, kc: 0.11, name: 'Tým, wellbeing a R&D o 30 % méně', how: 'z 0,37' },
    { id: 'U9', seg: 'Celek', pack: 1, kc: 0.40, name: 'Jedna centrální rezerva 5 % místo 10 % v každém segmentu', how: 'čerpání přes Jirku' },
    { id: 'U10', seg: 'Operations', pack: 2, kc: 0.48, name: 'Externista pro coworking a podklady bez navýšení', how: 'dnešní rozsah' },
    { id: 'U11', seg: 'Operations', pack: 2, kc: 0.30, name: 'Kanceláře: menší prostor nebo podnájem části', how: 'odhad 20 %, DJ prověří' },
    { id: 'U12', seg: 'Produkce', pack: 2, kc: 0.48, name: 'Peko a Mirek fix 140 místo 160 tis.', how: 'jako v rovnici 2027' },
    { id: 'U13', seg: 'Řízení', pack: 2, kc: 0.37, name: 'Nové fixy vedení až od dubna', how: 'Q1 na dnešních fixech, po kontrole' },
    { id: 'U14', seg: 'Řízení a Produkce', pack: 3, kc: 5.38, name: 'Variabilní vedení a rady tří jen z výsledku nad cílem', how: 'vedení 2,86 a Peko s Mirkem 2,52; podle výjezdu je variabilní v základu nula' },
  ];
  const saved = (ids) => SAVINGS.filter((x) => ids.includes(x.id)).reduce((s, x) => s + x.kc, 0) * 1000 / 22; // tis. USD
  const pack = (n) => SAVINGS.filter((x) => x.pack <= n).map((x) => x.id);

  const api = { M, COSTS, need, SAVINGS, saved, pack, base, KINDS, months, value, planValue, chance, PLANS };
  if (typeof module !== 'undefined') module.exports = api; else root.Propocet = api;
})(this);
