/* SharePoint structure. Three pages, standard Power BI visuals only. */
{
  theme({ brand: '#007F8F', deep: '#05484C', second: '#A9CFD2', ink: '#0B3F44', tint: '#E3F0F0' });
  const { folders, libs, LEVELS, STATES, SCAN } = DATA, OFF = '#D98A0B', SC = { 'In use': COL.a, 'Not changed for a year': OFF, Empty: COL.grey }, IC2 = { 'In use': 'ok', 'Not changed for a year': 'warn', Empty: 'none' };
  const state = (x) => mark(IC2[x.State], x.State), load = (x) => mark(x.Use === 'In use' ? 'done' : x.Use === 'No folder' ? 'warn' : 'bad', x.Use), dt = (d) => (d ? new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
  /* A filter on the folders also limits the libraries to those that hold such a folder. */
  const id = (x) => x.Site + x.Sub + x.Library, onF = (skip) => ['Level', 'State', 'Folder'].some((k) => k !== skip && (S.f[k] || []).length), L1 = (skip) => { const a = rows(libs, skip); if (!onF(skip)) return a; const k = new Set(rows(folders, skip).map(id)); return a.filter((x) => k.has(id(x))); };
  const n = (a, s) => a.filter((x) => x.State === s).length;
  const overview = () => {
    const d = rows(folders), l = L1(), files = onF() ? sum(d, 'items') : sum(l, 'files'), by = groups(rows(folders, 'Site'), 'Site').map((q) => ({ n: q.n, v: [q.a.length], tip: `${q.n}\nFolders ${q.a.length}\nEmpty ${n(q.a, 'Empty')}\nNot changed for a year ${n(q.a, 'Not changed for a year')}` })).sort((x, y) => y.v[0] - x.v[0]), deep = d.filter((x) => x.depth > 4).length, bad = l.filter((x) => x.Load !== 'OK').length;
    const lib = groups(rows(folders, 'Library'), 'Library').map((q) => ({ n: q.n, v: STATES.map((s) => n(q.a, s)) })).sort((x, y) => sum(y.v.map((v) => ({ v })), 'v') - sum(x.v.map((v) => ({ v })), 'v'));
    return {
      title: 'Structure Overview', say: d.length ? `${pct(of100(n(d, 'Not changed for a year') + n(d, 'Empty'), d.length))} of the folders are empty or did not change for a year.` : 'No folder matches this selection.',
      body: page('150px 1fr', at(1, 8, 1, 1, cards([[uniq(l.map((x) => x.Site)).length, 'Sites'], [l.length, 'Libraries'], [d.length, 'Folders'], [M(files), 'Files'], [deep, 'Deeper than level 4', '', '#8A5A00'], [bad, 'Libraries not read', '', bad ? '#C2362B' : COL.deep]], 3)),
        at(9, 8, 1, 1, viz('Folder status', donut(STATES.map((s) => ({ n: s, v: rows(folders, 'State').filter((x) => x.State === s).length, c: SC[s] })), { w: 378, h: 112, f: 'State', fmt: String, lg: 150 }))),
        at(17, 8, 1, 1, viz('Folders by level', cols(LEVELS.map((k) => { const v = rows(folders, 'Level').filter((x) => x.Level === k).length; return { n: k, v: [v], tip: `${k}\n${many(v, 'folder')}` }; }), { w: 378, h: 112, f: 'Level', names: ['Folders'], cs: [COL.a], fmt: count, int: 1 }))),
        at(1, 12, 2, 1, viz('Folders by site', hbar(by, { f: 'Site', names: ['Folders'], cs: [COL.a], fmt: count, w: 578, h: 440, lw: 126 }))),
        at(13, 12, 2, 1, viz('Folder status by library', sbar(lib, { f: 'Library', names: STATES, cs: STATES.map((s) => SC[s]), dark: [1, 2], w: 578, h: 440, lw: 120, max: 58 }))))
    };
  };
  const library = () => {
    const l = L1(), mx = Math.max(1, ...l.map((x) => x.folders)), top = l.slice().sort((a, b) => b.folders - a.folders)[0];
    return {
      title: 'Libraries Register', say: l.length ? `${many(l.length, 'library').replace('librarys', 'libraries')} on ${many(uniq(l.map((x) => x.Site)).length, 'site')}. The largest is ${esc(top.Library)} of ${esc(top.Site)}.` : 'No library matches this selection.',
      body: page('200px 1fr', at(1, 7, 1, 1, viz('Library status', hbar([['In use', COL.a], ['No folder', OFF], ['Not read', '#C2362B']].map(([s, c]) => { const v = L1('Use').filter((x) => x.Use === s).length; return { n: s, v: [v], c, tip: `${s}\nLibraries ${v}` }; }), { w: 326, h: 162, f: 'Use', names: ['Libraries'], cs: [COL.a], fmt: count, lw: 82 }))),
        at(8, 8, 1, 1, viz('Libraries by name', hbar(tally(L1('Library'), 'Library'), { f: 'Library', names: ['Libraries'], cs: [COL.a], fmt: count, w: 378, h: 162, lw: 124 }))),
        at(16, 9, 1, 1, viz('Most used folder names', hbar(tally(rows(folders, 'Folder'), 'Folder').slice(0, 7), { f: 'Folder', names: ['Folders'], cs: [COL.soft], fmt: count, w: 430, h: 162, lw: 88 }))),
        at(1, 24, 2, 1, viz('Every document library', table('lb', l, [col('Site', 'Site', { c: 'n' }), col('Subsite', 'Sub', { w: '74px' }), col('Library', 'Library', { w: '142px' }), col('Status', 'Use', { h: load, w: '96px' }), { ...col('Folders', 'folders', { w: '104px', f: (d) => sum(d, 'folders') }), h: (x) => dbar(x.folders, mx, x.folders) }, col('Files', 'files', { c: 'r', f: (d) => sum(d, 'files') }), col('Levels', 'deep', { c: 'r' }), col('Empty', 'empty', { c: 'r', f: (d) => sum(d, 'empty') }), col('Not changed for a year', 'old', { c: 'r', f: (d) => sum(d, 'old') }), col('Last change', 'last', { c: 'r', w: '100px', h: (x) => dt(x.last) }), col('Link', 'path', { h: (x) => `<u>${x.path}</u>` })], { total: 1 }))))
    };
  };
  const detail = () => {
    const d = rows(folders);
    return {
      title: 'Folders', say: `${many(d.length, 'folder')}. Click a column title to sort. Scan of ${dt(SCAN)}.`,
      body: page('1fr', at(1, 24, 1, 1, viz('Every folder', table('fd', d, [col('Site', 'Site', { c: 'n', w: '130px' }), col('Library', 'Library', { w: '140px' }), col('Folder', 'Folder', { w: '110px' }), col('Level', 'Level', { w: '70px' }), col('Files', 'items', { c: 'r', w: '60px', f: (a) => sum(a, 'items') }), col('Last change', 'date', { c: 'r', w: '104px', h: (x) => dt(x.date) }), col('Status', 'State', { h: state, w: '170px' }), col('Path', 'path')], { total: 1 }))))
    };
  };
  start({
    title: 'SharePoint structure', keep: false, logo: '<path d="M9 2.500v4M4 11.500V9h10v2.500M9 6.500V9M6.500 2.500h5v4h-5zM1.500 11.500h5v4h-5zM11.500 11.500h5v4h-5z"/>', hint: 'Click a site, a level or a status to filter the page.', link: 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/enterprise-case-studies/sharepoint-structure', source: [folders, libs], order: { Level: LEVELS, State: STATES },
    panel: [['Location', [['Site', 'Site'], ['Sub', 'Subsite'], ['Library', 'Library']]], ['Folder', [['Level', 'Level'], ['State', 'Status']], [0, 2]], ['Folder name', [['Folder', 'Folder']], [2]], ['Scan', [['Use', 'Library status']], [1]]],
    pages: [{ name: 'Structure Overview', icon: '<path d="M2.500 15.500v-6h3.500v6M7.500 15.500v-12H11v12M12.500 15.500V7H16v8.500"/>', view: overview, data: [0, 1] }, { name: 'Libraries Register', icon: '<path d="M3 2.500h3.500v13H3zM6.500 2.500H10v13H6.500zM11 4l3-.8 2 11.500-3 .8z"/>', view: library, data: [1] }, { name: 'Folders', icon: '<path d="M2 14.500v-11h5l1.500 2H16v9z"/>', view: detail, data: [0] }]
  });
}
