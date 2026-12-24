/* Financial Analysis: the page, sizes and colours of the original Power BI report. Every code, truck and amount here is made up by this script. */
(function () {
  'use strict';
  const r = Report.rng(4127), FEES = [['Border fee', 'TRUCKING', 'Expense'], ['Genset revenue', 'GENSET', 'Revenue'], ['Official receipts', 'OFFICIAL RECEIPT', 'Expense'], ['Other revenue', 'TRUCKING', 'Revenue'], ['Subcontractor cost', 'TRUCKING', 'Expense'], ['Transport revenue', 'TRUCKING', 'Revenue']], TRUCKS = ['T1', 'T2', 'T3', 'T4', 'T5', 'Other'], fees = [];
  for (let i = 0; i < 16; i++) FEES.forEach(([fee, cat, ft], fi) => TRUCKS.forEach((t) => {
    const p = r(), amt = p < 0.34 ? 0 : Math.round((ft === 'Revenue' ? r.int(9, 48) : r.int(4, 30)) * (cat === 'GENSET' ? 90 : 640) + r() * 90) + r.int(0, 99) / 100, s = r(), kind = amt === 0 ? 'Missing in ERP' : s < 0.72 ? 'Match' : s < 0.82 ? 'Mismatch' : s < 0.93 ? 'Missing in ERP' : 'Missing in Cloud';
    const row = (Type, a) => fees.push({ 'Job code': 'DEMO-IN-' + (1042 + i * 17), Fee: fee, fi, Truck: t, Type, amt: a, 'Matching Amount': kind, 'Matching Trucks': kind === 'Mismatch' ? 'Match' : kind, 'Fees Type': ft, Category: cat });
    if (kind !== 'Missing in Cloud') row('Cloud', amt); if (kind !== 'Missing in ERP') row('ERP', kind === 'Mismatch' ? Math.round(amt * (0.82 + r() * 0.3) * 100) / 100 : amt);
  }));
  const G = { box: '#F2F4F4', r: 30, bd: '1px solid #B3B3B3', sh: '6px 8px 10px rgba(0,0,0,.32)' }, CL = '#3257A8', ERP = '#37A794', TY = ['Cloud', 'ERP'], K = (v) => (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.round(v / 1e3) + 'K'), n2 = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sl = (y, l, f) => ['slicer', 15, y, 250, 71, { ...G, l, f, ls: 15, is: 14, pad: '10px 16px 0' }];
  Report.start({
    title: 'Financial Analysis Dashboard', size: [1800, 900], main: 'fees', data: { fees }, order: { Truck: TRUCKS }, home: 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/logistics-fees-analysis',
    hint: 'All codes and amounts are made up. Filter by match status, or click a bar.', init: (S) => { S.f['Job code'] = ['DEMO-IN-1042']; },
    pages: [{ name: 'Main Report', v: ({ rows, sum, uniq }) => {
      const bar = (y, h, f, t, lw) => ['bars', 1128, y, 630, h, { ...G, t, ts: 17, tw: 400, tf: 'var(--din)', ta: 'left', tp: '9px 14px 2px', legend: TY, lgs: 14, c: [CL, ERP], lb: '#D9D9D9', fs: 13, fw: 700, ks: 13, lw, rp: 78, gap: 0.77, fmt: K, f, d: () => { const d = rows('fees', f); return uniq(d.map((x) => x[f])).map((k) => ({ k, v: TY.map((q) => sum(d.filter((x) => x[f] === k && x.Type === q), 'amt')) })).sort((a, b) => b.v[0] - a.v[0]); } }];
      return [
        ['html', 17, 15, 1764, 77, { ...G, st: 'display:flex;align-items:center;padding:0 16px;overflow:hidden', html: () => '<b style="font-size:32px;color:#ad5129">Financial Analysis Dashboard</b>' }],
        ['shape', 291, 116, 809, 755, G],
        ['table', 306, 130, 779, 727, { box: '#fff', group: 3, rows: () => rows('fees').slice().sort((a, b) => a['Job code'].localeCompare(b['Job code']) || a.fi - b.fi || TRUCKS.indexOf(a.Truck) - TRUCKS.indexOf(b.Truck) || a.Type.localeCompare(b.Type)).map((x, i) => ({ ...x, i })), cols: [['Job code', 104, 'Job code', () => 'text-align:center;'], ['Fee', 160, 'Fee', () => 'text-align:center;'], ['Truck', 84, 'Truck', () => 'text-align:center;font-weight:600;'], ['Type', 66, 'Type', () => 'text-align:center;font-weight:600;'], ['Actual Amount', 112, (x) => n2(x.amt), () => 'text-align:center;font-weight:600;'], ['Amount Matching', 126, 'Matching Amount', () => 'text-align:center;font-weight:600;'], ['Trucks Matching', 122, 'Matching Trucks', (v, x) => `text-align:center;background:${x.i % 2 ? '#5879B9' : '#A9BCDD'};`]], hb: '#fff', hc: '#252423', hl: '#c8c6c4', bc: '#252423', grid: '#e8e8e8', fs: 13.5 }],
        sl(173, 'Truck', 'Truck'), sl(259, 'Matching Trucks', 'Matching Trucks'), sl(343, 'Matching Amount', 'Matching Amount'), sl(427, 'Type', 'Type'), sl(518, 'Job code', 'Job code'), sl(605, 'Fees Type', 'Fees Type'), sl(691, 'Category', 'Category'),
        bar(116, 333, 'Category', 'Sum of Actual Amount by Category and Type', 128), bar(477, 392, 'Fees Type', 'Sum of Actual Amount by Fees Type and Type', 78)
      ]; } }]
  });
})();
