/* Made-up result of a SharePoint scan: sites, document libraries and folders down to level 6. */
const DATA = (() => {
  const r = rng(7311), SCAN = '2026-11-18';
  const SITES = [['Strategy', 4], ['Finance', 5], ['People and Culture', 5], ['Quality', 6], ['Digital Services', 4], ['Supply Chain', 4], ['Customer Care', 3], ['Marketing', 3], ['Operations', 6], ['Legal', 2], ['Projects Office', 4], ['Training', 3]];
  const SUB = ['Root', 'Root', 'Reports', 'Archive'], LIB = ['Policies', 'Monthly Reports', 'Plans', 'Templates', 'Meeting Files', 'Forms and Records', 'Training Material'];
  const F = [['2023', '2024', '2025', '2026'], ['Q1', 'Q2', 'Q3', 'Q4', 'Approved', 'Drafts'], ['January', 'April', 'July', 'October', 'Region 1', 'Region 2'], ['Final', 'Review', 'Sources'], ['Old versions', 'Comments'], ['Copy', 'Backup']];
  const day = (n) => { const d = new Date(SCAN + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); }, slug = (t) => t.toLowerCase().replace(/ /g, '-');
  const folders = [], libs = [];
  SITES.forEach(([Site, n], si) => {
    const failed = Site === 'Legal';
    for (let i = 0; i < n; i++) {
      const Sub = SUB[i % 4], Library = LIB[(si + i) % 7], path = `/sites/${slug(Site)}${Sub === 'Root' ? '' : '/' + slug(Sub)}/${slug(Library)}`, load = failed && i === 1 ? 'Failed' : 'OK', mine = [];
      const walk = (p, depth) => { const names = F[depth - 1].filter(() => r() < [0.9, 0.25, 0.12, 0.3, 0.4, 0.4][depth - 1]); names.forEach((Folder) => { const items = r() < 0.14 ? 0 : r.int(1, 46), age = Math.round(Math.pow(r(), 1.7) * (Sub === 'Archive' ? 1100 : 760)) + (Sub === 'Archive' ? 200 : 0); mine.push({ Site, Sub, Library, Folder, Level: 'Level ' + depth, depth, items, date: day(age), age, State: !items ? 'Empty' : age > 365 ? 'Not changed for a year' : 'In use', path: p + '/' + slug(Folder), Load: load }); if (depth < 6) walk(p + '/' + slug(Folder), depth + 1); }); };
      if (load === 'OK' && r() > 0.16) walk(path, 1);
      folders.push(...mine);
      libs.push({ Site, Sub, Library, path, Load: load, Use: load !== 'OK' ? 'Not read' : mine.length ? 'In use' : 'No folder', folders: mine.length, files: load === 'OK' ? sum(mine, 'items') + r.int(3, 40) : 0, deep: Math.max(0, ...mine.map((x) => x.depth)), empty: mine.filter((x) => x.State === 'Empty').length, old: mine.filter((x) => x.State === 'Not changed for a year').length, last: mine.length ? mine.map((x) => x.date).sort().pop() : '' });
    }
  });
  return { folders, libs, LEVELS: [1, 2, 3, 4, 5, 6].map((n) => 'Level ' + n), STATES: ['In use', 'Not changed for a year', 'Empty'], SCAN };
})();
