/* Employee Attrition: one page in the same places, sizes and colours as the original Power BI report. Data: the public IBM HR practice set. */
(function () {
  'use strict';
  const n36 = (t) => parseInt(t, 36), D = DATA.dict;
  const emp = DATA.emp.split(';').map((l) => { const [d, g, b, a, s, at, m, c, q] = l.split(','); return { Department: D.dept[n36(d)], Gender: D.gender[n36(g)], Band: D.band[n36(b)], Age: n36(a), Salary: n36(s), left: at === 'Y' ? 1 : 0, 'Marital Status': D.ms[n36(m)], c: c.split('').map(Number), s: q.split('').map(Number) }; });
  const PINK = '#F3B4DC', BLUE = '#41A4FF', SKY = '#A0D1FF', INK = '#091250', CARD = { box: '#fff', r: 22, bd: '1px solid #e6e6e6', sh: '3px 6px 14px rgba(0,0,0,.09)', ts: 25, tw: 700, tf: 'var(--din)', tc: '#252423' };
  const COL = { HR: '#414FB1', 'R&D': '#A0A7D8', Sales: SKY, Divorced: '#414FB1', Married: '#A0A7D8', Single: SKY }, mean = (g, k, j) => (g.length ? g.reduce((n, r) => n + r[k][j], 0) / g.length : 0), two = (v) => v.toFixed(2);
  Report.start({
    title: 'Employee Attrition', size: [1800, 1000], main: 'emp', data: { emp }, home: 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/employee-attrition',
    hint: 'Switch between department and marital status, or click any bar or ring part.',
    pages: [{ name: 'Page 1', v: ({ S, rows, sum, avg, group }) => { const d = rows('emp'), F = S.opt.by || 'Department', K = F === 'Department' ? D.dept : D.ms, turn = (g) => (g.length ? sum(g, 'left') / g.length : 0), pc = (v) => (100 * v).toFixed(2) + '%'; return [
      ['cols', 24, 12, 844, 324, { ...CARD, t: 'Number of Employees by Age Group, Male vs Female', mode: 'pct', pl: 1, legend: D.gender, lgs: 17, c: [PINK, BLUE], lab: 1, fs: 18, xs: 17, xw: 700, lfmt: pc, fmt: String, lbg: 1, axis: { y: false }, gap: 0.77, f: 'Band', d: () => { const r = rows('emp', 'Band'); return ['Under 25', '25 - 34', '35 - 44', '45 - 54', 'Over 55'].map((b) => { const g = r.filter((x) => x.Band === b); return { k: b, v: D.gender.map((q) => g.filter((x) => x.Gender === q).length) }; }); } }],
      ['refcard', 884, 12, 556, 324, { ...CARD, ls: 20, vs: 52, vc: INK, st: 'flex-direction:row;align-items:center;', items: () => [{ l: 'Average of Age', v: d.length ? avg(d, 'Age').toFixed(2) : '-' }, { l: 'Average Salary', v: d.length ? (avg(d, 'Salary') / 1e3).toFixed(2) + 'K' : '-' }] }],
      ['refcard', 1456, 12, 328, 324, { ...CARD, ls: 20, vs: 52, vc: INK, jc: 'flex-start', pad: '34px 12px 12px', rb: '#EBF6FF', rp: '22px 20px 60px', rs: 17, ri: 'font-style:italic;', items: () => [{ st: 'padding:0 20px 22px;', l: 'Employee Numbers', v: d.length, refs: [['Current Employees', d.length - sum(d, 'left'), '#0B5CA8'], ['Ex Employees', sum(d, 'left'), '#E5405A'], ['Turnover Ratio', pc(turn(d))]] }] }],
      ['tiles', 24, 356, 1088, 62, { key: 'by', items: ['Department', 'Marital Status'], on: '#666', off: '#fff', bc: '#8a8886', r: 31, gap: 8, ts: 16, b: 1 }],
      ['donut', 24, 442, 478, 538, { ...CARD, t: 'Turnover Ratio by ' + F, lg: 'top', lgs: 19, fs: 17, fw: 700, lp: 96, cm: COL, c: Object.values(COL), fmt: (v, p) => `${pc(v)}\n(${pc(p)})`, tfmt: (v) => pc(v) + ' of them left', f: F, d: () => group(rows('emp', F), F, turn) }],
      ['bars', 516, 442, 596, 538, { ...CARD, t: 'Satisfaction by Type and ' + F, ts: 24, legend: K, lgs: 19, c: K.map((k) => COL[k]), lb: '#EAEAEA', fs: 17, fw: 700, ks: 18, kw: 700, lw: 252, rp: 70, gap: 0.76, fmt: two, d: () => { const r = rows('emp'); return DATA.sat.map((t, j) => ({ k: t, v: K.map((q) => mean(r.filter((x) => x[F] === q), 's', j)) })).sort((a, b) => b.v[2] - a.v[2]); } }],
      ['bars', 1142, 356, 642, 624, { ...CARD, t: 'Average Employee Score by Category and Gender', ts: 24, legend: D.gender, lgs: 19, c: [PINK, BLUE], lb: '#EAEAEA', fs: 18, fw: 700, ks: 19, kw: 700, lw: 212, rp: 70, gap: 0.76, fmt: two, d: () => { const r = rows('emp'); return DATA.cat.map((t, j) => ({ k: t, v: D.gender.map((q) => mean(r.filter((x) => x.Gender === q), 'c', j)) })).sort((a, b) => b.v[0] - a.v[0]); } }]
    ]; } }]
  });
})();
