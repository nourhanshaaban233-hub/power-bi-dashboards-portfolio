/* Steering management, enhanced. Three pages and one drill-through page, standard Power BI visuals only. */
{
  theme({ brand: '#007F8F', deep: '#05484C', second: '#A9CFD2', ink: '#0B3F44', tint: '#E3F0F0' });
  const { topics, tasks, PEOPLE } = DATA, RED = '#C2362B', AMBER = '#D98A0B', TOPIC = 3;
  tasks.forEach((t, i) => { t.id = i; });
  const DIM = { Category: 'Category', Sector: 'Sector', Priority: 'Priority' }, TS = ['Late', 'At Risk', 'In Progress', 'Done Late', 'Done On Time'], TC = [RED, AMBER, '#A9CFD2', '#7A8C90', '#007F8F'], TK = { Late: 'bad', 'At Risk': 'warn', 'In Progress': 'ok', 'Done Late': 'done', 'Done On Time': 'done' }, PR = ['Critical', 'High', 'Medium', 'Low'], MO = ['September', 'October', 'November'];
  const risky = (t) => t.Status === 'Late' || t.Status === 'At Risk', find = (a) => a.filter((x) => x.name.toLowerCase().includes(S.q.toLowerCase())), T1 = (skip) => find(rows(topics, skip)), K1 = (skip) => find(rows(tasks, skip));
  S.opt = { dim: 'Sector' };
  const open = () => `<button class="b p"${S.row ? '' : ' disabled'}${on(() => go(TOPIC))}>${S.row ? `Details of ${esc(S.row)}` : 'Select a topic to see details'}</button>`, search = () => `<input class="search" type="search" placeholder="Search for a topic" aria-label="Search for a topic" value="${esc(S.q)}">`;
  const closed = () => T1('Discussion').filter((x) => x.Discussion === 'Discussed').length, prio = (x) => mark(x.Priority === 'Critical' ? 'bad' : x.Priority === 'High' ? 'warn' : 'none', x.Priority), pcol = col('Priority', 'Priority', { s: (x) => PR.indexOf(x.Priority), h: prio }), tstat = col('Task status', 'Status', { s: (x) => TS.indexOf(x.Status), h: (x) => mark(TK[x.Status], x.Status) });
  const statusDonut = (w, h, lg) => donut(TS.map((s, i) => ({ n: s, v: K1('Status').filter((x) => x.Status === s).length, c: TC[i] })), { w, h, f: 'Status', fmt: String, lg });
  const six = (d, k) => cards([[d.length, 'Topics'], [d.filter((x) => x.ofMonth).length, 'Topics of the month'], [closed(), 'Closed topics'], [sum(d, 'updates'), 'Updates'], [k.length, 'Tasks'], [k.filter(risky).length, 'Late or at risk', '', RED]], 3);

  const summary = () => {
    const d = T1(), k = K1(), f = DIM[S.opt.dim], hot = k.filter((t) => /High|Critical/.test(t.Priority) && /Risk|Late/.test(t.Status)), hotT = uniq(hot.map((t) => t.topic)).map((n) => { const a = hot.filter((t) => t.topic === n); return { ...a[0], n: a.length }; }).sort((a, b) => PR.indexOf(a.Priority) - PR.indexOf(b.Priority) || b.n - a.n), kd = K1(f);
    return {
      title: 'Steering Overview', say: d.length ? `${hotT.length} high or critical topics have tasks that are delayed or at risk.` : 'No topic matches this selection.', action: open(),
      body: page('150px 1fr 1fr', at(1, 9, 1, 1, six(d, k)),
        at(10, 7, 1, 1, viz('Discussion status', donut([['To be Discussed', COL.a], ['Discussed', COL.soft]].map(([s, c]) => ({ n: s, v: T1('Discussion').filter((x) => x.Discussion === s).length, c })), { w: 330, h: 112, f: 'Discussion', fmt: String, lg: 118 }))),
        at(17, 8, 1, 1, viz('Tasks status', statusDonut(380, 112, 104))),
        at(1, 8, 2, 2, viz('Number of topics', hbar(tally(T1(f), f), { f, names: ['Topics'], cs: [COL.a], fmt: count, w: 380, h: 440, lw: 90 }), seg('dim', Object.keys(DIM)))),
        at(9, 8, 2, 2, viz(`Updates and tasks by ${S.opt.dim.toLowerCase()}`, hbar(groups(T1(f), f).map((q) => ({ n: q.n, v: [sum(q.a, 'updates'), kd.filter((t) => t[f] === q.n).length], tip: `${q.n}\nUpdates ${sum(q.a, 'updates')}\nTasks ${kd.filter((t) => t[f] === q.n).length}` })).sort((x, y) => y.v[0] - x.v[0]), { f, id: 'ut', names: ['Updates', 'Tasks'], cs: [COL.a, COL.soft], fmt: count, w: 380, h: 440, lw: 90 }))),
        at(17, 8, 2, 1, viz('High and critical topics with delayed or at risk tasks', table('hot', hotT, [col('Topic', 'topic'), col('Department', 'Department'), pcol, { t: 'Tasks', c: 'r', s: (x) => x.n, h: (x) => x.n }], { key: 'name' }).replace('<table', '<table class="nw"'))),
        at(17, 8, 3, 1, viz('Selected topics for this month', table('mon', d.filter((x) => x.ofMonth), [col('Topic', 'name'), col('Department', 'Department'), pcol, col('Assigned', 'owner')], { key: 'name' }).replace('<table', '<table class="nw"'))))
    };
  };
  const report = () => {
    const d = T1().slice().sort((a, b) => a.Region.localeCompare(b.Region) || a.Category.localeCompare(b.Category)), k = K1(), ks = (x) => k.filter((q) => q.topic === x.name);
    return {
      title: 'Topics Register', say: `${many(d.length, 'topic')}, each with its last update, next focus and tasks. Select one to open it.`, action: open(),
      body: page('150px 1fr', at(1, 9, 1, 1, six(d, k)),
        at(10, 7, 1, 1, viz('Topics by priority', hbar(PR.map((p) => { const v = T1('Priority').filter((x) => x.Priority === p).length; return { n: p, v: [v], c: p === 'Critical' ? RED : p === 'High' ? AMBER : COL.a, tip: `${p}: ${v}` }; }), { f: 'Priority', names: ['Topics'], cs: [COL.a], fmt: count, w: 330, h: 112, lw: 62 }))),
        at(17, 8, 1, 1, viz('Topics by region and month', cols(groups(T1('Region'), 'Region').sort((a, b) => a.n.localeCompare(b.n)).map((q) => ({ n: q.n, v: MO.map((m) => q.a.filter((x) => x.Month === m).length), tip: `${q.n}\n${MO.map((m) => `${m}: ${q.a.filter((x) => x.Month === m).length}`).join('\n')}` })), { w: 380, h: 112, f: 'Region', names: MO, cs: [COL.soft, COL.a, COL.deep], fmt: String, int: 1 }))),
        at(1, 24, 2, 1, viz('Steering topics', table('top', d, [col('Region', 'Region', { c: 'n' }), col('Category', 'Category'), col('BU', 'BU', { c: 'n' }), col('Department', 'Department'), col('Topic', 'name', { h: (x) => `<b>${esc(x.name)}</b>` }), pcol, col('Assigned', 'owner', { c: 'n' }), col('Latest update', 'date', { c: 'n', h: (x) => esc(x.date.replace(/^(\w{3})\w*/, '$1')) }), col('Update description', 'said', { w: '230px' }), col('Next focus', 'next', { w: '160px' }), { t: 'Tasks', w: '190px', s: (x) => ks(x).length, h: (x) => ks(x).map((q) => mark(TK[q.Status], `${esc(q.Task)}`)).join('<br>') }], { key: 'name' }).replace('<table', '<table class="wr"'), search())))
    };
  };
  const people = () => {
    const k = K1(), P = PEOPLE.map((n) => { const a = K1('Person').filter((t) => t.Person === n); return { n, v: TS.map((s) => a.filter((t) => t.Status === s).length), t: a.length, r: a.filter(risky).length }; }).filter((x) => x.t).sort((x, y) => y.r - x.r || y.t - x.t), late = k.filter((t) => t.Status === 'Late').length, top = P[0];
    return {
      title: 'Task Ownership', say: top ? `${esc(top.n)} has the most late or at risk tasks (${top.r}). Click a person to see only their tasks.` : 'No task matches this selection.', action: open(),
      body: page('150px 1fr 1fr', at(1, 9, 1, 3, viz('Tasks by person and status', sbar(P, { f: 'Person', names: TS, cs: TC, dark: [1, 2], w: 430, h: 610, lw: 92, max: 50 }))),
        at(10, 7, 1, 1, cards([[k.length, 'Tasks'], [uniq(k.map((t) => t.Person)).length, 'People'], [late, 'Late', '', RED], [k.filter((t) => t.Status === 'At Risk').length, 'At risk', '', '#8A5A00']], 2)),
        at(17, 8, 1, 1, viz('Tasks by role', donut(tally(K1('Role'), 'Role').map((x) => ({ n: x.n === 'Assigned On The Task' ? 'Assigned On The Task' : x.n, v: x.v[0], c: x.n === 'Follow Up On' ? COL.soft : COL.a })), { w: 380, h: 112, f: 'Role', fmt: String, lg: 146 }))),
        at(10, 15, 2, 2, viz('Assigned topics and tasks, late first', table('asg', k.slice().sort((a, b) => TS.indexOf(a.Status) - TS.indexOf(b.Status)), [col('Person', 'Person', { c: 'n' }), col('Role', 'Role'), col('Level', 'RLevel'), col('Task', 'Task'), tstat, col('Deadline', 'due', { c: 'n', s: (x) => { const [m, q] = x.due.split('/'); return m * 40 + +q; } }), col('Topic', 'topic'), col('Topic category', 'Category', { c: 'n' }), col('Region', 'Region', { c: 'n' }), col('Topic department', 'Department'), col('Latest update', 'date', { c: 'n', h: (x) => esc(x.date.replace(/^(\w{3})\w*/, '$1')) }), col('Update description', 'said', { w: '260px' }), col('Next focus', 'next', { w: '190px' })], { key: 'name' }).replace('<table', '<table class="wr" style="min-width:1540px"'), search())))
    };
  };
  const topic = () => {
    const p = topics.find((x) => x.name === S.row) || topics[0], k = tasks.filter((t) => t.topic === p.name), r = k.filter(risky).length, dl = (a, n) => `<dl style="grid-template-columns:repeat(${n},1fr)">${a.map(([q, v]) => `<div><dt>${q}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
    return { title: esc(p.name), say: r ? `${r} of ${many(k.length, 'task')} ${r === 1 ? 'is' : 'are'} late or at risk.` : `No task of this topic is late or at risk.`, action: `<button class="b p"${on(() => go(S.from || 0))}>← Back to report</button>`,
      body: page('146px 190px 1fr', at(1, 24, 1, 1, viz('Topic details', dl([['Sector', p.Sector], ['Department', esc(p.Department)], ['Region', p.Region], ['BU', p.BU], ['Category', p.Category], ['Subcategory', p.SubCategory], ['Priority', p.Priority], ['Discussion status', p.Discussion], ['Month', p.Month], ['Week', p.Week], ['Focus', p.Focus], ['Type', p.Type], ['Topic of the month', p.ofMonth ? 'Yes' : 'No'], ['Assigned to', p.owner]], 7))),
        at(1, 7, 2, 1, cards([[k.length, 'Tasks'], [r, 'Late or at risk', '', r ? RED : COL.deep], [k.filter((t) => /^Done/.test(t.Status)).length, 'Done'], [p.updates, 'Updates']], 2)),
        at(8, 17, 2, 1, viz('Latest update', dl([['Date', esc(p.date)], ['Update', esc(p.said)], ['Next focus', esc(p.next)]], 1))),
        at(1, 24, 3, 1, viz('Tasks of this topic', table('tt', k, [col('Task', 'Task'), tstat, col('Deadline', 'due'), col('Person', 'Person'), col('Role', 'Role')])))) };
  };
  const L = '<path d="M9 2.500v13M3 5.500h12M5 5.500 2.500 11h5zM13 5.500 10.500 11h5z"/>';
  start({
    title: 'Steering management', logo: L, hint: 'Use the filter button, click a chart, or select a topic and open it.', link: 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/enterprise-case-studies/steering-management', source: [topics, tasks], order: { Priority: PR, Status: TS, Month: MO }, init: (s) => { s.f.Discussion = ['To be Discussed']; },
    panel: [['Topic', [['name', 'Topic name'], ['Discussion', 'Discussion status'], ['Priority', 'Priority'], ['Category', 'Category'], ['SubCategory', 'Subcategory'], ['Focus', 'Focus'], ['Type', 'Type']]], ['Organisation', [['Sector', 'Sector'], ['Department', 'Department'], ['Region', 'Region'], ['BU', 'BU']]], ['Dates', [['Month', 'Month'], ['Week', 'Week']]], ['Assignee', [['Person', 'Assignee name'], ['Status', 'Task status'], ['Role', 'Role assigned']], [2]]],
    pages: [{ name: 'Steering Overview', icon: '<path d="M2.500 2.500h5v5h-5zM10.500 2.500h5v5h-5zM2.500 10.500h5v5h-5zM10.500 10.500h5v5h-5z"/>', view: summary }, { name: 'Topics Register', icon: '<path d="M2.500 3.500h13v11h-13zM2.500 7h13M7 7v7.500"/>', view: report }, { name: 'Task Ownership', icon: '<circle cx="9" cy="5.500" r="3"/><path d="M3 15.500c.5-3.500 3-5 6-5s5.500 1.500 6 5"/>', view: people }, { name: 'Topic', hidden: true, view: topic }]
  });
}
