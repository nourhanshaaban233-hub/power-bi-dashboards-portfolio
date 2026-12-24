/* Projects dashboard, enhanced. Six pages, two project control audit pages (report-audit.js) and one drill-through page.
   Only standard Power BI visuals: card, gauge, donut, clustered bar and column, line and column, table, matrix, slicer, button. */
{
  theme({ brand: '#007F8F', deep: '#05484C', second: '#A9CFD2', ink: '#0B3F44', tint: '#E3F0F0' });
  const { projects, role, news, issues, MONTHS, PEOPLE } = DATA, PROFILE = 8, MON = MONTHS.map((m) => m.slice(0, 3));
  [projects, role, news, issues].forEach((t) => t.forEach((x) => { const p = projects.find((q) => q.name === x.name); x.TMonth = p.TMonth || (p.TMonth = p.Month); x.objective = `Better ${p.sub.toLowerCase()} in ${p.Department}`; }));
  /* The month of a project is TMonth. Month belongs to the updates and the escalations only. */
  [projects, role].forEach((t) => t.forEach((x) => { delete x.Month; }));
  /* SPI only counts projects that have started. */
  const started = (p) => p.Status !== 'Not started', spi = (a) => avg(a.filter(started), 'spi');
  const RANK = ['Delayed', 'On Hold', 'In Progress', 'On schedule', 'Not started', 'Completed'], RISK = RANK.slice(0, 2), SC = { Delayed: '#C2362B', 'On Hold': '#D98A0B', 'In Progress': '#007F8F', 'On schedule': '#7CC0C5', 'Not started': '#A9B5B8', Completed: '#05484C' };
  const TICK = '<path d="M1 6.4 4.6 10 11 2.4" fill="none" stroke="#05484C" stroke-width="2.200"/>', RING = '<circle cx="6" cy="6" r="4.700" fill="none" stroke="#6B787D" stroke-width="1.600"/>', DOT = '<circle cx="6" cy="6" r="5.500"/>', TRI = '<path d="M6 .8 11.600 11H.4Z"/>', DIA = '<path d="M6 0 12 6 6 12 0 6Z"/>';
  const SH = { Delayed: ['#C2362B', DIA], 'On Hold': ['#D98A0B', TRI], 'In Progress': ['#007F8F', DOT], 'On schedule': ['#007F8F', DOT], Completed: ['', TICK], 'Not started': ['', RING], Open: ['#C2362B', DIA], Solved: ['', TICK], bad: ['#C2362B', DIA], warn: ['#D98A0B', TRI], ok: ['#007F8F', DOT], none: ['', RING] };
  const st = (s, t = s) => `<span class="st"><svg width="11" height="11" viewBox="0 0 12 12" fill="${SH[s][0]}" aria-hidden="true">${SH[s][1]}</svg>${t}</span>`;
  const list = (skip) => rows(projects, skip).filter((p) => p.name.toLowerCase().includes(S.q.toLowerCase())), byRisk = (a) => a.slice().sort((x, y) => RANK.indexOf(x.Status) - RANK.indexOf(y.Status) || x.spi - y.spi);
  const search = () => `<input class="search" type="search" placeholder="Search for a project" aria-label="Search for a project" value="${esc(S.q)}">`;
  const open = () => `<button class="b p"${S.row ? '' : ' disabled'}${on(() => { S.opt.tab = 'Project overview'; go(PROFILE); })}>${S.row ? `Details of ${esc(S.row)}` : 'Select a project to see details'}</button>`;
  const C = {
    name: { t: 'Project', s: (p) => p.name, h: (p) => esc(p.name) }, dep: { t: 'Department', s: (p) => p.Department, h: (p) => esc(p.Department) }, reg: { t: 'Region', s: (p) => p.Region, h: (p) => p.Region }, bu: { t: 'BU', c: 'n', s: (p) => p.BU, h: (p) => p.BU },
    tier: { t: 'Tier', s: (p) => p.Tier, h: (p) => esc(p.Tier) }, strat: { t: 'Strategy', s: (p) => p.Strategy, h: (p) => esc(p.Strategy || 'Departmental') }, obj: { t: 'Main objective', s: (p) => p.objective, h: (p) => esc(p.objective) },
    status: { t: 'Status', s: (p) => RANK.indexOf(p.Status), h: (p) => st(p.Status) }, prog: { t: 'Progress', w: '108px', s: (p) => p.done, h: (p) => dbar(p.done, 100, p.done + '%'), f: (d) => pct(avg(d, 'done')) }, plan: { t: 'Planned', c: 'r', s: (p) => p.planned, h: (p) => p.planned + '%', f: (d) => pct(avg(d, 'planned')) },
    spi: { t: 'SPI', s: (p) => (started(p) ? p.spi : -1), h: (p) => (started(p) ? st(p.spi < 80 ? 'bad' : p.spi < 95 ? 'warn' : 'ok', p.spi + '%') : st('none', 'n/a')), f: (d) => pct(spi(d)) }, owner: { t: 'Assignee', s: (p) => p.owner, h: (p) => esc(p.owner) },
    act: { t: 'Actual', c: 'r', s: (p) => p.actual, h: (p) => (p.target ? M(p.actual) : ''), f: (d) => M(sum(d, 'actual')) }, tgt: { t: 'Target', c: 'r', s: (p) => p.target, h: (p) => (p.target ? M(p.target) : ''), f: (d) => M(sum(d, 'target')) }, ach: { t: 'Achieved', c: 'r', s: (p) => (p.target ? p.actual / p.target : -1), h: (p) => (p.target ? pct((100 * p.actual) / p.target) : 'Non revenue'), f: (d) => (sum(d, 'target') ? pct((100 * sum(d, 'actual')) / sum(d, 'target')) : '') }
  };
  const gSpi = (d) => viz('Average SPI', gauge(spi(d), 120, 100, pct)), gProg = (d) => viz('Average progress', gauge(avg(d, 'done'), 100, avg(d, 'planned'), pct));
  const money = (a) => (sum(a, 'target') ? `\nActual ${M(sum(a, 'actual'))}, target ${M(sum(a, 'target'))}` : ''), info = (n, a) => `${n}\n${many(a.length, 'project')}\nProgress ${pct(avg(a, 'done'))}, planned ${pct(avg(a, 'planned'))}${money(a)}`;
  const AT = [COL.a, COL.soft], prog = (a, f, o) => hbar(groups(a, f).map((q) => ({ n: q.n, v: [avg(q.a, 'done'), avg(q.a, 'planned')], tip: info(q.n, q.a) })).sort((x, y) => x.v[0] - x.v[1] - y.v[0] + y.v[1]), { f, names: ['Actual', 'Planned'], cs: AT, fmt: pct, max: 100, ...o });
  const val = (a, f) => groups(a, f).map((q) => ({ n: q.n, v: [sum(q.a, 'actual'), sum(q.a, 'target')], tip: info(q.n, q.a) })).sort((x, y) => y.v[1] - x.v[1]);
  const byMonth = (a, k = 'TMonth') => MONTHS.map((m) => { const q = a.filter((p) => p[k] === m); return { n: m, v: [sum(q, 'actual')], l: sum(q, 'target'), tip: `${m}\nActual ${M(sum(q, 'actual'))}\nTarget ${M(sum(q, 'target'))}\n${many(q.length, 'project')}` }; });
  const DIM = { Departments: 'Department', Regions: 'Region', Strategies: 'Strategy', Subcategories: 'sub', BUs: 'BU', Tiers: 'Tier' };
  S.opt = { dim: 'Departments', what: 'Progress', tab: 'Project overview', met: 'Project score', lvl: 'Month' };
  const summary = () => {
    const d = list(), n = (s) => d.filter((p) => p.Status === s).length, t = sum(d, 'target'), a = sum(d, 'actual'), f = DIM[S.opt.dim], q = list(f), sel = groups(list('Status'), 'Status');
    return {
      title: 'Portfolio Overview', say: !d.length ? 'No project matches this selection.' : `${n('Delayed')} of ${many(d.length, 'project')} delayed, and value is ${M(Math.max(0, t - a))} short of target.`, action: open(),
      body: page('150px 250px 1fr',
        at(1, 7, 1, 1, cards([[d.length, 'Projects'], [n('Completed'), 'Completed'], [n('Delayed'), 'Delayed', '', COL.bad], [M(a), 'Actual'], [M(t), 'Target'], [n('On Hold'), 'On hold', '', '#8A5A00']], 3)),
        at(8, 4, 1, 1, gProg(d)), at(12, 4, 1, 1, gSpi(d)),
        at(16, 9, 1, 1, viz('Projects by status', donut(RANK.map((s) => { const x = sel.find((z) => z.n === s); return { n: s, v: x ? x.a.length : 0, c: SC[s], tip: x && info(s, x.a) }; }), { w: 430, h: 114, f: 'Status', fmt: String, lg: 110 }))),
        at(1, 10, 2, 1, viz(S.opt.what === 'Projects' ? 'Number of projects' : 'Average progress', S.opt.what === 'Projects' ? hbar(groups(q, f).map((x) => ({ n: x.n, v: [x.a.length], tip: info(x.n, x.a) })).sort((x, y) => y.v[0] - x.v[0]), { f, id: 'dim', names: ['Projects'], cs: [COL.a], fmt: (x) => f1(x), w: 480, h: 210, lw: 130 }) : prog(q, f, { id: 'dim', w: 480, h: 210, lw: 130 }), seg('what', ['Progress', 'Projects']) + pick('dim', Object.keys(DIM)))),
        at(11, 14, 2, 1, viz('Actual and target by month', cols(byMonth(list('TMonth')), { w: 674, h: 210, f: 'TMonth', names: ['Actual'], cs: [COL.a], line: 'Target', fmt: M, short: 1 }))),
        at(1, 24, 3, 1, viz('Project list', table('sum', byRisk(d), [C.name, C.dep, C.reg, C.bu, C.status, C.prog, C.plan, C.spi, C.act, C.tgt, C.ach, C.tier, C.strat, C.owner, C.obj], { key: 'name', total: 1 }).replace('<table', '<table class="wide nw"'), search())))
    };
  };
  const pbar = (d, v, o) => hbar(d.map((p) => ({ n: p.name, v: v(p), tip: `${p.name}\n${p.Department}, ${p.owner}\n${p.Status}\nProgress ${p.done}%, planned ${p.planned}%${money([p])}` })), { sel: 1, id: 'plist', ...o });
  const value = () => {
    const m = (a) => a.filter((p) => p.target), d = m(list()), t = sum(d, 'target'), a = sum(d, 'actual'), gap = d.slice().sort((x, y) => (y.target - y.actual) - (x.target - x.actual)), top = gap.slice(0, 3), g3 = top.reduce((n, p) => n + Math.max(0, p.target - p.actual), 0);
    return {
      title: 'Revenue and Cost Saving', say: top.length === 3 && t > a ? `Three projects make up ${pct((100 * g3) / (t - a))} of the gap: ${top.map((p) => esc(p.name)).join(', ')}.` : `${M(Math.max(0, t - a))} still to deliver.`, action: open(),
      body: page('150px 1fr 1fr',
        at(1, 6, 1, 1, cards([[M(t), 'Target'], [M(a), 'Actual'], [M(Math.max(0, t - a)), 'Gap', '', COL.bad], [`${d.filter((p) => p.actual >= p.target).length} of ${d.length}`, 'Reached target']], 2)),
        at(7, 4, 1, 1, gProg(d)), at(11, 4, 1, 1, gSpi(d)),
        at(15, 10, 1, 1, viz('Target by category', donut(val(m(list('Category')), 'Category').map((x, i) => ({ n: x.n, v: x.v[1], c: [COL.a, COL.c][x.n === 'Cost Saving' ? 1 : 0], tip: x.tip })), { w: 480, h: 112, f: 'Category', fmt: M, lg: 130 }))),
        at(1, 10, 2, 2, viz('Project list', pbar(gap, (p) => [p.actual, p.target], { names: ['Actual', 'Target'], cs: AT, fmt: M, w: 480, h: 440, lw: 158 }), search(), 'biggest gap first')),
        at(11, 7, 2, 1, viz('Revenue by region', cols(val(m(list('Region')), 'Region'), { w: 324, h: 200, f: 'Region', names: ['Actual', 'Target'], cs: AT, fmt: M }))),
        at(18, 7, 2, 1, viz('Revenue by subcategory', hbar(val(m(list('sub')), 'sub'), { w: 324, h: 200, f: 'sub', names: ['Actual', 'Target'], cs: AT, fmt: M, lw: 118 }))),
        at(11, 14, 3, 1, viz('Actual and target by month', cols(byMonth(m(list('TMonth'))), { w: 674, h: 200, f: 'TMonth', names: ['Actual'], cs: [COL.a], line: 'Target', fmt: M, short: 1 }))))
    };
  };
  const enabling = () => {
    const m = (a) => a.filter((p) => !p.target), d = m(list()), w = d.filter((p) => started(p) && p.spi < 80);
    return {
      title: 'Enabling Projects', say: `${w.length} of ${many(d.length, 'project')} without a money target ${w.length === 1 ? 'is' : 'are'} well behind plan (SPI under 80%).`, action: open(),
      body: page('150px 1fr 1fr',
        at(1, 6, 1, 1, cards([[d.length, 'Projects'], [d.filter((p) => p.Status === 'Completed').length, 'Completed'], [w.length, 'SPI under 80%', '', COL.bad], [d.filter((p) => p.Status === 'Delayed').length, 'Delayed', '', COL.bad]], 2)),
        at(7, 4, 1, 1, gProg(d)), at(11, 4, 1, 1, gSpi(d)),
        at(15, 10, 1, 1, viz('Projects by status', donut(RANK.map((s) => { const x = m(list('Status')).filter((p) => p.Status === s); return { n: s, v: x.length, c: SC[s], tip: info(s, x) }; }), { w: 480, h: 112, f: 'Status', fmt: String, lg: 130 }))),
        at(1, 10, 2, 2, viz('Project list', pbar(d.slice().sort((x, y) => (y.planned - y.done) - (x.planned - x.done)), (p) => [p.done, p.planned], { names: ['Actual', 'Planned'], cs: AT, fmt: pct, max: 100, w: 480, h: 440, lw: 178 }), search(), 'furthest behind first')),
        at(11, 6, 2, 1, viz('Average progress by region', cols(groups(m(list('Region')), 'Region').map((q) => ({ n: q.n, v: [avg(q.a, 'done'), avg(q.a, 'planned')], tip: info(q.n, q.a) })), { w: 274, h: 200, f: 'Region', names: ['Actual', 'Planned'], cs: AT, fmt: pct }))),
        at(17, 8, 2, 1, viz('Average progress by subcategory', prog(m(list('sub')), 'sub', { w: 374, h: 200, lw: 132 }))),
        at(11, 14, 3, 1, viz('Average progress by department', cols(groups(m(list('Department')), 'Department').map((q) => ({ n: q.n, v: [avg(q.a, 'done'), avg(q.a, 'planned')], tip: info(q.n, q.a) })), { w: 674, h: 200, f: 'Department', names: ['Actual', 'Planned'], cs: AT, fmt: pct }))))
    };
  };
  const ROLES = ['Assigned Person', 'SMO/PMO', 'Creator', 'Follow Up'], RC = ['#007F8F', '#8FB4E8', '#7D63B0', '#D7DEE0'], uniqP = (a) => uniq(a.map((x) => x.name)).map((n) => a.find((x) => x.name === n));
  const people = () => {
    const all = rows(role, 'Person'), P = PEOPLE.map((n) => { const x = all.filter((q) => q.Person === n), own = x.filter((q) => q.Role === ROLES[0]); return { n, own, v: ROLES.map((r) => x.filter((q) => q.Role === r).length), late: own.filter((p) => RISK.includes(p.Status)).length }; }).filter((x) => x.v.some(Boolean)).sort((x, y) => y.own.length - x.own.length || sum(y.v.map((v) => ({ v })), 'v') - sum(x.v.map((v) => ({ v })), 'v'));
    const mine = rows(role), by = uniqP(mine), sel = S.f.Person || [], t = P[0], num = (i) => (x) => x.v[i] || '';
    return {
      title: 'Resource Workload', say: t ? `${esc(t.n)} is assigned the most projects (${t.own.length}). Click a person to see only their work.` : 'No one matches these filters.', action: open(),
      body: page('150px 1fr 1fr',
        at(1, 9, 1, 3, viz('Projects by person and role', (() => { const w = 430, lw = 92, rh = Math.max(30, Math.min(41, 574 / P.length)), h = P.length * rh, mx = Math.max(1, ...P.map((x) => x.v.reduce((a, b) => a + b, 0))), k = (w - lw - 30) / mx; return svg(w, 20, legend(ROLES.map((r, i) => [r, RC[i]]), 0, 13)).replace('class="z"', 'class="z fx" style="height:20px"') + `<div class="sc" data-s="ppl"><svg viewBox="0 0 ${w} ${h}" style="--w:${w}px;height:${h}px">${P.map((x, i) => { let X = lw; const tot = x.v.reduce((a, b) => a + b, 0); return g('Person', x.n, `${x.n}\n${ROLES.map((r, j) => `${r}: ${x.v[j]}`).join('\n')}\nAt risk: ${x.late}\nSPI ${x.own.some(started) ? pct(spi(x.own)) : 'n/a'}`, `<rect x="0" y="${f1(i * rh)}" width="${w}" height="${f1(rh)}" fill="transparent"/>${T(lw - 7, i * rh + rh / 2 + 4, x.n, { a: 'end', c: COL.ink })}${x.v.map((v, j) => { const s = v ? `<rect x="${f1(X)}" y="${f1(i * rh + rh / 2 - 11)}" width="${f1(v * k - 1.5)}" height="22" fill="${RC[j]}"/>${T(X + (v * k) / 2 - 1, i * rh + rh / 2 + 4, v, { a: 'middle', c: j % 2 ? '#1F2A2E' : '#fff', w: 600 })}` : ''; X += v * k; return s; }).join('')}${T(X + 5, i * rh + rh / 2 + 4, tot, { c: COL.ink })}`); }).join('')}</svg></div>`; })())),
        at(10, 7, 1, 1, cards([[by.length, sel.length ? esc(sel.join(', ')) : 'Projects'], [by.filter((p) => RISK.includes(p.Status)).length, 'Delayed or on hold', '', COL.bad]], 1)),
        at(17, 4, 1, 1, gProg(by)), at(21, 4, 1, 1, gSpi(by)),
        at(10, 15, 2, 1, viz('Average progress by status', cols(RANK.map((s) => { const x = uniqP(rows(role, 'Status')).filter((p) => p.Status === s); return { n: s, v: [avg(x, 'done')], tip: info(s, x) }; }), { w: 724, h: 200, f: 'Status', names: ['Progress'], cs: [COL.a], fmt: pct }))),
        at(10, 15, 3, 1, viz('List of assigned projects', table('own', byRisk(by).map((p) => ({ ...p, roles: mine.filter((x) => x.name === p.name) })), [C.name, C.dep, C.reg, C.bu, { ...C.prog, w: '86px' }, C.spi, { t: 'Person', s: (p) => p.owner, h: (p) => esc(sel.length ? sel.join(', ') : p.owner) }, { t: 'Role', s: (p) => p.roles.length, h: (p) => esc(sel.length ? uniq(p.roles.map((x) => x.Role)).join(', ') : ROLES[0]) }], { key: 'name' }).replace('<table', '<table class="nw"'))))
    };
  };
  const short = (x) => esc(x.replace(/^(\w{3})\w*/, '$1'));
  const updates = () => {
    const a = rows(news, 'Month'), d = rows(news), dp = rows(news, 'Department');
    return {
      title: 'Progress Updates', say: `${many(d.length, 'update')} from ${many(uniq(d.map((x) => x.name)).length, 'project')}. Click a month to filter the list.`, action: open(),
      body: page('210px 1fr',
        at(1, 4, 1, 1, cards([[d.length, 'Updates'], [uniq(d.map((x) => x.name)).length, 'Projects with updates'], [list().filter((p) => !d.some((n) => n.name === p.name)).length, 'Projects without updates']], 1)),
        at(5, 12, 1, 1, viz('Updates by month', cols(MONTHS.map((m) => { const n = a.filter((x) => x.Month === m).length; return { n: m, v: [n], tip: `${m}\n${many(n, 'update')}` }; }), { w: 576, h: 170, f: 'Month', names: ['Updates'], cs: [COL.a], fmt: String, short: 1, int: 1 }))),
        at(17, 8, 1, 1, viz('Updates by department', hbar(groups(dp, 'Department').map((q) => ({ n: q.n, v: [q.a.length], tip: `${q.n}\n${many(q.a.length, 'update')}` })).sort((x, y) => y.v[0] - x.v[0]), { f: 'Department', names: ['Updates'], cs: [COL.a], fmt: (x) => f1(x), w: 374, h: 170, lw: 124 }))),
        at(1, 24, 2, 1, viz('List of updates for the selected months', table('upd', d, [{ t: 'Update date', s: (x) => x.key, h: (x) => short(x.date) }, C.name, C.dep, C.bu, { t: 'Update details', s: (x) => x.text, h: (x) => esc(x.text) }, { t: 'Next MVP', s: (x) => x.next, h: (x) => esc(x.next) }, C.strat, C.owner], { key: 'name' }))))
    };
  };
  const escal = () => {
    const a = rows(issues, 'Month'), d = rows(issues), o = d.filter((x) => x.State === 'Open'), both = rows(issues, 'State');
    return {
      title: 'Escalations', say: `${o.length} of ${many(d.length, 'escalation')} still ${o.length === 1 ? 'needs' : 'need'} a decision.`, action: open(),
      body: page('210px 1fr',
        at(1, 7, 1, 1, viz('Escalations by status', donut([['Open', COL.bad], ['Solved', COL.a]].map(([s, c]) => ({ n: s, v: both.filter((x) => x.State === s).length, c })), { w: 324, h: 170, f: 'State', fmt: String, lg: 66 }))),
        at(8, 9, 1, 1, viz('Escalations by month', cols(MONTHS.map((m) => { const x = a.filter((q) => q.Month === m), k = x.filter((q) => q.State === 'Open').length; return { n: m, v: [k, x.length - k], tip: `${m}\n${x.length} raised, ${k} open` }; }), { w: 426, h: 170, f: 'Month', names: ['Open', 'Solved'], cs: [COL.bad, COL.a], stack: 1, fmt: String, short: 1, int: 1 }))),
        at(17, 8, 1, 1, viz('Open escalations by reason', hbar(groups(rows(issues, 'text'), 'text').map((q) => { const k = q.a.filter((x) => x.State === 'Open').length; return { n: q.n, v: [k], x: ` of ${q.a.length}`, tip: `${q.n}\n${k} open of ${q.a.length}` }; }).sort((x, y) => y.v[0] - x.v[0]), { f: 'text', names: ['Open'], cs: [COL.bad], fmt: (x) => f1(x), w: 374, h: 170, lw: 236 }))),
        at(1, 24, 2, 1, viz('List of escalations for the selected months', table('esc', d.slice().sort((x, y) => (x.State > y.State) - (x.State < y.State)), [{ t: 'Status', s: (x) => x.State, h: (x) => st(x.State) }, C.name, C.dep, C.bu, { t: 'Escalation details', s: (x) => x.text, h: (x) => esc(x.text) }, { t: 'Needed intervention', s: (x) => x.need, h: (x) => esc(x.need) }, { t: 'Created on', c: 'n', s: (x) => MONTHS.indexOf(x.Month) * 40 + +x.made.split('/')[1], h: (x) => `${+x.made.split('/')[1]} ${MON[MONTHS.indexOf(x.Month)]} ${x.Year}` }, { t: 'Escalate to', c: 'n', s: (x) => x.to, h: (x) => esc(x.to) }, { t: 'Task owner', c: 'n', s: (x) => x.task, h: (x) => esc(x.task) }], { key: 'name' }))))
    };
  };
  const profile = () => {
    const p = projects.find((x) => x.name === S.row) || projects[0], tab = S.opt.tab, mine = news.filter((n) => n.name === p.name), iss = issues.filter((x) => x.name === p.name), D = 864e5, s0 = new Date(p.start), e0 = new Date(p.end), late = Math.max(0, p.late), dt = (t) => { const q = new Date(t); return `${q.getDate()} ${MON[q.getMonth()]} ${q.getFullYear()}`; }, days = Math.round((e0 - s0) / D), off = p.planned - p.done, dl = (a, n = 4) => `<dl style="grid-template-columns:repeat(${n},1fr)">${a.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
    const TB = ['Project overview', 'Milestones and tasks', 'Project updates', 'Revenue and KPIs'], tabs = `<section class="tabsx" style="grid-area:1/1/span 1/span 24;display:flex;justify-content:space-between;align-items:center">${seg('tab', TB).replace('class="seg"', 'class="seg big" style="background:#fff"')}<span style="font-size:15px;font-weight:600">${st(p.Status)}</span></section>`;
    const base = { title: esc(p.name), say: `${off > 0 ? `${off} points behind plan` : 'On plan or ahead'}${late ? `, and ${late} days past the baseline` : ', inside the baseline dates'}.`, action: `<button class="b p"${on(() => go(S.from || 0))}>← Back to report</button>` };
    if (tab === TB[1]) { const ms = ['Plan', 'Build', 'Pilot', 'Roll-out'].flatMap((m, i) => { const v = Math.max(0, Math.min(100, p.done * 4 - i * 100)); return [['Agree the scope', 100], ['Do the work', v], ['Check with the users', Math.max(0, v - 20)]].map(([t, w], j) => ({ m, j, v, t, x: Math.min(v, Math.round(w)), o: PEOPLE[(p.name.length + i * 3 + t.length) % PEOPLE.length] })); });
      return { ...base, body: page('36px 200px 1fr', tabs, at(1, 24, 2, 1, viz('Progress by milestone', cols(ms.filter((x) => !x.j).map((x) => ({ n: x.m, v: [x.v], tip: `${x.m}\n${Math.round(x.v)}%` })), { w: 1180, h: 160, names: ['Progress'], cs: [COL.a], fmt: pct }))), at(1, 24, 3, 1, viz('Milestones and tasks', table('ms', ms, [{ t: 'Milestone', s: (x) => x.m, h: (x) => (x.j && !S.sort.ms ? '' : `<b>${x.m}</b>`) }, { t: 'Task', s: (x) => x.t, h: (x) => x.t }, { t: 'Owner', s: (x) => x.o, h: (x) => esc(x.o) }, { t: 'Task progress', w: '360px', s: (x) => x.x, h: (x) => dbar(x.x, 100, x.x + '%') }])))) }; }
    if (tab === TB[2]) return { ...base, body: page('36px 1fr 1fr', tabs, at(1, 24, 2, 1, viz('Updates of this project', table('pu', mine, [{ t: 'Update date', w: '150px', s: (n) => n.key, h: (n) => esc(n.date) }, { t: 'Update details', s: (n) => n.text, h: (n) => esc(n.text) }, { t: 'Next MVP', w: '320px', s: (n) => n.next, h: (n) => esc(n.next) }]))), at(1, 24, 3, 1, viz('Escalations of this project', table('pe', iss, [{ t: 'Status', w: '110px', s: (x) => x.State, h: (x) => st(x.State) }, { t: 'Escalation details', s: (x) => x.text, h: (x) => esc(x.text) }, { t: 'Needed intervention', s: (x) => x.need, h: (x) => esc(x.need) }, { t: 'Escalate to', w: '150px', s: (x) => x.to, h: (x) => esc(x.to) }])))) };
    if (tab === TB[3]) { if (!p.target) return { ...base, body: page('36px 120px', tabs, at(1, 24, 2, 1, viz('Revenue and KPIs', '<p class="msg">This is a non revenue project, so it has no revenue target.</p>'))) };
      const mo = MONTHS.map((m, i) => { const v = i < 10 ? Math.round((p.actual / 10) * (0.7 + ((i * 7) % 6) / 10)) : 0; return { n: m, v: [v], l: p.target / 12, tip: `${m}\nActual ${M(v)}\nTarget ${M(p.target / 12)}` }; });
      return { ...base, body: page('36px 150px 1fr', tabs, at(1, 16, 2, 1, cards([[M(p.target), 'Target'], [M(p.actual), 'Actual'], [M(Math.max(0, p.target - p.actual)), 'Gap', '', p.target > p.actual ? COL.bad : COL.deep]])), at(17, 8, 2, 1, viz('Target achieved', gauge((100 * p.actual) / p.target, 120, 100, pct, 380, 112))), at(1, 24, 3, 1, viz('Actual and target by month', cols(mo, { w: 1180, h: 390, names: ['Actual'], cs: [COL.a], line: 'Target', fmt: M })))) }; }
    return { ...base, body: page('36px 146px 160px 1fr', tabs,
      at(1, 24, 2, 1, viz('Project details', dl([['Department', esc(p.Department)], ['Region', p.Region], ['BU', p.BU], ['Entity', p.Entity], ['Sector', p.Sector], ['Category', p.Category], ['Subcategory', p.sub], ['Tier', p.Tier], ['Priority', p.Priority], ['Strategic', p.Strategic], ['Strategy type', p.Strategy || 'Related to Departmental Strategy'], ['Created', `${p.CMonth} ${p.CYear}`], ['Assigned to', p.owner], ['Followed up by', p.follow], ['SMO/PMO', p.pmo], ['Created by', p.creator]], 8))),
      at(1, 6, 3, 1, viz('Actual progress', gauge(p.done, 100, p.planned, pct), '', 'line = plan')), at(7, 6, 3, 1, viz('Planned progress', gauge(p.planned, 100, 0, pct))), at(13, 6, 3, 1, viz('SPI', gauge(p.spi, 120, 100, pct), '', started(p) ? (p.done >= p.planned ? 'ahead of schedule' : 'behind the plan') : 'not started')), at(19, 6, 3, 1, viz('Variance in days', gauge(late, 130, 0, (x) => Math.round(x)), '', late ? 'past the baseline' : 'inside the baseline')),
      at(1, 12, 4, 1, viz('Dates', hbar([{ n: 'Baseline', v: [days], c: COL.soft, tip: `${dt(s0)} to ${dt(e0)}` }, { n: p.Status === 'Completed' ? 'Actual' : 'Forecast', v: [days + late], c: late ? COL.bad : COL.a, tip: `${dt(s0)} to ${dt(+e0 + late * D)}` }], { names: ['Days'], cs: [COL.a], fmt: (x) => Math.round(x) + ' days', w: 578, h: 120, lw: 70, lab: 62, id: 'dates' }) + `<div style="flex:none;padding-top:8px">${dl([['Baseline start', dt(s0)], ['Project due', dt(e0)], ['Actual start', started(p) ? dt(s0) : 'Not started'], ['Actual end', p.Status === 'Completed' ? dt(e0) : 'Not finished']])}</div>`)),
      at(13, 12, 4, 1, viz('Objectives', dl([['Project objective', `Deliver ${esc(p.name)} for ${esc(p.Department)} and move the team to the new way of working.`], ['Main objective', esc(p.objective) + '.'], ['Actual and target value', p.target ? `Achieved ${pct((100 * p.actual) / p.target)} of the target (actual ${M(p.actual)}, target ${M(p.target)}).` : 'This is a non revenue project.']], 1)))) };
  };

  /* The pop-up pages of the report. Power BI calls them report page tooltips: a small hidden page that opens when you point at a mark.
     Each one gets the filters of the page and the bar you point at, so its numbers always belong to that bar. */
  const hasMoney = (a) => a.some((p) => p.target), two = (a, k, fn) => groups(a, k).map((q) => ({ n: q.n, v: fn(q.a) })).sort((x, y) => y.v - x.v).slice(0, 6), row2 = (...x) => `<div class="r2">${x.map((q) => `<div>${q}</div>`).join('')}</div>`;
  const kinds = (a) => `<table><tr><th>Category</th><th>Projects</th></tr>${tally(a, 'Category').map((x) => `<tr><td>${esc(x.n)}</td><td>${x.v[0]}</td></tr>`).join('')}</table>`, vals = (a) => (hasMoney(a) ? `<table><tr><th>Actual</th><th>Target</th></tr><tr><td>${M(sum(a, 'actual'))}</td><td>${M(sum(a, 'target'))}</td></tr></table>` : '<table><tr><th>Value</th></tr><tr><td>Non revenue</td></tr></table>');
  const small = (a) => gauge(avg(a, 'done'), 100, avg(a, 'planned'), pct, 150, 88);
  const entityPop = (a, n) => a.length ? { page: 'Entity profile', title: n, sub: many(a.length, 'project'), body: row2(`<h5>Average progress</h5>${small(a)}`, `<h5>Projects by category</h5>${kinds(a)}<h5>Expected value</h5>${vals(a)}`) } : null;
  const buPop = (a, n) => a.length ? { page: 'BU and department progress', title: n, sub: many(a.length, 'project'), body: row2(`<h5>Average progress by BU</h5>${mini(two(a, 'BU', (q) => avg(q, 'done')), pct, 100)}`, `<h5>Average progress by department</h5>${mini(two(a, 'Department', (q) => avg(q, 'done')), pct, 100)}`) } : null;
  const moneyPop = (a, n) => { const m = a.filter((p) => p.target), b = two(m, 'BU', (q) => sum(q, 'actual')), d = two(m, 'Department', (q) => sum(q, 'actual')); return m.length ? { page: 'BU and department revenue', title: n, sub: `${M(sum(m, 'actual'))} of ${M(sum(m, 'target'))} target`, body: row2(`<h5>Actual by BU</h5>${mini(b, M, Math.max(...b.map((x) => x.v)))}`, `<h5>Actual by department</h5>${mini(d, M, Math.max(...d.map((x) => x.v)))}`) } : null; };
  const projectPop = (n) => { const q = projects.find((x) => x.name === n); return q && { page: 'Project profile', title: q.name, sub: `${q.Department}, ${q.owner}`, body: row2(`<h5>Progress, line = plan</h5>${small([q])}`, `<table><tr><td>Status</td><td>${st(q.Status)}</td></tr><tr><td>Priority</td><td>${q.Priority}</td></tr><tr><td>SPI</td><td>${started(q) ? q.spi + '%' : 'n/a'}</td></tr></table><h5>Expected value</h5>${vals([q])}`) }; };
  const by = (f, make, keep = () => true) => (n) => { const k = typeof f === 'function' ? f() : f; return make(list(k).filter((p) => p[k] === n && keep(p)), n); }, noMoney = (p) => !p.target, onlyIn = (a, b) => (n) => (S.page === 2 ? b : a)(n);
  const pops = {
    'Average progress': by(() => DIM[S.opt.dim], entityPop), 'Number of projects': by(() => DIM[S.opt.dim], entityPop), 'Projects by status': onlyIn(by('Status', entityPop), by('Status', buPop, noMoney)),
    'Project list': projectPop, 'Projects, lowest score first': projectPop, 'List of assigned projects': projectPop,
    'Actual and target by month': by('TMonth', moneyPop), 'Revenue by region': by('Region', moneyPop), 'Revenue by subcategory': by('sub', moneyPop), 'Target by category': by('Category', moneyPop),
    'Average progress by region': by('Region', buPop, noMoney), 'Average progress by subcategory': by('sub', buPop, noMoney), 'Average progress by department': by('Department', entityPop, noMoney)
  };

  const control = AUDIT({ projects, MONTHS, started, open });

  start({
    pops, title: 'Projects dashboard', logo: '<path d="M3 15V9.500M9 15V6M15 15V2.500" stroke-width="3.500"/>', hint: 'Point at a bar to open a pop-up. Click it to filter, or select a project and open it.', source: [projects, role, news, issues, control.log], order: { AMonth: MONTHS, Range: control.RG,  Status: RANK, Month: MONTHS, TMonth: MONTHS, CMonth: MONTHS, Priority: ['Critical', 'High', 'Medium', 'Low'] },
    link: 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/enterprise-case-studies/projects-portfolio',
    /* The filter panel. The third value limits a group to some pages. */
    panel: [['Project', [['name', 'Project'], ['Status', 'Project status'], ['Category', 'Category'], ['sub', 'Subcategory'], ['Tier', 'Tier'], ['Priority', 'Priority'], ['Strategy', 'Related strategy'], ['Strategic', 'Strategic']]], ['Organisation', [['Department', 'Department'], ['Region', 'Region'], ['BU', 'BU'], ['Entity', 'Entity'], ['Sector', 'Sector'], ['owner', 'Assignee']]], ['Dates', [['TMonth', 'Month of target or actual'], ['CMonth', 'Creation month'], ['CYear', 'Creation year']]], ['People', [['Person', 'Person'], ['Role', 'Role']], [3]], ['Updates', [['Month', 'Update month']], [4]], ['Escalations', [['State', 'Escalation status'], ['Month', 'Escalation month'], ['Year', 'Year'], ['text', 'Reason']], [5]], ['Project control', [['AMonth', 'Audit month'], ['AYear', 'Audit year'], ['Range', 'SPI range'], ['Fields', 'Milestones']], [6, 7]]],
    pages: [{ name: 'Portfolio Overview', icon: '<path d="M2.500 2.500h5v5h-5zM10.500 2.500h5v5h-5zM2.500 10.500h5v5h-5zM10.500 10.500h5v5h-5z"/>', view: summary }, { name: 'Revenue & Cost Saving', icon: '<path d="M3 15.500v-5M9 15.500v-13M15 15.500v-8"/>', view: value }, { name: 'Enabling Projects', icon: '<circle cx="9" cy="9" r="6.500"/><path d="M6 9.300 8.200 11.500 12.300 7"/>', view: enabling }, { name: 'Resource Workload', icon: '<circle cx="9" cy="5.500" r="3"/><path d="M3 15.500c.5-3.500 3-5 6-5s5.500 1.500 6 5"/>', view: people }, { name: 'Progress Updates', icon: '<path d="M2.500 3h13v9.500h-7L5 15.500v-3H2.500z"/>', view: updates }, { name: 'Escalations', icon: '<path d="M9 2 16.500 15.500h-15zM9 7.500v3.500M9 13.200v.1"/>', view: escal }, { name: 'Monthly Audit', icon: '<path d="M9 2.500l5.500 2v4.500c0 3.300-2.300 5.500-5.500 6.500-3.200-1-5.500-3.200-5.500-6.500V4.500zM6.500 9l1.800 1.800 3.200-3.300"/>', view: control.audit }, { name: 'Monthly Snapshot', icon: '<path d="M2.500 3.500h13v11h-13zM2.500 7h13M7 7v7.500"/>', view: control.snap }, { name: 'Project', hidden: true, view: profile }]
  });
}
