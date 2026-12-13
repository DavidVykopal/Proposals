// Čísla do PROPOCET_K_CILI_2027.md: node tabulky.js
const P = require('./model.js');
const f = (x) => Math.round(x);
console.log('need', P.need(P.COSTS.rozpocet), P.need(P.COSTS.rovnice));
for (const [rc, sec] of [[42, 50], [30, 50], [30, 30]]) for (const lv of ['kons', 'cil']) {
  const b = P.base(lv, rc, sec); console.log('base', lv, 'RC', rc, 'S', sec, f(b.total), b.rows.map((r) => r[0].slice(0, 14) + ' ' + f(r[1])).join(' | '));
}
console.log('\nceník (měsíc vydání II..IX)');
for (const k of Object.keys(P.KINDS)) for (const lv of ['kons', 'cil'])
  console.log(k.padEnd(10), lv.padEnd(5), [2, 3, 4, 5, 6, 7, 9].map((m) => f(P.value(k, m, lv))).join(' '));
console.log('\nskladby');
for (const [key, pl] of Object.entries(P.PLANS)) {
  const cnt = pl.plan.reduce((s, p) => s + (p.kind === 'republish' ? 0 : p.count), 0);
  for (const [rc, sec] of [[42, 50], [30, 50], [30, 30]]) for (const lv of ['kons', 'cil']) {
    const b = P.base(lv, rc, sec).total, v = P.planValue(pl.plan, lv);
    const ch = ['realne', 'male'].map((s) => { const c = P.chance({ plan: pl.plan, level: lv, slips: s, rc, sector: sec, costs: P.COSTS.rozpocet }); return `${s} ${Math.round(c.p * 100)}% med ${f(c.p50 - c.need)}`; });
    const ch2 = P.chance({ plan: pl.plan, level: lv, slips: 'realne', rc, sector: sec, costs: P.COSTS.rovnice });
    console.log(key, `her ${cnt}`, `RC${rc} S${sec}`, lv, 'nová', f(v), 'celkem', f(b + v), 'rozdíl', f(b + v - P.need(P.COSTS.rozpocet)), '|', ch.join(' | '), `| náklady 1,2: ${Math.round(ch2.p * 100)}%`);
  }
}
console.log('\nmix (úroveň mezi konz. a cílovou)');
for (const [key, pl] of Object.entries(P.PLANS)) for (const [rc, sec] of [[42, 50], [30, 50], [30, 30]]) {
  const row = [];
  for (const [s, c] of [['realne', 'rozpocet'], ['male', 'rozpocet'], ['realne', 'rovnice']]) {
    const x = P.chance({ plan: pl.plan, level: 'mix', slips: s, rc, sector: sec, costs: P.COSTS[c] });
    row.push(`${s}/${c} ${Math.round(x.p * 100)}% P10 ${f(x.p10 - x.need)} med ${f(x.p50 - x.need)} P90 ${f(x.p90 - x.need)}`);
  }
  console.log(key, `RC${rc} S${sec}`, row.join(' || '));
}
