/* A small report player. Each visual is placed with the same x, y, width and height as in the original report.
   Everything on the sheet is filtered by the slicers, the search box and the bar or slice you click. */
const Report = (function () {
  'use strict';
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const uniq = (a) => [...new Set(a)];
  const S = { page: 0, f: {}, pick: null, q: '', opt: {}, row: null, sort: {}, rg: {} };
  let R, H = [], TH = [];

  /* ---- numbers ---- */
  const sum = (a, k) => a.reduce((n, r) => n + (+r[k] || 0), 0), avg = (a, k) => (a.length ? sum(a, k) / a.length : 0);
  const short = (n) => (Math.abs(n) >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : Math.abs(n) >= 1e4 ? Math.round(n / 1e3) + 'K' : String(Math.round(n * 100) / 100));
  function group(rows, k, fn, sort = true) { const g = uniq(rows.map((r) => r[k])).filter((x) => x != null && x !== '').map((x) => ({ k: x, v: [].concat(fn(rows.filter((r) => r[k] === x))) })); return sort ? g.sort((a, b) => b.v[0] - a.v[0]) : g; }
  function rng(seed) { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; r.int = (a, b) => a + Math.floor(r() * (b - a + 1)); r.of = (a) => a[Math.floor(r() * a.length)]; return r; }

  /* Rows of one table after every filter that fits it. "skip" leaves out one field, so a chart keeps its other bars. */
  function rows(table, skip) {
    return R.data[table].filter((r) => Object.entries(S.f).every(([k, set]) => k === skip || !set.length || !(k in r) || set.includes(r[k]))
      && Object.entries(S.rg).every(([k, g]) => !(k in r) || (r[k] >= g[0] && r[k] <= g[1]))
      && (!S.pick || S.pick.k === skip || !(S.pick.k in r) || r[S.pick.k] === S.pick.v)
      && (!S.q || !R.search || !(R.search in r) || String(r[R.search]).toLowerCase().includes(S.q.toLowerCase())));
  }

  /* ---- drawing helpers ---- */
  const hit = (fn) => { H.push(fn); return H.length - 1; };
  const tip = (t) => ` data-tip="${esc(t)}"`, tipHtml = (t, fn) => { TH.push(fn); return ` data-tip="${esc(t)}" data-th="${TH.length - 1}"`; };
  const head = (o) => (o.t ? `<div class="t${o.line ? ' line' : ''}" style="font:${o.tw || 600} ${o.ts || 14}px ${o.tf || 'var(--ui)'};color:${o.tc || '#252423'};text-align:${o.ta || 'center'}${o.tp ? `;padding:${o.tp}` : ''}">${esc(o.t)}${o.s ? `<small style="color:${o.sc || o.tc};font-family:var(--ui)">${esc(o.s)}</small>` : ''}</div>` : '');
  const box = (o) => (o.box ? `background:${o.box === true ? '#fff' : o.box};` : '') + (o.bd ? `border:${o.bd};` : '') + (o.r ? `border-radius:${o.r}px;` : '') + (o.sh ? `box-shadow:${o.sh === 1 || o.sh === true ? '0 3px 9px rgba(0,0,0,.18)' : o.sh};` : '');
  const legend = (o, w, y, at = 'middle') => { if (!o.legend) return ''; const L = o.legend.map((l) => l.length * 6.4 + 24), tot = L.reduce((a, b) => a + b, 0); let x = at === 'middle' ? (w - tot) / 2 : 6; return o.legend.map((l, i) => { const s = `<circle cx="${x + 5}" cy="${y}" r="4" fill="${o.c[i]}"/><text x="${x + 13}" y="${y + 4}" font-size="12" fill="#605e5c">${esc(l)}</text>`; x += L[i]; return s; }).join(''); };
  const click = (field, v) => (field ? ` class="hit${S.pick && S.pick.k === field && S.pick.v !== v ? ' dim' : ''}" tabindex="0" role="button" data-h="${hit(() => { S.pick = S.pick && S.pick.k === field && S.pick.v === v ? null : { k: field, v }; })}"` : '');
  const cut = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

  const V = {
    shape: (o) => `<div style="flex:1;${box(o)}${o.st || ''}"></div>`,
    text: (o) => `<div style="flex:1;display:flex;align-items:center;justify-content:${o.a || 'flex-start'};font:${o.tw || 600} ${o.ts || 20}px ${o.tf || 'var(--ui)'};color:${o.tc || '#252423'};padding:0 8px;${box(o)}">${esc(o.t)}</div>`,
    icon: (o) => o.svg,
    nav: (o) => `<div class="nav" style="gap:${o.gap || 0}px;font-size:${o.ts || 14}px">${o.items.map((n) => { const i = R.pages.findIndex((p) => p.name === n || p.nav === n), on = i === S.page; return `<button data-h="${hit(() => go(i))}"${on ? ' aria-current="page"' : ''} style="${on ? `background:${o.on};color:#fff;border-color:${o.on};font-weight:600;` : ''}${!on && o.offc ? `color:${o.offc};font-weight:700;` : ''}${o.nb ? 'border-color:transparent;' : ''}${!on && o.offb ? `background:${o.offb};` : ''}${o.bst || ''}">${esc(n)}</button>`; }).join('')}</div>`,
    tiles: (o) => { const cur = S.opt[o.key] || o.items[0]; return `<div class="tiles" style="grid-template-columns:repeat(${o.cols || o.items.length},1fr);gap:${o.gap || 0}px;font-size:${o.ts || 13}px">${o.items.map((n) => `<button data-h="${hit(() => { S.opt[o.key] = n; })}" aria-pressed="${cur === n}" style="${o.ta ? `text-align:${o.ta};padding-left:12px;` : ''}border:1px solid ${o.bc || '#d5d5d5'};border-radius:${o.r || 0}px;background:${cur === n ? o.on : o.off || '#fff'};color:${cur === n ? '#fff' : o.c || '#252423'};${o.b || cur === n ? 'font-weight:600' : ''}">${esc(n)}</button>`).join('')}</div>`; },
    slicer: (o, id) => { const v = S.f[o.f] || []; return `<button class="sl" data-menu="${esc(o.f)}" data-tb="${o.from || R.main}" aria-haspopup="listbox"${o.pad ? ` style="padding:${o.pad}"` : ''}><b style="color:${o.lc || '#252423'};font-size:${o.ls || 13}px">${esc(o.l)}</b><span style="color:${o.vc || '#605e5c'};${o.is ? `font-size:${o.is}px;` : ''}${o.grey ? 'background:#E6E6E6;border-color:#E6E6E6;' : ''}">${esc(v.length ? cut(v.length > 1 ? 'Multiple selections' : String(v[0]), Math.floor((o.w - 38) / (o.is ? o.is * 0.56 : 7.6))) : 'All')}</span></button>`; },
    check: (o) => { const on = (S.f[o.f] || []).length > 0; return `<button class="ck" aria-pressed="${on}" data-h="${hit(() => { S.f[o.f] = on ? [] : [o.v]; })}" style="color:${o.tc || '#8a5a4c'};font-size:14px"><i></i>${esc(o.t)}</button>`; },
    search: (o) => `<input class="search" type="search" placeholder="${esc(o.t)}" aria-label="${esc(o.t)}" value="${esc(S.q)}">`,
    btn: (o) => { const off = o.need && !(o.ok ? o.ok(S) : S.row); return `<button class="btn" ${off ? 'title="Select a row or a bar first"' : ''} data-h="${hit(() => { if (off) say(o.need); else o.go(S, go); })}" style="${box(o)}font-size:${o.ts || 14}px;color:${o.tc || '#605e5c'};${o.on && o.on(S) ? `background:${o.onc};color:#fff;` : ''}">${o.i ? o.i + ' ' : ''}${esc(o.t)}</button>`; },
    cards: (o) => `<div class="cards" style="flex-direction:${o.dir || 'row'};gap:${o.gap || 0}px;${o.gap ? '' : box(o)}">${o.items().map(([v, l, c]) => `<div style="${o.gap ? box(o) : ''}${c && c.bg ? 'background:' + c.bg + ';' : ''}${o.sep ? 'border-left:2px solid ' + o.sep + ';' : ''}${o.left ? 'align-items:flex-start;padding-left:12px;' : ''}">${o.top ? `<span style="font-size:${o.ls || 14}px;color:${o.lc || '#605e5c'}">${esc(l)}</span>` : ''}<b style="font:${o.vw || 600} ${o.vs || 24}px var(--din);color:${o.vc || '#252423'}">${esc(v)}</b>${o.top ? '' : `<span style="font-size:${o.ls || 14}px;color:${o.lc || '#605e5c'}">${esc(l)}</span>`}</div>`).join('')}</div>`,
    facts: (o) => `<div style="display:grid;grid-template-columns:repeat(${o.cols},1fr);align-content:space-evenly;flex:1;padding:0 6px;text-align:${o.a || 'left'}">${o.items().map(([l, v]) => `<div style="min-width:0;padding:2px 8px;${o.sep ? 'border-left:1px solid #ccc' : ''}"><div style="font-size:${o.ls || 14}px;color:#605e5c">${esc(l)}</div><div style="font:600 ${o.vs || 19}px var(--din);color:${o.vc || '#05484C'}">${esc(v)}</div></div>`).join('')}</div>`,
    html: (o) => `<div style="flex:1;overflow:auto;${o.st || ''}">${o.html()}</div>`,
    gauge(o) {
      const w = o.w - 8, h = o.h - 28, rr = Math.min(w / 2, h - (o.mm ? 16 : 4)) - 2, ri = rr * (o.thin || 0.66), v = o.v(), p = Math.max(0, Math.min(1, v / (o.max || 100))), cx = w / 2, cy = h - (o.mm ? 16 : 3);
      const arc = (a, b, c) => { const q = (r, t) => [cx - r * Math.cos(Math.PI * t), cy - r * Math.sin(Math.PI * t)].map((n) => n.toFixed(1)).join(' '); return `<path d="M${q(rr, a)}A${rr} ${rr} 0 0 1 ${q(rr, b)}L${q(ri, b)}A${ri} ${ri} 0 0 0 ${q(ri, a)}Z" fill="${c}"/>`; };
      return `<div class="fill"${tip(o.t + ': ' + o.fmt(v))}><svg viewBox="0 0 ${w} ${h}">${arc(0, 1, '#E5E0DA')}${p > 0.004 ? arc(0, p, o.c) : ''}<text x="${cx}" y="${cy - rr * 0.1}" text-anchor="middle" font-size="${o.vs || Math.max(14, rr * 0.26)}" fill="#777" style="font-family:var(--din)">${esc(o.fmt(v))}</text>${o.mm ? `<text x="${cx - (rr + ri) / 2}" y="${h - 3}" text-anchor="middle" font-size="11" font-weight="600">${o.mm[0]}</text><text x="${cx + (rr + ri) / 2}" y="${h - 3}" text-anchor="middle" font-size="11" font-weight="600">${o.mm[1]}</text>` : ''}</svg></div>`;
    },
    /* Horizontal bars, one or more per row. A long list scrolls, as in Power BI. */
    hbar(o) {
      const d = o.d(), w = o.w - 14, h = o.h - (o.t ? (o.s ? 46 : 28) : 4), n = (d[0] || { v: [1] }).v.length, top = o.legend ? 24 : 6, bh = o.bh || Math.max(n > 1 ? 12 : 16, Math.min(26, (h - top) / Math.max(d.length, 1) / (n + (o.pad || 0.45)))), step = bh * (n + (o.pad || 0.45)), full = Math.max(h, top + step * d.length + 4);
      const lw = o.lw || 150, max = Math.max(1, o.max || 0, ...d.flatMap((x) => x.v)), bw = w - lw - (o.lab || 56), fs = o.fs || 12;
      return `<div class="fill"><div class="tw" style="overflow-x:hidden"><svg viewBox="0 0 ${w} ${full}" style="height:${full}px;width:${w}px">${legend(o, w, 10)}${d.map((x, i) => { const y = top + i * step; return `<g${click(o.f, x.k)}${tip(x.k + ': ' + x.v.map((v, j) => (o.legend ? o.legend[j] + ' ' : '') + o.fmt(v)).join(', '))}><rect x="0" y="${y}" width="${w}" height="${step}" fill="transparent"/><text x="${lw - 6}" y="${y + (bh * n) / 2 + fs * 0.36}" text-anchor="end" font-size="${fs}" fill="${o.kc || '#252423'}">${esc(cut(String(x.k), Math.floor(lw / (fs * 0.53))))}</text>${x.v.map((v, j) => { const b = Math.max(v > 0 ? 1.5 : 0, (bw * v) / max), l = o.fmt(v); return `<rect x="${lw}" y="${y + j * bh}" width="${b}" height="${bh - 1}" fill="${o.c[j]}"/>${o.lb ? `<rect x="${lw + b + 4}" y="${y + j * bh + (bh - fs - 3) / 2}" width="${l.length * fs * 0.6 + 6}" height="${fs + 3}" fill="${o.lb}"/>` : ''}<text x="${lw + b + 7}" y="${y + j * bh + bh / 2 + fs * 0.36}" font-size="${fs - (n > 1 ? 1 : 0)}" font-weight="600" fill="#444">${esc(l)}</text>`; }).join('')}</g>`; }).join('')}</svg></div></div>`;
    },
    vbar(o) {
      const d = o.d(), w = o.w, h = o.h - 46, max = Math.max(1, ...d.flatMap((x) => x.v)), gw = w / Math.max(1, d.length), bw = Math.min(56, gw / 3), H0 = h - 62;
      return `<div class="fill"><svg viewBox="0 0 ${w} ${h}">${legend(o, w, 10)}${d.map((x, i) => { const cx = gw * i + gw / 2; return `<g${click(o.f, x.k)}${tip(x.k + ': ' + x.v.map((v, j) => o.legend[j] + ' ' + o.fmt(v)).join(', '))}><rect x="${gw * i}" y="24" width="${gw}" height="${h - 24}" fill="transparent"/>${x.v.map((v, j) => { const b = (H0 * v) / max, X = cx - bw + j * bw; return `<rect x="${X}" y="${h - 22 - b}" width="${bw - 1}" height="${b}" fill="${o.c[j]}"/><text x="${X + bw / 2}" y="${h - 27 - b}" text-anchor="middle" font-size="11" font-weight="600" fill="#555">${esc(o.fmt(v))}</text>`; }).join('')}<text x="${cx}" y="${h - 6}" text-anchor="middle" font-size="12" font-weight="600">${esc(x.k)}</text></g>`; }).join('')}</svg></div>`;
    },
    ring(o) {
      const d = o.d().filter((x) => x.v[0] > 0), w = o.w, h = o.h - (o.t ? (o.s ? 46 : 30) : 4), tot = d.reduce((n, x) => n + x.v[0], 0) || 1, side = o.lg === 'left' ? 130 : o.lg === 'right' ? -150 : 0, top = o.lg === 'top' ? 26 : 4;
      const cx = w / 2 + side / 2, cy = top + (h - top) / 2, rr = Math.min((w - Math.abs(side)) / 2 - (o.lp || 62), (h - top) / 2 - 18), ri = rr * (o.hole == null ? 0.58 : o.hole); let a = 0;
      const P = (r, t) => [cx + r * Math.sin(2 * Math.PI * t), cy - r * Math.cos(2 * Math.PI * t)].map((n) => n.toFixed(1)).join(' ');
      const col = (k, i) => (o.cm && o.cm[k]) || o.c[i % o.c.length];
      const g = d.map((x, i) => { const p = Math.min(0.9999, x.v[0] / tot), b = a + p, m = (a + b) / 2, big = p > 0.5 ? 1 : 0, s = `<g${click(o.f, x.k)}${tip(x.k + ': ' + o.fmt(x.v[0], p))}><path d="M${P(rr, a)}A${rr} ${rr} 0 ${big} 1 ${P(rr, b)}L${P(ri, b)}A${ri} ${ri} 0 ${big} 0 ${P(ri, a)}Z" fill="${col(x.k, i)}" stroke="#fff"/>${p > 0.03 ? `<text x="${cx + (rr + 9) * Math.sin(2 * Math.PI * m)}" y="${cy - (rr + 9) * Math.cos(2 * Math.PI * m) + 4}" text-anchor="${Math.sin(2 * Math.PI * m) < 0 ? 'end' : 'start'}" font-size="${o.fs || 12}" font-weight="${o.fw || 600}" fill="#444">${esc((o.kl ? x.k + ' ' : '') + o.fmt(x.v[0], p))}</text>` : ''}</g>`; a = b; return s; }).join('');
      const L = !o.lg ? '' : o.lg === 'top' ? legend({ legend: d.map((x) => x.k), c: d.map((x, i) => col(x.k, i)) }, w, 12) : d.map((x, i) => `<circle cx="${o.lg === 'left' ? 9 : w - 142}" cy="${14 + i * 21 + (o.lg === 'right' ? h * 0.32 : 0)}" r="4" fill="${col(x.k, i)}"/><text x="${o.lg === 'left' ? 18 : w - 132}" y="${18 + i * 21 + (o.lg === 'right' ? h * 0.32 : 0)}" font-size="12.5" fill="#605e5c">${esc(x.k)}</text>`).join('');
      return `<div class="fill"><svg viewBox="0 0 ${w} ${h}">${L}${g}</svg></div>`;
    },
    funnel(o) {
      const d = o.d(), w = o.w, h = o.h - 28, st = h / Math.max(1, d.length), max = Math.max(1, ...d.map((x) => x.v[0])), lw = 155, mid = lw + (w - lw - 10) / 2, bw = w - lw - 60;
      return `<div class="fill"><svg viewBox="0 0 ${w} ${h}">${d.map((x, i) => { const b = (bw * x.v[0]) / max; return `<g${click(o.f, x.k)}${tip(x.k + ': ' + o.fmt(x.v[0]))}><rect x="0" y="${i * st}" width="${w}" height="${st}" fill="transparent"/><text x="2" y="${i * st + st / 2 + 4}" font-size="13" fill="#7D5549">${esc(x.k)}</text><rect x="${mid - b / 2}" y="${i * st + 1}" width="${b}" height="${st - 3}" fill="${o.c[0]}"/><text x="${mid + b / 2 + 5}" y="${i * st + st / 2 + 4}" font-size="12" font-weight="700">${o.fmt(x.v[0])}</text></g>`; }).join('')}</svg></div>`;
    },
    area(o) {
      const d = o.d(), w = o.w, h = o.h - 30, n = o.legend.length, max = Math.max(1, ...d.map((x) => x.v.reduce((a, b) => a + b, 0))) * 1.05, X = (i) => 42 + ((w - 84) * i) / Math.max(1, d.length - 1), Y = (v) => h - 34 - ((h - 62) * v) / max, base = d.map(() => 0); let out = '';
      for (let j = 0; j < n; j++) { const lo = base.slice(); d.forEach((x, i) => { base[i] += x.v[j]; }); out += `<path d="M${d.map((x, i) => X(i) + ' ' + Y(base[i])).join('L')}L${d.map((x, i) => X(i) + ' ' + Y(lo[i])).reverse().join('L')}Z" fill="${o.c[j]}" fill-opacity=".45"/><path d="M${d.map((x, i) => X(i) + ' ' + Y(base[i])).join('L')}" fill="none" stroke="${o.c[j]}" stroke-width="1.5"/>${d.map((x, i) => (x.v[j] ? `<text x="${X(i)}" y="${Y(lo[i] + x.v[j] * 0.72) + 3}" text-anchor="middle" font-size="10" fill="#333">${o.fmt(x.v[j])}</text>` : '')).join('')}`; }
      return `<div class="fill"><svg viewBox="0 0 ${w} ${h}">${legend(o, w, 10)}${out}${d.map((x, i) => `<text x="${X(i)}" y="${h - 14}" text-anchor="middle" font-size="12"${tip(x.k + ': ' + x.v.map((v, j) => o.legend[j] + ' ' + o.fmt(v)).join(', '))}>${esc(x.k)}</text>`).join('')}</svg></div>`;
    },
    /* group: the first n columns are written once for equal rows, as in a matrix */
    table(o, id) {
      let d = o.rows(); const c = o.cols, W = c.reduce((n, x) => n + x[1], 0), so = S.sort[id], val = (r, x) => (typeof x[2] === 'function' ? x[2](r) : r[x[2]]);
      if (so) d = d.slice().sort((a, b) => { const p = val(a, c[so.i]), q = val(b, c[so.i]); return (typeof p === 'number' && typeof q === 'number' ? p - q : String(p).localeCompare(String(q))) * so.d; });
      const lim = d.slice(0, 120), G = o.group || 0, border = o.grid || '#0A6E78'; let prev = [];
      return `<div class="fill"><div class="tw"><table style="width:${Math.max(W, o.w - 16)}px;font-size:${o.fs || 13}px;color:${o.bc || '#05484C'}${o.cp != null ? `;--cp:${o.cp}px` : ''}"><colgroup>${c.map((x) => `<col style="width:${x[1]}px">`).join('')}</colgroup><thead><tr>${c.map((x, i) => `<th style="background:${o.hb || '#0A6E78'};color:${o.hc || '#fff'};border-right:1px solid ${o.hb ? '#fff' : '#fff6'};${o.hl ? 'border-bottom:1.5px solid ' + o.hl + ';text-align:left;' : ''}"${so && so.i === i ? ` aria-sort="${so.d > 0 ? 'ascending' : 'descending'}"` : ''}><button data-h="${hit(() => { S.sort[id] = { i, d: so && so.i === i ? -so.d : 1 }; })}" style="text-align:${x[4] || (o.hl ? 'left' : 'center')}">${esc(x[0])}${so && so.i === i ? (so.d > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead><tbody>${lim.map((r, ri) => { let same = true; const key = o.key && r[o.key];
        const tr = c.map((x, i) => { const v = val(r, x); let t = v; if (i < G) { same = same && prev[i] === v && ri > 0; t = same ? '' : v; prev[i] = v; if (!same) prev.length = i + 1; } const st = x[3] ? x[3](v, r) : ''; return `<td style="${i < G && t === '' ? '' : `border-top:1px solid ${border}55;`}${o.vl ? `border-right:1px solid ${border}66;` : ''}${i < G ? 'font-weight:600;' : ''}${typeof v === 'number' && !o.nl ? 'text-align:center;' : ''}${st}">${esc(t)}</td>`; }).join('');
        return `<tr${o.key ? ` class="pick${S.row === key ? ' on' : ''}" tabindex="0" data-h="${hit(() => { S.row = S.row === key ? null : key; })}"` : ''} style="background:${ri % 2 && o.alt ? o.alt : o.bg || '#fff'}">${tr}</tr>`; }).join('') || `<tr><td colspan="${c.length}" style="text-align:center;padding:20px">No rows for this selection</td></tr>`}</tbody>${o.total ? `<tfoot><tr>${o.total(d).map((t, i) => `<td style="border-top:1.5px solid ${border};text-align:${(c[i] && c[i][4]) || 'center'}">${esc(t)}</td>`).join('')}</tr></tfoot>` : ''}</table></div></div>`;
    }
  };

  /* ---- the page ---- */
  let fit, sheet, menu, tipEl;
  function go(i) { if (i < 0) return; S.page = i; S.q = ''; S.pick = null; history.replaceState(null, '', '#' + encodeURIComponent(R.pages[i].name)); }
  function say(t) { tipEl.innerHTML = esc(t); tipEl.hidden = false; tipEl.style.left = innerWidth / 2 - 120 + 'px'; tipEl.style.top = '60px'; clearTimeout(say.t); say.t = setTimeout(() => { tipEl.hidden = true; }, 2600); }
  function draw() {
    const p = R.pages[S.page], [W, Hh] = p.size || R.size; H = []; TH = [];
    const keep = [...sheet.querySelectorAll('.tw')].map((e) => [e.scrollTop, e.scrollLeft]), same = sheet.dataset.page === String(S.page), act = document.activeElement, isQ = act && act.matches && act.matches('.search'), at = isQ ? act.selectionStart : 0, back = !isQ && act && act.dataset && act.dataset.h;
    sheet.innerHTML = p.v(R.kit).filter(Boolean).map(([k, x, y, w, h, o = {}], i) => { const q = { ...(R.style && R.style[k]), ...o, w, h }; return `<div class="v" data-k="${k}" style="left:${x - (p.ox || 0)}px;top:${y - (p.oy == null ? R.oy || 0 : p.oy)}px;width:${w}px;height:${h}px;${/^(text|shape|btn|cards|check|search)$/.test(k) ? '' : box(q)}">${/^(text|btn|check|search)$/.test(k) ? '' : head(q)}${V[k](q, S.page + ':' + i)}</div>`; }).join('');
    sheet.style.background = p.bg || R.bg || ''; sheet.dataset.page = S.page; sheet.style.width = W + 'px'; sheet.style.height = Hh + 'px'; size();
    if (same) [...sheet.querySelectorAll('.tw')].forEach((e, i) => { if (keep[i]) { e.scrollTop = keep[i][0]; e.scrollLeft = keep[i][1]; } });
    if (isQ) { const q = sheet.querySelector('.search'); if (q) { q.focus(); q.setSelectionRange(at, at); } } else if (back && same) { const b = sheet.querySelector(`[data-h="${back}"]`); if (b) b.focus({ preventScroll: true }); }
    document.querySelector('.tabs').innerHTML = R.pages.map((g, i) => (g.hidden ? '' : `<button data-page="${i}"${i === S.page ? ' aria-current="page"' : ''}>${esc(g.name)}</button>`)).join('');
  }
  /* The sheet keeps its shape and scales to the window. On a phone it stays readable and scrolls sideways. */
  function size() { const p = R.pages[S.page], [W, Hh] = p.size || R.size, st = document.querySelector('.stage'), z = Math.max(0.56, Math.min(1.25, (st.clientWidth - 26) / W)); sheet.style.transform = `scale(${z})`; fit.style.width = W * z + 'px'; fit.style.height = Hh * z + 'px'; S.z = z; }
  function openMenu(b) {
    const f = b.dataset.menu, was = menu && menu.dataset.f === f; closeMenu(); if (was) return;
    const all = uniq(R.data[b.dataset.tb].map((r) => r[f])).filter((x) => x != null && x !== ''), list = (R.order && R.order[f]) || all.sort((x, y) => String(x).localeCompare(String(y))), r = b.getBoundingClientRect(), v = S.f[f] || [];
    menu = document.createElement('div'); menu.className = 'menu'; menu.dataset.f = f; menu.dataset.tb = b.dataset.tb; menu.setAttribute('role', 'listbox');
    menu.innerHTML = (list.length > 60 ? '<input type="search" placeholder="Search" aria-label="Search the list">' : '') + `<button data-v="" role="option" aria-checked="${!v.length}"><i></i>All</button>` + list.map((x) => `<button data-v="${esc(x)}" role="option" aria-checked="${v.includes(x)}"><i></i>${esc(x)}</button>`).join('');
    document.body.appendChild(menu); menu.style.position = 'fixed'; menu.style.left = Math.max(4, Math.min(r.left, innerWidth - menu.offsetWidth - 6)) + 'px'; menu.style.top = Math.min(r.bottom + 2, innerHeight - menu.offsetHeight - 6) + 'px'; menu.style.minWidth = r.width + 'px'; menu.querySelector('input,button').focus();
    const q = menu.querySelector('input'); if (q) q.oninput = () => menu.querySelectorAll('button').forEach((x) => { x.hidden = !x.textContent.toLowerCase().includes(q.value.toLowerCase()); });
  }
  function closeMenu() { if (menu) { menu.remove(); menu = null; } }
  function onClick(e) {
    const o = menu && e.target.closest('.menu button');
    if (o) { const f = menu.dataset.f, t = R.data[menu.dataset.tb], v = o.dataset.v, real = v && uniq(t.map((r) => r[f])).find((x) => String(x) === v), cur = S.f[f] || []; S.f[f] = !v ? [] : e.ctrlKey || e.metaKey ? (cur.includes(real) ? cur.filter((x) => x !== real) : [...cur, real]) : cur.length === 1 && cur[0] === real ? [] : [real]; closeMenu(); draw(); const b = sheet.querySelector(`[data-menu="${CSS.escape(f)}"]`); if (b) b.focus(); return; }
    if (menu && e.target.closest('.menu')) return;
    const s = e.target.closest('[data-menu]'); if (s) return openMenu(s); closeMenu();
    const t = e.target.closest('.tabs [data-page]'); if (t) { go(+t.dataset.page); return draw(); }
    const h = e.target.closest('[data-h]'); if (h) { H[+h.dataset.h](); draw(); }
  }
  function start(def) {
    R = def; R.kit = { S, rows, sum, avg, group, short, uniq, go };
    document.title = def.title + ' | Demo';
    document.body.insertAdjacentHTML('beforeend', `<div class="note"><span><b>Demo with sample data.</b> ${def.hint || 'Use the filters, click a bar, or change the page.'}</span><button id="tour" class="gt-start" type="button">▶ Guided tour</button><a href="${def.home || 'https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/enterprise-case-studies/' + (location.pathname.split('/').slice(-2)[0] || '')}">About this project</a></div><div class="stage"><div class="fit"><div class="sheet"></div></div></div><nav class="tabs" aria-label="Report pages"></nav><div class="tip" role="status" hidden></div>`);
    fit = document.querySelector('.fit'); sheet = document.querySelector('.sheet'); tipEl = document.querySelector('.tip');
    if (R.font) { sheet.style.setProperty('--ui', R.font); sheet.style.setProperty('--din', R.font); sheet.style.fontFamily = 'var(--ui)'; }
    const i = R.pages.findIndex((p) => p.name === decodeURIComponent(location.hash.slice(1))); if (i > 0) S.page = i;
    if (def.init) def.init(S); draw(); addEventListener('resize', () => { closeMenu(); size(); });
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g.hit,tr.pick')) { e.preventDefault(); H[+e.target.dataset.h](); draw(); } });
    document.addEventListener('input', (e) => { if (e.target.matches('.search')) { S.q = e.target.value; draw(); } });
    document.addEventListener('change', (e) => { const t = e.target; if (!t.dataset || !t.dataset.rg || !t.value) return; const [lo, hi] = R.range[t.dataset.rg], g = (S.rg[t.dataset.rg] || [lo, hi]).slice(), v = t.type === 'range' ? new Date(Date.parse(lo) + t.value * 864e5).toISOString().slice(0, 10) : t.value, side = +t.dataset.side; g[side] = v < lo ? lo : v > hi ? hi : v; if (g[0] > g[1]) g[1 - side] = g[side]; S.rg[t.dataset.rg] = g; draw(); });
    document.addEventListener('pointermove', (e) => { const t = e.pointerType === 'mouse' && e.target.closest && e.target.closest('[data-tip]'); if (!t) { if (tipEl.dataset.m) { tipEl.hidden = true; tipEl.dataset.m = ''; } return; } if (t.dataset.th) tipEl.innerHTML = TH[+t.dataset.th](); else tipEl.textContent = t.dataset.tip; tipEl.dataset.m = 1; tipEl.hidden = false; tipEl.style.left = Math.min(e.clientX + 14, innerWidth - tipEl.offsetWidth - 8) + 'px'; tipEl.style.top = Math.min(e.clientY + 14, innerHeight - tipEl.offsetHeight - 8) + 'px'; });
  }
  /* More visuals live in charts.js. They use the same helpers. */
  const add = (fn) => Object.assign(V, fn({ S, esc, uniq, sum, avg, short, hit, tip, tipHtml, box, click, cut, range: () => R.range }));
  return { start, rng, sum, avg, group, short, uniq, add, kitVis: (k, o) => V[k](o), state: S, draw: () => draw() };
})();
