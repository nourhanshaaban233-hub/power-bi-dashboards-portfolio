/* Logistics fees, enhanced. One page, standard Power BI visuals only. Every code, truck and amount is made up here, from the same seed as before. */
{
  theme({ brand: '#B5541C', deep: '#4A220B', second: '#EBC3A9', ink: '#4A220B', tint: '#FBEEE5' });
  const r = rng(4127), FEES = [['Border fee', 'TRUCKING', 'Expense'], ['Genset revenue', 'GENSET', 'Revenue'], ['Official receipts', 'OFFICIAL RECEIPT', 'Expense'], ['Other revenue', 'TRUCKING', 'Revenue'], ['Subcontractor cost', 'TRUCKING', 'Expense'], ['Transport revenue', 'TRUCKING', 'Revenue']], TRUCKS = ['T1', 'T2', 'T3', 'T4', 'T5', 'Other'], fees = [];
  for (let i = 0; i < 16; i++) FEES.forEach(([fee, cat, ft], fi) => TRUCKS.forEach((t) => {
    const p = r(), amt = p < 0.34 ? 0 : Math.round((ft === 'Revenue' ? r.int(9, 48) : r.int(4, 30)) * (cat === 'GENSET' ? 90 : 640) + r() * 90) + r.int(0, 99) / 100, s = r(), kind = amt === 0 ? 'Missing in ERP' : s < 0.72 ? 'Match' : s < 0.82 ? 'Mismatch' : s < 0.93 ? 'Missing in ERP' : 'Missing in Cloud';
    const row = (Type, a) => fees.push({ Job: 'DEMO-IN-' + (1042 + i * 17), Fee: fee, fi, Truck: t, Type, amt: a, Amount: kind, Trucks: kind === 'Mismatch' ? 'Match' : kind, Fees: ft, Category: cat });
    if (kind !== 'Missing in Cloud') row('Cloud', amt); if (kind !== 'Missing in ERP') row('ERP', kind === 'Mismatch' ? Math.round(amt * (0.82 + r() * 0.3) * 100) / 100 : amt);
  }));
  const TY = ['Cloud', 'ERP'], TC = ['#B5541C', '#4B6B82'], ST = ['Match', 'Mismatch', 'Missing in ERP', 'Missing in Cloud'], SC = ['#4B6B82', COL.bad, '#E0A030', '#C9B8AC'], SK = { Match: 'done', Mismatch: 'bad', 'Missing in ERP': 'warn', 'Missing in Cloud': 'warn' }, n2 = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const view = () => {
    const d = rows(fees), of = (a, t) => sum(a.filter((x) => x.Type === t), 'amt'), c = of(d, 'Cloud'), e = of(d, 'ERP'), ok = d.filter((x) => x.Amount === 'Match').length, pair = (f) => groups(rows(fees, f), f).map((q) => ({ n: q.n, v: TY.map((t) => of(q.a, t)), tip: `${q.n}\nCloud ${n2(of(q.a, 'Cloud'))}\nERP ${n2(of(q.a, 'ERP'))}\nDifference ${n2(of(q.a, 'Cloud') - of(q.a, 'ERP'))}` })).sort((x, y) => y.v[0] - x.v[0]);
    return { title: 'Fee Reconciliation', say: d.length ? `Cloud and ERP differ by ${n2(Math.abs(c - e))}. ${d.length - ok} of ${d.length} lines need a check.` : 'No fee matches this selection.',
      body: page('150px 1fr 1fr 1fr', at(1, 9, 1, 1, cards([[M(c), 'Cloud amount'], [M(e), 'ERP amount'], [M(Math.abs(c - e)), 'Difference', '', COL.bad], [d.length, 'Fee lines'], [ok, 'Matched lines'], [d.length - ok, 'Lines to check', '', COL.bad]], 3)),
        at(10, 5, 1, 1, viz('Match rate', gauge(of100(ok, d.length), 100, 0, pct, 226, 112))),
        at(15, 10, 1, 1, viz('Lines by amount matching', donut(ST.map((s, i) => ({ n: s, v: rows(fees, 'Amount').filter((x) => x.Amount === s).length, c: SC[i] })), { w: 480, h: 112, f: 'Amount', fmt: String, lg: 122 }))),
        at(1, 15, 2, 3, viz('Fee lines', table('fee', d.slice().sort((a, b) => a.Job.localeCompare(b.Job) || a.fi - b.fi || TRUCKS.indexOf(a.Truck) - TRUCKS.indexOf(b.Truck) || a.Type.localeCompare(b.Type)), [col('Job code', 'Job'), col('Fee', 'Fee'), col('Truck', 'Truck'), col('Type', 'Type'), { t: 'Actual amount', w: '130px', s: (x) => x.amt, h: (x) => dbar(x.amt, 32000, n2(x.amt)) }, col('Amount matching', 'Amount', { h: (x) => mark(SK[x.Amount], x.Amount) }), col('Trucks matching', 'Trucks', { h: (x) => mark(SK[x.Trucks], x.Trucks) })]).replace('<table', '<table class="nw"'))),
        at(16, 9, 2, 1, viz('Actual amount by category', hbar(pair('Category'), { f: 'Category', names: TY, cs: TC, fmt: M, w: 430, h: 128, lw: 122 }))),
        at(16, 9, 3, 1, viz('Actual amount by fees type', hbar(pair('Fees'), { f: 'Fees', names: TY, cs: TC, fmt: M, w: 430, h: 128, lw: 122 }))),
        at(16, 9, 4, 1, viz('Actual amount by fee', hbar(pair('Fee'), { f: 'Fee', names: TY, cs: TC, fmt: M, w: 430, h: 128, lw: 122 })))) };
  };
  const L = '<path d="M1.500 4.500h9v8h-9zM10.500 7.500h3l2.500 2.500v2.500h-5.500"/><circle cx="5" cy="13" r="1.500"/><circle cx="13" cy="13" r="1.500"/>';
  start({ title: 'Logistics fees', logo: L, hint: 'All codes and amounts are made up. Use the filter button, or click a chart.', link: 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/logistics-fees-analysis', source: [fees], order: { Truck: TRUCKS, Amount: ST, Trucks: ST }, init: (s) => { s.f.Job = ['DEMO-IN-1042']; },
    panel: [['Matching', [['Amount', 'Matching amount'], ['Trucks', 'Matching trucks'], ['Type', 'Type']]], ['Fee', [['Job', 'Job code'], ['Fee', 'Fee'], ['Fees', 'Fees type'], ['Category', 'Category'], ['Truck', 'Truck']]]], pages: [{ name: 'Fee Reconciliation', icon: L, view }] });
}
