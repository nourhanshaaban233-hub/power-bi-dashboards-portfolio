/* Leadership practice, enhanced. Four pages, standard Power BI visuals only. */
{
  theme({ brand: '#007F8F', deep: '#05484C', second: '#A9CFD2', ink: '#0B3F44', tint: '#E3F0F0' });
  const { committees, meetings, exec, core, MONTHS } = DATA, TEAL = '#007F8F', AMBER = '#D98A0B', RED = '#C2362B', GREY = '#B9C2C4', MON = MONTHS.map((m) => m.slice(0, 3));
  const DIM = { Departments: 'Department', Stages: 'Stage', Categories: 'Category', Frequency: 'Frequency', 'Team or committee': 'Kind', BUs: 'BU' };
  const STAT = { 'Submitted On Time': TEAL, 'Submitted Late': AMBER, 'Not Submitted': RED, Upcoming: GREY }, SK = { 'Submitted On Time': 'done', 'Submitted Late': 'warn', 'Not Submitted': 'bad', Upcoming: 'none' }, SN = Object.keys(STAT);
  S.opt = { dim: 'Departments' };
  const nw = (t, w) => t.replace('<table', `<table class="nw"${w ? ` style="min-width:${w}px"` : ''}`), n = (a, s) => a.filter((q) => s.includes(q.Status)).length, num = (t, k, o = {}) => col(t, k, { c: 'r', f: (d) => sum(d, k), ...o });

  const main = () => {
    const d = rows(committees), P = sum(d, 'planned'), D = sum(d, 'done'), bad = sum(d, 'bad'), f = DIM[S.opt.dim], ns = d.filter((x) => x.Invite === 'Not Sent').length;
    return {
      title: 'Committees Overview', say: d.length ? `${many(d.length, 'committee')} held ${pct(of100(D, P))} of their planned meetings, and ${ns} still need a calendar invitation.` : 'No committee matches this selection.',
      body: page('150px 212px 1fr',
        at(1, 9, 1, 1, cards([[d.length, 'Committees'], [P, 'Planned meetings'], [D, 'Done meetings'], [sum(d, 'tasks'), 'Tasks'], [sum(d, 'people'), 'Attendees'], [bad, 'Invalid meetings', '', RED]], 3)),
        at(10, 5, 1, 1, viz('Meetings held', gauge(of100(D, P), 100, 0, pct, 226, 112))),
        at(15, 5, 1, 1, viz('Reports', donut(tally(rows(committees, 'Doc'), 'Doc').map((x) => ({ n: x.n, v: x.v[0], c: x.n === 'Input' ? COL.soft : COL.a })), { w: 226, h: 112, f: 'Doc', fmt: String, lg: 62, np: 1 }))),
        at(20, 5, 1, 1, viz('Calendar invitation', donut(tally(rows(committees, 'Invite'), 'Invite').map((x) => ({ n: x.n, v: x.v[0], c: x.n === 'Sent' ? COL.a : AMBER })), { w: 226, h: 112, f: 'Invite', fmt: String, lg: 74, np: 1 }))),
        at(1, 9, 2, 1, viz('Number of committees', hbar(tally(rows(committees, f), f), { f, names: ['Committees'], cs: [COL.a], fmt: count, w: 430, h: 172, lw: 126 }), pick('dim', Object.keys(DIM)))),
        at(10, 15, 2, 1, viz('Planned and done meetings by department', cols(groups(rows(committees, 'Department'), 'Department').map((q) => ({ n: q.n, v: [sum(q.a, 'done'), sum(q.a, 'planned')], tip: `${q.n}\nDone ${sum(q.a, 'done')} of ${sum(q.a, 'planned')}\nInvalid ${sum(q.a, 'bad')}` })).sort((x, y) => y.v[1] - x.v[1]), { w: 724, h: 172, f: 'Department', names: ['Done', 'Planned'], cs: [COL.a, COL.soft], fmt: String }))),
        at(1, 24, 3, 1, viz('Committees list', nw(table('com', d, [col('Committee', 'Name', { f: () => '' }), col('Department', 'Department'), col('Region', 'Region'), col('BU', 'BU'), col('Agenda', 'goal'), col('Frequency', 'Frequency'), col('Stage', 'Stage', { h: (x) => mark(x.Stage === 'Approved' ? 'done' : x.Stage === 'Draft' ? 'none' : 'warn', x.Stage) }), col('Day', 'Day'), num('Planned', 'planned'), { ...num('Done', 'done'), c: '', w: '92px', h: (x) => dbar(x.done, x.planned, x.done) }, num('Invalid', 'bad'), num('Tasks', 'tasks'), num('Attendees', 'people'), col('Invitation', 'Invite', { h: (x) => (x.Invite === 'Sent' ? mark('done', 'Sent') : mark('warn', 'Not sent')) }), col('Report', 'Doc'), col('Category', 'Category'), col('Chairman', 'Chairman'), col('Organizer', 'Organizer'), col('Created by', 'By')], { total: 1 }), 1900))))
    };
  };
  const submission = (data, title) => () => {
    const d = rows(data), sent = (a) => n(a, ['Submitted On Time', 'Submitted Late']), due = (a) => a.length - n(a, ['Upcoming']), late = (a) => n(a, ['Submitted Late', 'Not Submitted']), miss = n(d, ['Not Submitted']);
    const line = (k, a) => ({ k, plan: a.length, due: due(a), sent: sent(a), late: late(a), up: n(a, ['Upcoming']), pl: of100(late(a), due(a)), ps: of100(sent(a), due(a)) }), all = line('Total', d), stack = (f) => (q) => ({ n: q.n, v: SN.map((s) => n(q.a, [s])), tip: `${q.n}\n${SN.map((s) => `${s}: ${n(q.a, [s])}`).join('\n')}` });
    return {
      title, say: d.length ? `${miss} of ${all.due} reports that are due have not been submitted.` : 'No report matches this selection.',
      body: page('150px 212px 1fr',
        at(1, 9, 1, 1, cards([[all.plan, 'Planned reports'], [all.due, 'Active due'], [all.up, 'Upcoming'], [all.sent, 'Submitted'], [miss, 'Not submitted', '', RED], [all.late, 'Late or missing', '', RED]], 3)),
        at(10, 4, 1, 1, viz('Submission', gauge(all.ps, 100, 0, pct))), at(14, 4, 1, 1, viz('Delayed', gauge(all.pl, 100, 0, pct))),
        at(18, 7, 1, 1, viz('Submission status', donut(SN.map((s) => ({ n: s, v: n(rows(data, 'Status'), [s]), c: STAT[s] })), { w: 330, h: 112, f: 'Status', fmt: String, lg: 122 }))),
        at(1, 13, 2, 1, viz('Submission by department', nw(table('dep', groups(d, 'Department').map((q) => line(q.n, q.a)), [col('Department', 'k'), num('Planned', 'plan'), num('Active due', 'due'), num('Submitted', 'sent'), num('Delayed', 'late'), num('Upcoming', 'up'), { t: 'Delayed %', w: '92px', s: (x) => x.pl, h: (x) => dbar(x.pl, 100, pct(x.pl)), f: () => pct(all.pl) }, { t: 'Submission %', w: '100px', s: (x) => x.ps, h: (x) => dbar(x.ps, 100, pct(x.ps)), f: () => pct(all.ps) }], { total: 1 })))),
        at(14, 11, 2, 1, viz('Reports by month', cols(MONTHS.map((m) => stack()({ n: m, a: rows(data, 'Month').filter((x) => x.Month === m) })), { w: 526, h: 172, f: 'Month', names: ['On time', 'Late', 'Not submitted', 'Upcoming'], cs: SN.map((s) => STAT[s]), stack: 1, fmt: String, short: 1, int: 1 }))),
        at(1, 24, 3, 1, viz('Report submissions', nw(table('rep', d, [col('ID', 'id'), col('Report', 'ReportName'), col('Department', 'Department'), col('Status', 'Status', { h: (x) => mark(SK[x.Status], x.Status) }), col('Content month', 'Month', { s: (x) => MONTHS.indexOf(x.Month) }), col('Deadline month', 'due', { s: (x) => MONTHS.indexOf(x.due) }), col('Week', 'Week'), col('Due date', 'date'), col('Submitted on', 'sent'), col('Frequency', 'Frequency'), col('Region', 'Region'), col('Type', 'Type'), col('Category', 'Category')]), 1420))))
    };
  };
  const meet = () => {
    const d = rows(meetings), held = d.filter((x) => x.Held === 'Yes'), T0 = sum(d, 'total'), F = sum(d, 'finished'), gap = avg(held, 'gap');
    return {
      title: 'Meeting Compliance', say: d.length ? `${d.length - held.length} of ${many(d.length, 'planned meeting')} did not take place. The others were held ${f1(gap)} days after the plan on average.` : 'No meeting matches this selection.',
      body: page('150px 200px 1fr',
        at(1, 9, 1, 1, cards([[d.length, 'Planned meetings'], [held.length, 'Held'], [d.length - held.length, 'Not held', '', RED], [f1(gap), 'Average days late'], [T0, 'Tasks'], [F, 'Finished tasks']], 3)),
        at(10, 4, 1, 1, viz('Meetings held', gauge(of100(held.length, d.length), 100, 0, pct))), at(14, 4, 1, 1, viz('Tasks finished', gauge(of100(F, T0), 100, 0, pct))),
        at(18, 7, 1, 2, viz('Committees by department', hbar(groups(rows(meetings, 'Department'), 'Department').map((q) => { const c = uniq(q.a.map((x) => x.Name)).length; return { n: q.n, v: [c], tip: `${q.n}\n${many(c, 'committee')}` }; }).sort((x, y) => y.v[0] - x.v[0]), { f: 'Department', names: ['Committees'], cs: [COL.a], fmt: count, w: 330, h: 318, lw: 124 }))),
        at(1, 17, 2, 1, viz('Held and not held by month', cols(MONTHS.map((m) => { const x = rows(meetings, 'Month').filter((q) => q.Month === m), y = x.filter((q) => q.Held === 'Yes').length; return { n: m, v: [y, x.length - y], tip: `${m}\nHeld ${y}\nNot held ${x.length - y}` }; }), { w: 824, h: 160, f: 'Month', names: ['Held', 'Not held'], cs: [COL.a, RED], stack: 1, fmt: String, short: 1, int: 1 }))),
        at(1, 24, 3, 1, viz('Planned and actual meetings', nw(table('mt', d, [col('Committee', 'Name'), col('Department', 'Department'), col('Region', 'Region'), col('Frequency', 'Frequency'), col('Month', 'Month', { s: (x) => MONTHS.indexOf(x.Month) }), col('Agenda', 'goal'), col('Planned date', 'Planned'), col('Held', 'Held', { h: (x) => (x.Held === 'Yes' ? mark('done', 'Yes') : mark('bad', 'No')) }), col('Actual date', 'actual'), num('Days variance', 'gap', { s: (x) => (x.gap === '' ? -1 : x.gap), f: () => f1(gap) }), col('Chairman', 'Chairman'), num('Tasks', 'total'), num('Finished', 'finished')], { total: 1 }), 1330))))
    };
  };
  const P = '<circle cx="9" cy="5.500" r="3"/><path d="M3 15.500c.5-3.500 3-5 6-5s5.500 1.500 6 5"/>', D = '<path d="M4 2.500h7L14.500 6v9.500H4zM6.500 9h5M6.500 12h5"/>';
  start({
    title: 'Leadership practice', keep: false, logo: P, hint: 'Use the filter button, click a chart, or change the page.', link: 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/enterprise-case-studies/leadership-practice-compliance', source: [committees, meetings, exec, core], order: { Month: MONTHS, Day: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'], Status: SN },
    panel: [['Committee', [['Name', 'Committee name'], ['Kind', 'Team or committee'], ['Category', 'Committee category'], ['Stage', 'Stage'], ['Frequency', 'Frequency'], ['Day', 'Day'], ['Invite', 'Invitation'], ['Doc', 'Report']], [0]], ['Organisation', [['Department', 'Department'], ['Region', 'Region'], ['BU', 'BU'], ['Year', 'Year']], [0]], ['People', [['Chairman', 'Chairman'], ['Organizer', 'Organizer'], ['By', 'Created by']], [0]], ['Report', [['ReportName', 'Report name'], ['Department', 'Department'], ['Frequency', 'Frequency'], ['Type', 'Report type'], ['Status', 'Submission status'], ['Month', 'Month'], ['Year', 'Year']], [1, 2]], ['Meeting', [['Name', 'Committee name'], ['Department', 'Department'], ['Region', 'Region'], ['Month', 'Month'], ['Held', 'Held'], ['Chairman', 'Chairman']], [3]]],
    pages: [{ name: 'Committees Overview', icon: P, view: main, data: [0] }, { name: 'Executive Reports', icon: D, view: submission(exec, 'Executive Reports Submission'), data: [2] }, { name: 'Core Reports', icon: '<path d="M2.500 5.500h13v10h-13zM5 5.500v-3h8v3M6 9.500h6"/>', view: submission(core, 'Core Reports Submission'), data: [3] }, { name: 'Meeting Compliance', icon: '<circle cx="9" cy="9" r="6.500"/><path d="M6 9.300 8.200 11.500 12.300 7"/>', view: meet, data: [1] }]
  });
}
