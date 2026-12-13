// Úspory a šance: node uspory.js
const P = require('./model.js');
for (const n of [1, 2, 3]) { const ids = P.pack(n); console.log('balík', n, ids.length, 'kc', P.SAVINGS.filter(x => ids.includes(x.id)).reduce((s, x) => s + x.kc, 0).toFixed(2), 'usd', Math.round(P.saved(ids)), 'náklady', Math.round(P.COSTS.rozpocet - P.saved(ids)), 'potřeba', Math.round(P.need(P.COSTS.rozpocet - P.saved(ids)))); }
for (const [k, pl] of Object.entries(P.PLANS)) {
  const row = [0, 1, 2, 3].map((n) => { const c = P.chance({ plan: pl.plan, level: 'mix', slips: 'realne', rc: 30, sector: 50, costs: P.COSTS.rozpocet - (n ? P.saved(P.pack(n)) : 0) }); return `${Math.round(c.p * 100)}% (${Math.round(c.p50 - c.need)})`; });
  console.log(k, row.join(' | '));
}
