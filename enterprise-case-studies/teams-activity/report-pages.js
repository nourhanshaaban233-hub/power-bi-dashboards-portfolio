/* Teams engagement: three pages in the same places, sizes and colours as the original report. All data is made up. */
(function () {
  'use strict';
  const r = Report.rng(4107), BLUE = '#094780', PEACH = '#F5C4AF', GREY = '#E1E1E1';
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'], DEPT = ['Strategy', 'Customer Care', 'People and Culture', 'Finance', 'Quality', 'Digital Services', 'Supply Chain', 'Marketing', 'Operations'], LEVEL = ['Supervisor', 'Specialist', 'Team Lead', 'Manager', 'Analyst', 'Director', 'Coordinator'];
  const FIRST = ['Lina', 'Omar', 'Maya', 'Adam', 'Tarek', 'Dina', 'Hana', 'Samir', 'Rami', 'Yara', 'Jana', 'Hadi', 'Mona', 'Ziad'], LAST = ['Farouk', 'Helmy', 'Selim', 'Rashed', 'Sami', 'Wahba', 'Badr', 'Nour', 'Zaki', 'Hosny'];
  const people = Array.from({ length: 90 }, (_, i) => ({ Name: FIRST[i % 14] + ' ' + LAST[(i * 3 + Math.floor(i / 14)) % 10], Department: r.of(DEPT), Level: r.of(LEVEL), base: Math.pow(r(), 3) * 60 }));
  const use = people.flatMap((p) => MONTHS.map((Month) => { const k = r() < 0.24 ? 0 : p.base * (0.5 + r()); return { ...p, Month, Posts: Math.round(k * 0.3), Replies: Math.round(k), Meetings: Math.round(k * 0.12), team: Math.round(k * 1.3), priv: Math.round(k * 2.1 + (k ? 6 : 0)), State: k > 0.5 ? 'Active' : 'Inactive' }; }));
  const TEAM = ['Customer Complaints', 'Service Desk', 'Branch Operations', 'Engineering', 'North Operations', 'South Operations', 'Quality Circle', 'Finance Close', 'New Joiners', 'Marketing Plans', 'Data Champions', 'Supplier Follow-up', 'Safety', 'Projects Office', 'Archive 2024', 'Test Team', 'Events', 'Automation Lab'];
  const teams = TEAM.flatMap((Team, i) => MONTHS.map((Month) => { const off = i > 13, n = off ? r.int(0, 2) : r.int(20, 130) * (1 - i / 22), who = off ? r.int(0, 3) : r.int(5, 40), channels = off ? 0 : r.int(2, 9), quiet = off || r() < 0.18, k = quiet && !off ? n * 0.06 : n; return { Team, Month, Posts: Math.round(k * 0.3), Replies: Math.round(k), Reactions: Math.round(k * 0.6), eng: Math.round(k * 1.9), users: quiet ? Math.min(who, 3) : who, channels, State: quiet ? 'Inactive' : 'Active', why: off ? 'The team is not used any more. The work moved to the new structure.' : k < 40 ? 'Most of the talk still happens by e-mail.' : '', fix: off ? 'Archive the team.' : k < 40 ? 'Agree one channel per topic with the team lead.' : '' }; }));
  const ICON = '<svg viewBox="0 0 70 66"><circle cx="46" cy="20" r="8" fill="#7B83EB"/><rect x="34" y="30" width="24" height="22" rx="7" fill="#7B83EB"/><rect x="12" y="20" width="30" height="28" rx="5" fill="#4B53BC"/><path d="M20 28h14M27 28v14" stroke="#fff" stroke-width="4"/></svg>';
  const T = 'Teams\' Engagement Dashboard', NAV = ['User Activity', 'Teams activity', 'Report'];
  const top = (x, y, w, nx, ny, nw, nh) => [['icon', x, y, 66, 58, { svg: ICON }], ['text', x + 66, y + 6, w, 46, { t: T, tc: '#12239E', ts: 26 }], ['nav', nx, ny, nw, nh, { items: NAV, on: BLUE, gap: 6, ts: 15 }]];
  const sl = (x, y, w, l, f, from) => ['slicer', x, y, w, 54, { l, f, from, grey: 1, lc: BLUE, vc: BLUE, ls: 14 }];
  const line = { line: 1, tc: BLUE, ts: 14, tw: 700, bd: '1px solid #e8e8e8' }, bars = { c: [BLUE], lb: GREY, fmt: String, kc: BLUE };
  Report.start({
    title: 'Teams engagement', size: [1390, 830], oy: 44, main: 'use', data: { use, teams }, order: { Month: MONTHS }, init: (S) => { S.f.Month = ['March']; S.opt.m = 'Number of Replies'; },
    hint: 'Change the month, switch between posts and replies, or click a bar.',
    pages: [
      { name: NAV[0], v: ({ S, rows, sum, avg, group, uniq }) => { const d = rows('use'), k = S.opt.m === 'Number of Posts' ? 'Posts' : 'Replies', G = (f, n) => group(rows('use', f), f, (g) => sum(g, k)).filter((x) => x.v[0]).slice(0, n), users = uniq(d.map((x) => x.Name)).length || 1; return [
        ...top(0, 44, 585, 781, 58, 595, 39), sl(19, 110, 381, 'Department', 'Department'), sl(418, 111, 338, 'Level', 'Level'), sl(766, 111, 279, 'Month', 'Month'),
        ['tiles', 19, 191, 1044, 32, { key: 'm', items: ['Number of Posts', 'Number of Replies'], on: BLUE, c: BLUE, r: 18, gap: 4, bc: '#ddd', b: 1, ts: 13 }],
        ['hbar', 36, 236, 505, 606, { ...line, ...bars, t: 'Top 10 Users', d: () => G('Name', 10), f: 'Name', lw: 210, bh: 36, pad: 0.35 }], ['hbar', 546, 236, 499, 288, { ...line, ...bars, t: 'Per department', d: () => G('Department', 20), f: 'Department', lw: 190, bh: 23, pad: 0.35 }], ['hbar', 546, 534, 499, 308, { ...line, ...bars, t: 'Per Level', d: () => G('Level', 20), f: 'Level', lw: 210, bh: 23, pad: 0.35 }],
        ['cards', 1086, 114, 286, 248, { dir: 'column', gap: 8, top: 1, bd: '1px solid #ddd', vs: 32, ls: 17, vc: BLUE, items: () => [[(sum(d, 'Posts') / users).toFixed(2), 'Average of Post Messages'], [(sum(d, 'Replies') / users).toFixed(2), 'Average of Reply Messages']] }], ['cards', 1086, 370, 286, 106, { items: () => [[users, 'Total Users']], bd: '1px solid #ddd', vs: 34, ls: 17, vc: BLUE }],
        ['ring', 1089, 489, 283, 353, { ...line, t: 'User Status', ts: 17, d: () => group(rows('use', 'State'), 'State', (g) => g.length), f: 'State', cm: { Active: BLUE, Inactive: PEACH }, c: [BLUE, PEACH], lg: 'top', fmt: (v, p) => `${v} (${(100 * p).toFixed(1)}%)`, lp: 78, fs: 11 }]
      ]; } },
      { name: NAV[1], v: ({ rows, sum, group, uniq }) => { const d = rows('teams'), n = uniq(d.map((x) => x.Team)).length || 1; return [
        ...top(0, 44, 585, 780, 57, 595, 39), sl(26, 109, 305, 'Month', 'Month', 'teams'), sl(378, 110, 402, 'Team Name', 'Team', 'teams'),
        ['cards', 25, 185, 1346, 105, { gap: 8, top: 1, bd: '1px solid #ccc', vs: 34, ls: 18, vc: BLUE, items: () => [[n, 'Number of Teams'], [(sum(d, 'Posts') / n).toFixed(2), 'Average of Post Messages'], [(sum(d, 'Replies') / n).toFixed(2), 'Average of Reply Messages'], [(sum(d, 'Reactions') / n).toFixed(2), 'Average of Reactions']] }],
        ['hbar', 34, 305, 749, 529, { ...line, ...bars, t: 'Top 10 Most Active Teams - Total Engagement', d: () => group(rows('teams', 'Team'), 'Team', (g) => sum(g, 'eng')).slice(0, 10), f: 'Team', lw: 160, bh: 35, pad: 0.35 }],
        ['ring', 816, 305, 555, 529, { ...line, t: 'Channels Status', d: () => group(rows('teams', 'State'), 'State', (g) => g.length), f: 'State', cm: { Active: BLUE, Inactive: PEACH }, c: [BLUE, PEACH], lg: 'top', fmt: (v, p) => `${v} (${(100 * p).toFixed(2)}%)`, lp: 70, fs: 14 }]
      ]; } },
      { name: NAV[2], v: ({ rows, sum }) => { const head = (y, t) => ['text', 119, y, 1160, 35, { t, a: 'center', ts: 21, tc: '#12239E', box: '#F5F5F5', bd: '1px solid #ddd' }], tb = { hb: BLUE, grid: '#a9bdd0', bc: BLUE, bd: '1px solid #ddd' }; return [
        ...top(119, 42, 486, 766, 55, 494, 33), head(118, 'Users\' Activity Report'), sl(145, 164, 288, 'Department', 'Department'), sl(444, 164, 284, 'Level', 'Level'), sl(737, 164, 263, 'Name', 'Name'), sl(1011, 162, 229, 'Month', 'Month'),
        ['table', 145, 225, 1110, 252, { ...tb, rows: () => rows('use'), cols: [['Name', 220, 'Name'], ['Level', 200, 'Level'], ['Department', 190, 'Department'], ['Posts', 90, 'Posts'], ['Replies', 90, 'Replies'], ['Meetings', 100, 'Meetings'], ['Team Messages', 130, 'team'], ['Private Messages', 140, 'priv']], total: (d) => ['Total', '', '', ...['Posts', 'Replies', 'Meetings', 'team', 'priv'].map((k) => sum(d, k))] }],
        head(498, 'Teams\' Activity Report'), sl(135, 548, 287, 'Team Name', 'Team', 'teams'), sl(466, 548, 287, 'Month', 'Month', 'teams'),
        ['table', 135, 607, 1120, 255, { ...tb, rows: () => rows('teams'), cols: [['Team Name', 150, 'Team'], ['Month', 75, 'Month'], ['Reactions', 78, 'Reactions'], ['Replies', 62, 'Replies'], ['Posts', 50, 'Posts'], ['Engagement', 90, 'eng'], ['Active Users', 70, 'users'], ['Active Channels', 80, 'channels'], ['Root cause', 250, 'why'], ['Corrective actions', 200, 'fix']] }]
      ]; } }
    ]
  });
})();
