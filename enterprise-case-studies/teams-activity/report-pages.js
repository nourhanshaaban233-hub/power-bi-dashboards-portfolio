/* Teams engagement, enhanced. Three pages, standard Power BI visuals only. */
{
  theme({ brand: '#007F8F', deep: '#05484C', second: '#A9CFD2', ink: '#0B3F44', tint: '#E3F0F0' });
  const { use, teams, MONTHS } = DATA, RED = '#C2362B', OFF = '#D98A0B';
  S.opt = { m: 'Replies' };
  const num = (t, k) => col(t, k, { c: 'r', f: (d) => sum(d, k) }), state = (x) => mark(x.State === 'Active' ? 'ok' : 'warn', x.State), one = (x) => f1(x), sts = (tb) => ['Active', 'Inactive'].map((s) => ({ n: s, v: rows(tb, 'State').filter((x) => x.State === s).length, c: s === 'Active' ? COL.a : OFF }));
  const trend = (tb, ks, names, cs, w, h) => cols(MONTHS.map((m) => { const a = rows(tb, 'Month').filter((x) => x.Month === m), v = ks.map((k) => sum(a, k)); return { n: m, v, tip: `${m}\n${names.map((n, i) => `${n}: ${v[i]}`).join('\n')}` }; }), { w, h, f: 'Month', names, cs, stack: 1, fmt: (x) => (x >= 1000 ? (x / 1000).toFixed(1) + 'K' : f1(x)), short: 1 });
  const users = () => {
    const d = rows(use), k = S.opt.m, U = uniq(d.map((x) => x.Name)).length || 1, act = d.filter((x) => x.State === 'Active').length, G = (f, n) => groups(rows(use, f), f).map((q) => ({ n: q.n, v: [sum(q.a, k)], tip: `${q.n}\nPosts ${sum(q.a, 'Posts')}\nReplies ${sum(q.a, 'Replies')}\nMeetings ${sum(q.a, 'Meetings')}` })).filter((x) => x.v[0]).sort((x, y) => y.v[0] - x.v[0]).slice(0, n), top = G('Department', 1)[0];
    const o = { names: [k], cs: [COL.a], fmt: count, w: 380, h: 440 };
    return {
      title: 'User Engagement', say: d.length ? `${pct(of100(act, d.length))} of users were active${S.f.Month?.length ? ' in ' + esc(S.f.Month.join(', ')) : ''}.${top ? ` ${esc(top.n)} writes the most ${k.toLowerCase()}.` : ''}` : 'No user matches this selection.', action: seg('m', ['Posts', 'Replies']),
      body: page('150px 1fr', at(1, 9, 1, 1, cards([[uniq(d.map((x) => x.Name)).length, 'Total users'], [act, S.f.Month?.length === 1 ? 'Active users' : 'Active user months'], [d.length - act, 'Inactive', '', '#8A5A00'], [(sum(d, 'Posts') / U).toFixed(2), 'Average posts'], [(sum(d, 'Replies') / U).toFixed(2), 'Average replies'], [(sum(d, 'Meetings') / U).toFixed(2), 'Average meetings']], 3)),
        at(10, 6, 1, 1, viz('User status', donut(sts(use), { w: 280, h: 112, f: 'State', fmt: String, lg: 66 }))),
        at(16, 9, 1, 1, viz('Posts and replies by month', trend(use, ['Replies', 'Posts'], ['Replies', 'Posts'], [COL.a, COL.soft], 430, 112))),
        at(1, 8, 2, 1, viz(`Top 10 users by ${k.toLowerCase()}`, hbar(G('Name', 10), { ...o, f: 'Name', lw: 100 }))), at(9, 8, 2, 1, viz(`${k} by department`, hbar(G('Department', 20), { ...o, f: 'Department', lw: 126 }))), at(17, 8, 2, 1, viz(`${k} by level`, hbar(G('Level', 20), { ...o, f: 'Level', lw: 88 }))))
    };
  };
  const team = () => {
    const d = rows(teams), n = uniq(d.map((x) => x.Team)).length || 1, quiet = d.filter((x) => x.State === 'Inactive'), Q = uniq(quiet.map((x) => x.Team)).map((t) => { const a = quiet.filter((x) => x.Team === t); return { ...(a.find((x) => x.why) || a[0]), eng: sum(a, 'eng'), m: a.length }; }).sort((a, b) => a.eng - b.eng), dead = Q.filter((x) => x.fix === 'Archive the team.').length;
    return {
      title: 'Team Engagement', say: d.length ? `${many(Q.length, 'team')} had an inactive month${dead ? `, and ${dead} of them can be archived` : ''}.` : 'No team matches this selection.',
      body: page('150px 1fr', at(1, 9, 1, 1, cards([[uniq(d.map((x) => x.Team)).length, 'Teams'], [(sum(d, 'Posts') / n).toFixed(2), 'Average posts'], [(sum(d, 'Replies') / n).toFixed(2), 'Average replies'], [(sum(d, 'Reactions') / n).toFixed(2), 'Average reactions'], [one(avg(d, 'users')), 'Average active users'], [one(avg(d, 'channels')), 'Average active channels']], 3)),
        at(10, 6, 1, 1, viz('Channels status', donut(sts(teams), { w: 280, h: 112, f: 'State', fmt: String, lg: 66 }))),
        at(16, 9, 1, 1, viz('Engagement by month', trend(teams, ['Replies', 'Reactions', 'Posts'], ['Replies', 'Reactions', 'Posts'], [COL.a, COL.soft, COL.deep], 430, 112))),
        at(1, 12, 2, 1, viz('Top 10 most active teams, total engagement', hbar(groups(rows(teams, 'Team'), 'Team').map((q) => ({ n: q.n, v: [sum(q.a, 'eng')], tip: `${q.n}\nEngagement ${sum(q.a, 'eng')}\nReplies ${sum(q.a, 'Replies')}\nPosts ${sum(q.a, 'Posts')}\nReactions ${sum(q.a, 'Reactions')}` })).sort((x, y) => y.v[0] - x.v[0]).slice(0, 10), { f: 'Team', names: ['Engagement'], cs: [COL.a], fmt: count, w: 578, h: 440, lw: 140 }))),
        at(13, 12, 2, 1, viz('Inactive teams and what to do', table('quiet', Q, [col('Team', 'Team', { c: 'n' }), num('Engagement', 'eng'), col('Root cause', 'why'), col('Corrective action', 'fix')]).replace('<table', '<table class="wr"'))))
    };
  };
  const details = () => {
    const d = rows(use), t = rows(teams);
    return {
      title: 'Activity Details', say: `${many(d.length, 'user record')} and ${many(t.length, 'team record')}. Click a column title to sort.`,
      body: page('1fr 1fr', at(1, 24, 1, 1, viz("Users' activity report", table('ur', d, [col('Name', 'Name'), col('Level', 'Level'), col('Department', 'Department'), col('Month', 'Month', { s: (x) => MONTHS.indexOf(x.Month) }), col('Status', 'State', { h: state }), num('Posts', 'Posts'), { ...num('Replies', 'Replies'), c: '', w: '130px', h: (x) => dbar(x.Replies, Math.max(1, ...d.map((q) => q.Replies)), x.Replies) }, num('Meetings', 'Meetings'), num('Team messages', 'team'), num('Private messages', 'priv')], { total: 1 }).replace('<table', '<table class="nw"'))),
        at(1, 24, 2, 1, viz("Teams' activity report", table('tr', t, [col('Team', 'Team', { c: 'n' }), col('Month', 'Month', { s: (x) => MONTHS.indexOf(x.Month) }), col('Status', 'State', { h: state }), num('Reactions', 'Reactions'), num('Replies', 'Replies'), num('Posts', 'Posts'), { ...num('Engagement', 'eng'), c: '', w: '120px', h: (x) => dbar(x.eng, Math.max(1, ...t.map((q) => q.eng)), x.eng) }, num('Active users', 'users'), num('Active channels', 'channels'), col('Root cause', 'why', { w: '260px' }), col('Corrective actions', 'fix', { w: '210px' })], { total: 1 }))))
    };
  };
  const L = '<path d="M2.500 3h13v9.500h-7L5 15.500v-3H2.500zM6 7.700h6"/>', ORG = [['Name', 'Name'], ['Department', 'Department'], ['Level', 'Level'], ['State', 'Status'], ['Month', 'Month']];
  start({
    title: 'Teams engagement', keep: false, logo: L, hint: 'Use the filter button, switch between posts and replies, or click a bar.', link: 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/enterprise-case-studies/teams-activity', source: [use, teams], order: { Month: MONTHS }, init: (s) => { s.f.Month = ['March']; },
    panel: [['Users', ORG, [0, 2]], ['Teams', [['Team', 'Team name'], ['State', 'Status'], ['Month', 'Month']], [1]], ['Teams', [['Team', 'Team name']], [2]]],
    pages: [{ name: 'User Engagement', icon: '<circle cx="9" cy="5.500" r="3"/><path d="M3 15.500c.5-3.500 3-5 6-5s5.500 1.500 6 5"/>', view: users, data: [0] }, { name: 'Team Engagement', icon: '<circle cx="6" cy="6" r="2.500"/><circle cx="12.500" cy="6.500" r="2"/><path d="M1.500 14.500c.4-3 2.300-4.300 4.500-4.300s4.100 1.300 4.500 4.300M12 10.500c2.300 0 4 1.200 4.500 3.500"/>', view: team, data: [1] }, { name: 'Activity Details', icon: '<path d="M2.500 3.500h13v11h-13zM2.500 7h13M7 7v7.500"/>', view: details, data: [0, 1] }]
  });
}
