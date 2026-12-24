/* Departmental checklist, enhanced. Four pages, standard Power BI visuals only. */
{
  theme({ brand: '#007F8F', deep: '#05484C', second: '#A9CFD2', ink: '#0B3F44', tint: '#E3F0F0' });
  const { audits, acts, checks, feedback, MONTHS, CATS, AUD } = DATA, RED = '#C2362B', AMBER = '#D98A0B', CC = ['#007F8F', '#8FB4E8', '#7D63B0'], ST = ['Not done', 'Partly done', 'Done'], SC = [RED, AMBER, COL.a], SK = { 'Not done': 'bad', 'Partly done': 'warn', Done: 'done' };
  const three = (a) => CATS.map((c) => avg(a.filter((x) => x.Category === c), 'score')), by3 = (tb, f) => groups(rows(tb, f), f).map((q) => ({ n: q.n, v: three(q.a), s: avg(q.a, 'score'), tip: `${q.n}\nAverage ${pct(avg(q.a, 'score'))}\n${CATS.map((c, i) => `${c}: ${pct(three(q.a)[i])}`).join('\n')}` })).sort((x, y) => y.s - x.s);
  const nwt = (t, w) => t.replace('<table', `<table class="nw"${w ? ` style="min-width:${w}px"` : ''}`);
  const items = () => {
    const d = rows(acts), kinds = ['Weekly check', 'Monthly check'];
    return {
      title: 'Activity Catalogue', say: `${many(d.length, 'activity').replace('activitys', 'activities')} that every department is checked against.`,
      body: page('190px 1fr', at(1, 6, 1, 1, cards([[d.length, 'Activities'], [d.filter((x) => x.Active === 'Yes').length, 'Active'], [d.filter((x) => x.Kind === kinds[0]).length, 'Weekly checks'], [d.filter((x) => x.Kind === kinds[1]).length, 'Monthly checks']], 2)),
        at(7, 7, 1, 1, viz('Activities by area', donut(CATS.map((c, i) => ({ n: c, v: rows(acts, 'Category').filter((x) => x.Category === c).length, c: CC[i] })), { w: 330, h: 150, f: 'Category', fmt: String, lg: 116 }))),
        at(14, 11, 1, 1, viz('Activities by process', cols(groups(rows(acts, 'Process'), 'Process').map((q) => ({ n: q.n, v: kinds.map((k) => q.a.filter((x) => x.Kind === k).length), tip: `${q.n}\n${kinds.map((k) => `${k}s: ${q.a.filter((x) => x.Kind === k).length}`).join('\n')}` })), { w: 526, h: 150, f: 'Process', names: kinds.map((k) => k.replace('check', 'checks')), cs: [COL.a, COL.soft], fmt: String, int: 1, stack: 1 }))),
        at(1, 24, 2, 1, viz('Activities list', table('act', d, [col('Area', 'Category'), col('Process', 'Process'), col('Activity', 'Activity'), col('Activity category', 'Kind'), col('Active', 'Active', { h: (x) => (x.Active === 'Yes' ? mark('done', 'Yes') : mark('none', 'No')) })]))))
    };
  };
  const overall = () => {
    const d = rows(audits), ok = d.filter((x) => x.Status === 'Completed').length, dep = by3(audits, 'Department'), low = dep[dep.length - 1], c3 = three(rows(audits, 'Category'));
    return {
      title: 'Performance Overview', say: d.length ? `The average score is ${pct(avg(d, 'score'))}. ${esc(low.n)} has the lowest score (${pct(low.s)}).` : 'No audit matches this selection.',
      body: page('150px 1fr 1fr', at(1, 8, 1, 1, cards([[pct(avg(d, 'score')), 'Average score'], [d.length, 'Audits'], [ok, 'Completed'], [d.length - ok, 'Not completed', '', RED]], 2)),
        at(9, 4, 1, 1, viz('Average score', gauge(avg(d, 'score'), 100, 0, pct))), at(13, 4, 1, 1, viz('Audits completed', gauge(of100(ok, d.length), 100, 0, pct))),
        at(17, 8, 1, 1, viz('Score by area', hbar(CATS.map((c, i) => ({ n: c, v: [c3[i]], c: CC[i], tip: `${c}\nAverage score ${pct(c3[i])}` })), { f: 'Category', names: ['Score'], cs: [COL.a], fmt: pct, max: 100, w: 380, h: 112, lw: 112 }))),
        at(1, 8, 2, 2, viz('Score by department', hbar(dep, { f: 'Department', names: CATS, cs: CC, fmt: pct, max: 100, w: 380, h: 440, lw: 118 }))),
        at(9, 8, 2, 1, viz('Score by auditor', cols(by3(audits, 'Auditor'), { w: 380, h: 200, f: 'Auditor', names: CATS, cs: CC, fmt: pct }))),
        at(17, 8, 2, 1, viz('Monthly score', lines(MONTHS.map((m) => ({ n: m, v: three(rows(audits, 'Month').filter((x) => x.Month === m)) })), { w: 380, h: 200, f: 'Month', names: CATS, cs: CC, fmt: pct, min: 40, max: 100 }))),
        at(9, 16, 3, 1, viz('Audits, lowest score first', nwt(table('aud', d.slice().sort((a, b) => a.score - b.score), [col('Department', 'Department'), col('Auditor', 'Auditor'), col('Month', 'Month', { s: (x) => MONTHS.indexOf(x.Month) }), col('Area', 'Category'), col('Process', 'Process'), col('Level', 'Level'), col('Sample', 'sample', { c: 'r' }), col('Coverage', 'cover', { c: 'r', s: (x) => parseInt(x.cover) }), col('Completion', 'Status', { h: (x) => mark(x.Status === 'Completed' ? 'done' : 'bad', x.Status) }), { t: 'Score', w: '86px', s: (x) => x.score, h: (x) => dbar(x.score, 100, x.score + '%') }]), 860))))
    };
  };
  const advice = () => {
    const d = rows(feedback), top = tally(d, 'text')[0];
    return {
      title: 'Feedback and Actions', say: top ? `${many(d.length, 'feedback item')}. The most frequent advice: ${esc(top.n)}` : 'No feedback matches this selection.',
      body: page('200px 1fr', at(1, 4, 1, 1, cards([[d.length, 'Feedback items'], [uniq(d.map((x) => x.smo)).length, 'SMO members'], [uniq(d.map((x) => x.cc)).length, 'CC managers']], 1)),
        at(5, 6, 1, 1, viz('Feedback by area', donut(CATS.map((c, i) => ({ n: c, v: rows(feedback, 'Category').filter((x) => x.Category === c).length, c: CC[i] })), { w: 280, h: 160, f: 'Category', fmt: String, lg: 112, np: 1 }))),
        at(11, 6, 1, 1, viz('Feedback by month', cols(MONTHS.map((m) => { const v = rows(feedback, 'Month').filter((x) => x.Month === m).length; return { n: m, v: [v], tip: `${m}: ${v}` }; }), { w: 280, h: 160, f: 'Month', names: ['Feedback'], cs: [COL.a], fmt: String, int: 1 }))),
        at(17, 8, 1, 1, viz('Feedback by SMO member', hbar(tally(rows(feedback, 'smo'), 'smo'), { f: 'smo', names: ['Feedback'], cs: [COL.a], fmt: count, w: 380, h: 160, lw: 96 }))),
        at(1, 24, 2, 1, viz('Monthly feedback', table('fb', d, [col('Month', 'Month', { s: (x) => MONTHS.indexOf(x.Month) }), col('Area', 'Category'), col('Feedback details', 'text'), col('SMO member', 'smo'), col('CC manager', 'cc'), col('Due date', 'due', { s: (x) => { const [m, q] = x.due.split('/'); return m * 40 + +q; } })]))))
    };
  };
  const monthly = () => {
    const d = rows(checks), c = (a) => ST.map((s) => a.filter((x) => x.Status === s).length), t = c(d);
    return {
      title: 'Monthly Compliance', say: d.length ? `${t[0]} of ${many(d.length, 'check')} are not done, and ${t[1]} are partly done.` : 'No check matches this selection.',
      body: page('210px 1fr', at(1, 6, 1, 1, cards([[d.length, 'Checks'], [t[2], 'Done'], [t[1], 'Partly done', '', '#8A5A00'], [t[0], 'Not done', '', RED]], 2)),
        at(7, 5, 1, 1, viz('Checks done', gauge(of100(t[2], d.length), 100, 0, pct, 226, 170))),
        at(12, 13, 1, 1, viz('Checks by department and status', cols(groups(rows(checks, 'Department'), 'Department').map((q) => ({ n: q.n, v: c(q.a).reverse(), tip: `${q.n}\n${ST.map((s, i) => `${s}: ${c(q.a)[i]}`).join('\n')}` })), { w: 626, h: 170, f: 'Department', names: ['Done', 'Partly done', 'Not done'], cs: [COL.a, AMBER, RED], stack: 1, fmt: String }))),
        at(1, 24, 2, 1, viz('Checks, not done first', nwt(table('chk', d.slice().sort((a, b) => ST.indexOf(a.Status) - ST.indexOf(b.Status)), [col('Department', 'Department'), col('Month', 'Month', { s: (x) => MONTHS.indexOf(x.Month) }), col('Area', 'Category'), col('Process', 'Process'), col('Activity', 'Activity'), col('Auditor', 'Auditor'), col('Level', 'Level'), col('Status', 'Status', { s: (x) => ST.indexOf(x.Status), h: (x) => mark(SK[x.Status], x.Status) }), col('Comment', 'note')])))))
    };
  };
  const L = '<path d="M2.500 4.500 4 6l2.500-3M2.500 11.500 4 13l2.500-3M9 5h6.500M9 12h6.500"/>', A = [['Category', 'Activity category'], ['Process', 'Process']];
  start({
    title: 'Departmental checklist', keep: false, logo: L, hint: 'Use the filter button, click a chart, or change the page.', link: 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/enterprise-case-studies/teams-sharepoint-checklist', source: [audits, acts, checks, feedback], order: { Month: MONTHS, Category: CATS },
    panel: [['Activity', [...A, ['Kind', 'Check type'], ['Active', 'Active']], [0]], ['Audit', [['Month', 'Month'], ['Department', 'Department'], ['Level', 'Level category'], ...A, ['Auditor', 'Auditor'], ['Status', 'Completion status']], [1]], ['Feedback', [['Month', 'Feedback month'], ['Category', 'Feedback category'], ['smo', 'SMO member'], ['cc', 'CC manager']], [2]], ['Checks', [['Month', 'Month'], ['Department', 'Department'], ['Level', 'Level category'], ...A, ['Auditor', 'Auditor'], ['Status', 'Status']], [3]]],
    pages: [{ name: 'Activity Catalogue', icon: L, view: items, data: [1] }, { name: 'Performance Overview', icon: '<path d="M3 15.500v-5M9 15.500v-13M15 15.500v-8"/>', view: overall, data: [0] }, { name: 'Feedback and Actions', icon: '<path d="M2.500 3h13v9.500h-7L5 15.500v-3H2.500z"/>', view: advice, data: [3] }, { name: 'Monthly Compliance', icon: '<path d="M2.500 4h13v11.500h-13zM2.500 7.500h13M6 2v3.500M12 2v3.500"/>', view: monthly, data: [2] }]
  });
}
