/* Report player: filters, cross-highlighting, sorting, drill-through and a phone layout. */
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sum = (a, k) => a.reduce((n, r) => n + (+r[k] || 0), 0), avg = (a, k) => (a.length ? sum(a, k) / a.length : 0), uniq = (a) => [...new Set(a)];
const pct = (n) => Math.round(n) + '%', M = (n) => (Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : Math.abs(n) >= 1e3 ? Math.round(n / 1e3) + 'K' : String(Math.round(n)));
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const S = { page: 0, f: {}, q: '', row: null, opt: {}, sort: {}, pane: false };
let R, H = [];
const on = (fn) => ` data-h="${H.push(fn) - 1}"`, tip = (t) => ` data-tip="${esc(t)}"`;
/* Every slicer and clicked mark is a filter. "skip" keeps a chart's other bars, faded. */
const rows = (table, skip) => table.filter((r) => Object.entries(S.f).every(([k, v]) => k === skip || !v.length || !(k in r) || v.includes(r[k])) && (!S.range || !r.date || (r.date >= S.range[0] && r.date <= S.range[1])));
const has = (k, v) => (S.f[k] || []).includes(v), toggle = (k, v) => () => { S.f[k] = has(k, v) && S.f[k].length === 1 ? [] : [v]; };
const faded = (k, v) => ((S.f[k] || []).length && !has(k, v) ? ' dim' : '');
const groups = (a, k) => uniq(a.map((r) => r[k])).filter(Boolean).map((n) => ({ n, a: a.filter((r) => r[k] === n) }));

/* ---- Visuals. Each one draws a standard Power BI visual at its size on the 1280 x 720 page. ---- */
const COL = { a: '#007F8F', b: '#D98A0B', c: '#2F5FA8', d: '#C0563F', soft: '#A9CFD2', bad: '#C2362B', warn: '#D98A0B', grid: '#DCE3E4', mut: '#56656B', ink: '#0B3F44', deep: '#05484C', grey: '#9AA8AC', tint: '#E3F0F0' };
/* Call this first in a report: it sets the colours of that report. */
function theme(t) { Object.assign(COL, { a: t.brand, soft: t.second, deep: t.deep, ink: t.ink, tint: t.tint }); const s = document.documentElement.style; s.setProperty('--brand', t.brand); s.setProperty('--deep', t.deep); }
const rng = (s) => { const r = () => (s = (s * 16807) % 2147483647) / 2147483647; r.int = (a, b) => a + Math.floor(r() * (b - a + 1)); r.of = (a) => a[Math.floor(r() * a.length)]; return r; };
const f1 = (n) => +n.toFixed(1), nice = (m) => { if (m > 1 && m <= 12) return Math.ceil(m / 4 - 1e-9) * 4; const p = 10 ** Math.floor(Math.log10(m || 1)), k = (m || 1) / p; return [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 6, 8, 10].find((x) => k <= x + 1e-9) * p; };
const T = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${o.s || 12}" fill="${o.c || COL.mut}" text-anchor="${o.a || 'start'}"${o.w ? ` font-weight="${o.w}"` : ''}>${esc(t)}</text>`;
/* Axis labels are never cut: the label area grows first, then a label breaks into lines, then it turns. */
const PEN = document.createElement('canvas').getContext('2d'), tw = (t, s = 12) => { PEN.font = `${s}px "Segoe UI",Selawik,"Open Sans",system-ui,sans-serif`; return PEN.measureText(String(t)).width; };
const wrap = (t, w, s = 12) => String(t).split(/(?<=[\s/])/).reduce((a, q) => { const l = a.length - 1; if (l >= 0 && tw((a[l] + q).trim(), s) <= w) a[l] += q; else a.push(q); return a; }, []).map((q) => q.trim());
const fits = (L, w, max, s = 12) => L.length <= max && L.every((q) => tw(q, s) <= w);
const TL = (x, y, L, o = {}) => L.map((q, i) => T(x, y + 4 + (i - (L.length - 1) / 2) * 13, q, o)).join('');
/* Labels at the left of a bar chart: gives the width of the label area and the lines of each label */
function side(names, lw, W) {
  const one = Math.max(0, ...names.map((n) => tw(n))) + 10; if (one <= Math.max(lw, W * 0.36)) return { lw: Math.max(lw, Math.ceil(one)), L: names.map((n) => [String(n)]), k: 1 };
  for (const k of [2, 3]) for (let w = lw; w <= W * 0.46; w += 4) { const L = names.map((n) => wrap(n, w - 10)); if (L.every((q) => fits(q, w - 10, k))) return { lw: w, L, k: Math.max(...L.map((q) => q.length)) }; }
  return { lw: Math.ceil(Math.min(one, W * 0.6)), L: names.map((n) => [String(n)]), k: 1 };
}
/* Labels under a column or line chart: one line, more lines, or turned. Gives the space they need and a function that draws them */
function under(names, gw, H) {
  names = names.map(String); for (const s of [12, 11]) for (const k of [1, 2, 3]) { const L = names.map((n) => wrap(n, gw - 4, s)); if (k * 13 < H * 0.3 && L.every((q) => fits(q, gw - 4, k, s))) { const m = Math.max(...L.map((q) => q.length)); return { bot: 7 + 13 * m, put: (i, x, h) => L[i].map((q, j) => T(x, h - 13 * m + 8 + j * 13, q, { a: 'middle', s })).join('') }; } }
  const s = 11, w = Math.max(...names.map((n) => tw(n, s))), a = gw < 16 || w < 34 ? 90 : 40, rad = (a * Math.PI) / 180, bot = Math.ceil(w * Math.sin(rad) + 11 * Math.cos(rad) + 6);
  return { bot, put: (i, x, h) => { const X = f1(x + (a === 90 ? 4 : 5)), Y = f1(h - bot + (a === 90 ? 4 : 12)); return T(X, Y, names[i], { a: 'end', s }).replace('<text', `<text transform="rotate(${-a} ${X} ${Y})"`); } };
}
const svg = (w, h, b) => `<div class="z"><svg viewBox="0 0 ${w} ${h}" style="--w:${w}px">${b}</svg></div>`;
const legend = (items, x, y, w) => { const len = items.map(([n]) => n.length * 6.5 + 15), all = len.reduce((a, b) => a + b, 0); if (w && x + all + 10 * items.length > w) x = 0; const gap = w ? Math.max(7, Math.min(20, (w - x - all) / items.length)) : 20; return items.map(([n, c, line], i) => { const o = `${line ? `<path d="M${f1(x - 1)} ${y - 4}h12" stroke="${c}" stroke-width="2.5"/>` : `<circle cx="${f1(x + 5)}" cy="${y - 4}" r="4.5" fill="${c}"/>`}${T(x + 15, y, n)}`; x += len[i] + gap; return o; }).join(''); };
const viz = (title, body, tools = '', sub = '') => { const id = title.replace(/<[^>]*>/g, ''); return `<section class="viz${S.focus === id ? ' focus' : ''}" data-v="${esc(id)}"><h3><span>${title}${sub ? `<small>${sub}</small>` : ''}${R.pops?.[id] && /data-tip|data-k/.test(body) ? `<u${tip('Point at a bar, a slice or a row: a pop-up page opens')}>pop-up</u>` : ''}</span>${tools}<button class="fo" aria-label="${S.focus === id ? 'Back to report' : 'Focus mode'}"${tip(S.focus === id ? 'Back to report' : 'Focus mode')}${on(() => { S.focus = S.focus === id ? null : id; })}>${ico(IC[S.focus === id ? 'close' : 'full'])}</button></h3>${body}</section>`; };
const cards = (a, cols) => `<section class="cards" style="grid-template-columns:repeat(${cols || a.length},1fr)">${a.map(([v, l, n, c]) => `<div${tip(n || l)}><b style="color:${c || COL.deep}">${v}</b><span>${l}</span>${n ? `<small>${n}</small>` : ''}</div>`).join('')}</section>`;
const g = (k, v, t, body, sel) => { const act = sel ? S.row : null, dim = sel ? act && act !== v : k && (S.f[k] || []).length && !has(k, v); return `<g class="hit${dim ? ' dim' : ''}"${tip(t)}${k || sel ? ` tabindex="0" role="button" aria-label="${esc(String(t).replace(/\n/g, ', '))}"${on(sel ? () => { S.row = S.row === v ? null : v; } : toggle(k, v))}` : ''}>${body}</g>`; };
/* Gauge: value, minimum, maximum and target line */
function gauge(v, max, target, fmt, w = 196, h = 112, tl = 'Target') {
  const R0 = Math.min((w - 64) / 2, h - 34), cx = w / 2, cy = h - 18, ri = R0 * 0.68, q = (r, t) => { const a = Math.PI * Math.min(1, Math.max(0, t)); return `${f1(cx - r * Math.cos(a))} ${f1(cy - r * Math.sin(a))}`; }, arc = (t, c) => `<path d="M${q(R0, 0)}A${R0} ${R0} 0 0 1 ${q(R0, t)}L${q(ri, t)}A${ri} ${ri} 0 0 0 ${q(ri, 0)}Z" fill="${c}"/>`, a = Math.PI * Math.min(1, target / max), tx = cx - (R0 + 7) * Math.cos(a), ty = cy - (R0 + 7) * Math.sin(a);
  return svg(w, h, arc(1, '#E1E7E8') + (v > 0 ? arc(v / max, COL.a) : '') + (target ? `<path d="M${q(ri - 3, target / max)}L${q(R0 + 4, target / max)}" stroke="${COL.ink}" stroke-width="2"/>${T(Math.min(w - 2, tx + (Math.cos(a) < -0.15 ? 2 : 0)), Math.max(10, ty), fmt(target), { a: Math.cos(a) < -0.15 ? 'start' : Math.cos(a) > 0.15 ? 'end' : 'middle', s: 12, c: COL.ink, w: 600 })}` : '') + `<text x="${cx}" y="${cy - 2}" text-anchor="middle" class="din" font-size="${f1(R0 * 0.4)}" fill="${COL.ink}">${fmt(v)}</text>` + T(cx - (R0 + ri) / 2, h - 4, fmt(0), { a: 'middle', s: 12 }) + T(cx + (R0 + ri) / 2, h - 4, fmt(max), { a: 'middle', s: 12 }));
}
/* A list that is still too long scrolls by whole rows and says how many rows it has */
const more = (n) => T(0, 12, `↓ Scroll: ${n} rows`, { s: 11, c: COL.a, w: 600 });
const whole = () => $$('.sc[data-n]').forEach((e) => { e.style.flex = ''; e.style.height = ''; const row = e.firstElementChild.clientHeight / e.dataset.n, k = Math.floor((e.clientHeight + 1) / row); if (k && k < e.dataset.n) { e.style.flex = 'none'; e.style.height = k * row + 'px'; } });
/* Clustered bar chart. Long lists scroll, as in Power BI. */
function hbar(d, o) {
  const n = o.names.length, top = n > 1 ? 24 : 4, sd = side(d.map((x) => x.n), o.lw || 120, o.w), lw = sd.lw, lo = sd.k > 1 ? sd.k * 13 + 5 : 0, fmt = o.fmt, mx = o.max || nice(Math.max(1, ...d.flatMap((x) => x.v))), area = o.h - top - 20, step = Math.max(n > 1 ? (n > 2 ? 26 : 20.5) : 14.4, lo, Math.min(n > 1 ? 30 * n + 14 : 58, area / Math.max(1, d.length))), H0 = step * d.length, bw = o.w - lw - (o.lab || 44), X = (v) => lw + (bw * v) / mx, bh = Math.min(n > 1 ? 24 : 28, (step * (n > 2 || step < 26 ? 0.86 : 0.74)) / n), ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * mx).filter((t) => fmt !== count || Number.isInteger(t)), long = H0 > area + 1;
  const grid = (h) => ticks.map((t) => `<path d="M${f1(X(t))} 0V${h}" stroke="${COL.grid}" stroke-dasharray="1 3"/>`).join('');
  const marks = d.map((x, i) => { const y = i * step + (step - bh * n) / 2; return g(o.f, x.n, x.tip, `<rect x="0" y="${f1(i * step)}" width="${o.w}" height="${f1(step)}" fill="transparent"/>${TL(lw - 7, i * step + step / 2, sd.L[i], { a: 'end', c: COL.ink })}${x.v.map((v, j) => `<rect x="${lw}" y="${f1(y + j * bh)}" width="${f1(Math.max(0, X(v) - lw))}" height="${f1(bh - 1)}" fill="${(j === 0 && x.c) || o.cs[j]}"/>${T(X(v) + 4, y + j * bh + bh / 2 + 3.6, bh < 8.5 ? '' : fmt(v) + (x.x && !j ? x.x : ''), { s: bh < 10.5 && n > 1 ? 10 : 12, c: COL.ink })}`).join('')}`, o.sel); }).join('');
  const axis = ticks.map((t) => T(X(t), 12, String(fmt(t)).replace(/\.0+(?=\D|$)/, '').replace(/(\.\d*[1-9])0+(?=\D|$)/, '$1'), { a: 'middle', s: 12 })).join('');
  return `${n > 1 ? svg(o.w, 20, legend(o.names.map((k, i) => [k, o.cs[i]]), lw, 13, o.w)).replace('class="z"', 'class="z fx" style="height:20px"') : ''}<div class="sc" data-s="${o.id || o.f}"${long ? ` data-n="${d.length}"` : ' style="overflow:hidden"'}><svg viewBox="0 0 ${o.w} ${f1(Math.max(H0, long ? 0 : area))}" style="--w:${o.w}px;height:${long ? f1(H0) + 'px' : '100%'}">${grid(Math.max(H0, area))}${d.length ? marks : T(o.w / 2, 40, 'No data for this selection', { a: 'middle' })}</svg></div>${svg(o.w, 16, (long ? more(d.length) : '') + axis).replace('class="z"', 'class="z fx" style="height:16px"')}`;
}
/* A number turned upwards: in the column when it fits there, or above it */
const stand = (x, y, h, t, c) => { const w = tw(t, 11), inside = h > w + 8, [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), X = f1(x + 4), Y = f1(inside ? y + 5 : y - 4); return T(X, Y, t, { s: 11, a: inside ? 'end' : 'start', c: inside && r * 0.3 + g * 0.6 + b * 0.1 < 140 ? '#fff' : COL.ink }).replace('<text', `<text transform="rotate(-90 ${X} ${Y})"`); };
/* Column chart: clustered or stacked, with an optional line on the same axis */
function cols(d, o) {
  if (!d.some((x) => x.l || x.v.some(Boolean))) return '<p class="msg">No data for this selection</p>';
  const L = 44, gw = (o.w - L - 6) / Math.max(1, d.length), ax = under(d.map((x) => (o.short ? x.n.slice(0, 3) : x.n)), gw, o.h), top = o.names.length > 1 || o.line ? 36 : 22, bot = ax.bot, H = o.h - top - bot, n = o.names.length, st = o.stack, mx = o.max || nice(Math.max(o.max1 ? 0.01 : 1, ...d.map((x) => Math.max(st ? x.v.reduce((a, b) => a + b, 0) : Math.max(...x.v), x.l || 0)))), Y = (v) => top + H - (H * v) / mx, bw = Math.min(st || n === 1 ? 42 : 38, (gw * 0.72) / (st ? 1 : n)), fmt = o.fmt;
  const tk = [0, 0.25, 0.5, 0.75, 1].map((t) => t * mx).filter((t) => !o.int || Number.isInteger(t));
  const grid = tk.map((t) => `<path d="M${L} ${f1(Y(t))}H${o.w}" stroke="${COL.grid}" stroke-dasharray="1 3"/>${T(L - 6, Y(t) + 4, String(fmt(t)).replace(/\.0+(?=\D|$)/, '').replace(/(\.\d*[1-9])0+(?=\D|$)/, '$1'), { a: 'end', s: 12 })}`).join('');
  const m = d.map((x, i) => { const cx = L + gw * (i + 0.5); let y = 0; const tot = x.v.reduce((a, b) => a + b, 0); return g(o.f, x.n, x.tip, `<rect x="${f1(cx - gw / 2)}" y="${top - 6}" width="${f1(gw)}" height="${H + bot + 6}" fill="${o.f && has(o.f, x.n) ? COL.tint : 'transparent'}"/>${x.v.map((v, j) => { const X = st ? cx - bw / 2 : cx - (bw * n) / 2 + j * bw, hh = (H * v) / mx, yy = st ? Y(y + v) : Y(v); y += v; return `<rect x="${f1(X)}" y="${f1(yy)}" width="${f1(bw - 1.5)}" height="${f1(hh)}" fill="${o.cs[j]}"/>${o.seg && st && hh > 15 ? T(X + bw / 2 - 0.7, yy + hh / 2 + 4, fmt(v), { a: 'middle', c: (o.dark || []).includes(j) ? '#1F2A2E' : '#fff' }) : ''}${!st && v ? (tw(fmt(v)) <= (n > 1 ? bw + 1 : Math.min(gw - 3, bw + 9)) ? ((!o.line || (n === 1 && hh > 17)) ? T(X + bw / 2 - 0.7, o.line ? Y(0) - 5 : yy - 4, fmt(v), { a: 'middle', s: 12, c: o.line ? '#fff' : COL.ink }) : '') : !o.line && bw >= 11 ? stand(X + bw / 2 - 0.7, yy, hh, fmt(v), o.cs[j]) : '') : ''}`; }).join('')}${st && tot && !o.seg ? T(cx, Y(tot) - 4, fmt(tot), { a: 'middle', s: 12, c: COL.ink }) : ''}${ax.put(i, cx, o.h)}`); }).join('');
  const ln = o.line ? `<path d="M${d.map((x, i) => `${f1(L + gw * (i + 0.5))} ${f1(Y(x.l))}`).join('L')}" fill="none" stroke="${COL.deep}" stroke-width="2.5" pointer-events="none"/>${d.map((x, i) => `<circle cx="${f1(L + gw * (i + 0.5))}" cy="${f1(Y(x.l))}" r="3.5" fill="${COL.deep}" stroke="#fff" pointer-events="none"/>`).join('')}` : '';
  return svg(o.w, o.h, grid + m + ln + (n > 1 || o.line ? legend([...o.names.map((k, i) => [k, o.cs[i]]), ...(o.line ? [[o.line, COL.deep, 1]] : [])], L, 12, o.w) : ''));
}
/* Stacked bar chart, one row per category. dark: which series carry dark text */
function sbar(d, o) {
  if (!d.length) return '<p class="msg">No data for this selection</p>';
  const sd = side(d.map((x) => x.n), o.lw || 96, o.w), lw = sd.lw, area = o.h - 24, rh = Math.max(24, sd.k > 1 ? sd.k * 13 + 5 : 0, Math.min(o.max || 41, area / d.length)), h = d.length * rh, mx = Math.max(1, ...d.map((x) => x.v.reduce((a, b) => a + b, 0))), k = (o.w - lw - 32) / mx, bh = Math.min(22, rh - 5);
  return svg(o.w, 20, legend(o.names.map((r, i) => [r, o.cs[i]]), 0, 13, o.w)).replace('class="z"', 'class="z fx" style="height:20px"') + `<div class="sc" data-s="${o.f}"><svg viewBox="0 0 ${o.w} ${f1(h)}" style="--w:${o.w}px;height:${f1(h)}px">${d.map((x, i) => { let X = lw; const mid = i * rh + rh / 2, tot = x.v.reduce((a, b) => a + b, 0); return g(o.f, x.n, x.tip || `${x.n}\n${o.names.map((r, j) => `${r}: ${x.v[j]}`).join('\n')}`, `<rect x="0" y="${f1(i * rh)}" width="${o.w}" height="${f1(rh)}" fill="transparent"/>${TL(lw - 7, mid, sd.L[i], { a: 'end', c: COL.ink })}${x.v.map((v, j) => { const w = v * k, s = v ? `<rect x="${f1(X)}" y="${f1(mid - bh / 2)}" width="${f1(Math.max(1, w - 1.5))}" height="${f1(bh)}" fill="${o.cs[j]}"/>${w > 14 ? T(X + w / 2 - 0.7, mid + 4, v, { a: 'middle', c: (o.dark || []).includes(j) ? '#1F2A2E' : '#fff', w: 600 }) : ''}` : ''; X += w; return s; }).join('')}${T(X + 5, mid + 4, tot, { c: COL.ink })}`); }).join('')}</svg></div>`;
}
/* Line chart, one line per series */
function lines(d, o) {
  if (!d.some((x) => x.v.some(Boolean))) return '<p class="msg">No data for this selection</p>';
  const L = 44, gw = (o.w - L - 6) / d.length, ax = o.dense ? { bot: 20 } : under(d.map((x) => (o.short ? String(x.n).slice(0, 3) : x.n)), gw, o.h), top = 28, H = o.h - top - ax.bot, lo = o.min || 0, hi = o.max || nice(Math.max(...d.flatMap((x) => x.v))), Y = (v) => top + H - (H * (v - lo)) / (hi - lo), X = (i) => L + gw * (i + 0.5);
  const grid = (o.tk || [0, 0.25, 0.5, 0.75, 1].map((t) => lo + t * (hi - lo))).map((t) => `<path d="M${L} ${f1(Y(t))}H${o.w}" stroke="${COL.grid}" stroke-dasharray="1 3"/>${T(L - 6, Y(t) + 4, String(o.fmt(t)).replace(/\.0+(?=\D|$)/, '').replace(/(\.\d*[1-9])0+(?=\D|$)/, '$1'), { a: 'end' })}`).join('');
  const hits = d.map((x, i) => g(o.f, x.n, `${x.n}\n${o.names.map((n, j) => `${n}: ${o.fmt(x.v[j])}`).join('\n')}`, `<rect x="${f1(X(i) - gw / 2)}" y="${top - 6}" width="${f1(gw)}" height="${H + ax.bot + 6}" fill="${o.f && has(o.f, x.n) ? COL.tint : 'transparent'}"/>${o.dense ? (x.lab ? T(X(i), o.h - 5, x.lab, { a: 'middle' }) : '') : ax.put(i, X(i), o.h)}`)).join('');
  const all1 = d.map((x) => x.v[0]).filter(Boolean), top1 = Math.max(...all1), low1 = Math.min(...all1), ln = o.names.map((n, j) => { const p = d.map((x, i) => [i, x.v[j]]).filter((q) => q[1]); return `<g pointer-events="none"><path d="M${p.map(([i, v]) => `${f1(X(i))} ${f1(Y(v))}`).join('L')}" fill="none" stroke="${o.cs[j]}" stroke-width="${o.dense ? 1.4 : 2.5}"/>${o.dense ? '' : p.map(([i, v]) => `<circle cx="${f1(X(i))}" cy="${f1(Y(v))}" r="3.5" fill="${o.cs[j]}" stroke="#fff"/>${j || (gw < 36 && v !== top1 && v !== low1) ? '' : T(X(i), gw < 36 && v === low1 && v !== top1 ? Y(v) + 16 : Y(v) - 7, o.fmt(v), { a: 'middle', c: COL.ink })}`).join('')}</g>`; }).join('');
  const labs = []; const ln2 = ln.replace(/<text.*?<\/text>/g, (t) => (labs.push(t), '')); return svg(o.w, o.h, grid + hits + ln2 + `<g pointer-events="none" style="paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round">${labs.join('')}</g>` + (o.names.length > 1 ? legend(o.names.map((n, i) => [n, o.cs[i]]), L, 12, o.w) : ''));
}
/* Put a visual on the 24-column page: first column, width, row, rows */
const at = (c, w, r, h, html) => html.replace(/^<section class="([^"]*)"( data-v="[^"]*")?( style="([^"]*)")?/, (m, k, v, _, s) => `<section class="${k}"${v || ''} style="grid-area:${r}/${c}/span ${h}/span ${w};${s || ''}"`);
const page = (rowsCss, ...v) => `<style>#sheet main{grid-template-rows:${rowsCss}}</style>${v.join('')}`;
/* Status icons, as in conditional formatting: diamond = act, triangle = watch, dot = fine, tick = done, ring = not yet */
const ICON = { bad: '<path fill="#C2362B" d="M6 0 12 6 6 12 0 6Z"/>', warn: '<path fill="#D98A0B" d="M6 .8 11.600 11H.4Z"/>', ok: '<circle cx="6" cy="6" r="5.500" fill="var(--brand)"/>', done: '<path d="M1 6.4 4.6 10 11 2.4" fill="none" stroke="var(--deep)" stroke-width="2.200"/>', none: '<circle cx="6" cy="6" r="4.700" fill="none" stroke="#6B787D" stroke-width="1.600"/>' };
const mark = (k, t) => `<span class="st"><svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">${ICON[k]}</svg>${t}</span>`;
const col = (t, k, o = {}) => ({ t, s: (r) => r[k] ?? '', h: (r) => esc(r[k]), ...o });
const count = (x) => f1(x), of100 = (a, b) => (b ? (100 * a) / b : 0);
const tally = (a, k) => groups(a, k).map((q) => ({ n: q.n, v: [q.a.length], a: q.a, tip: `${q.n}: ${q.a.length}` })).sort((x, y) => y.v[0] - x.v[0]);

/* Treemap: area = value */
function treemap(d, o) {
  d = d.filter((x) => x.v > 0).sort((a, b) => b.v - a.v); if (!d.length) return '<p class="msg">No data for this selection</p>';
  const out = [], place = (a, x, y, w, h) => { if (!a.length) return; if (a.length === 1) { out.push([a[0], x, y, w, h]); return; } const t = a.reduce((n, q) => n + q.v, 0); let k = 1, s = a[0].v; while (k < a.length - 1 && s + a[k].v <= t * 0.56) s += a[k++].v; const p = s / t; if (w >= h) { place(a.slice(0, k), x, y, w * p, h); place(a.slice(k), x + w * p, y, w * (1 - p), h); } else { place(a.slice(0, k), x, y, w, h * p); place(a.slice(k), x, y + h * p, w, h * (1 - p)); } };
  const name = ([x, , , w, h]) => { for (const s of [12, 11, 10]) { const L = wrap(x.n, w - 14, s * 1.06); if (fits(L, w - 13, Math.floor((h - 6) / 14), s * 1.06)) return { s, L }; } return null; };
  let note = []; for (const low of [0, 18, 32, 46]) { out.length = 0; place(d, 0, 0, o.w, o.h - low); const m = out.filter((q) => !name(q)).map(([x]) => `${x.n} ${o.fmt(x.v)}`); note = m.length ? wrap(`Small boxes: ${m.join(', ')}`, o.w - 4) : []; if (note.length * 14 <= low) break; }
  return svg(o.w, o.h, out.map(([x, X, Y, w, h]) => { const N = name([x, X, Y, w, h]), kk = N ? N.L.length : 9, i = d.indexOf(x) % o.cs.length, ink = (o.dark || []).includes(i) ? '#1F2A2E' : '#fff'; return g(o.f, x.n, x.tip || `${x.n}: ${o.fmt(x.v)}`, `<rect width="0" height="0"/><rect x="${f1(X)}" y="${f1(Y)}" width="${f1(Math.max(0, w - 2))}" height="${f1(Math.max(0, h - 2))}" fill="${o.cs[i]}"/>${N ? N.L.map((q, j) => T(X + 7, Y + 17 + j * 14, q, { c: ink, w: 600, s: N.s })).join('') : ''}${h > 24 + kk * 14 && w > 34 ? T(X + 7, Y + h - 10, o.fmt(x.v), { c: ink }) : ''}`); }).join('') + note.map((q, j) => T(2, o.h - 4 - (note.length - 1 - j) * 14, q)).join(''));
}
/* Matrix with background colours: rows by columns */
function heat(id, first, names, d, fmt, o = {}) {
  const mx = Math.max(1, ...d.flatMap((r) => r.v)), tot = names.map((_, i) => d.reduce((n, r) => n + r.v[i], 0)), all = (r) => r.v.reduce((a, b) => a + b, 0);
  return table(id, d, [{ t: first, s: (r) => r.n, h: (r) => `<b>${esc(r.n)}</b>`, c: 'n' }, ...names.map((n, i) => ({ t: n, c: 'r', s: (r) => r.v[i], h: (r) => `<span class="ht" style="--k:${Math.round((58 * r.v[i]) / mx)}%">${r.v[i] ? fmt(r.v[i]) : ''}</span>`, f: () => fmt(tot[i]) })), { t: 'Total', c: 'r', s: all, h: (r) => `<b>${fmt(all(r))}</b>`, f: () => fmt(tot.reduce((a, b) => a + b, 0)) }], { total: 1, ...o });
}
/* Donut with outside labels and a legend */
function donut(d, o) {
  d = d.filter((x) => x.v > 0); if (!d.length) return '<p class="msg">No data for this selection</p>'; const lh = Math.min(21, o.h / d.length), tot = d.reduce((a, x) => a + x.v, 0) || 1, lgw = Math.max(o.lg || 112, Math.min(o.w * 0.5, 24 + 6.4 * Math.max(...d.map((x) => String(x.n).length)))), cx = lgw + (o.w - lgw) / 2, cy = o.h / 2, lab = (v, p) => o.fmt(v) + (o.np ? '' : ` (${pct(100 * p)})`), r = Math.min(o.h / 2 - 13, (o.w - lgw) / 2 - 12 - Math.max(...d.map((x) => lab(x.v, x.v / tot).length)) * 6.2), ri = r * 0.6; let a = 0;
  const P = (q, t) => `${f1(cx + q * Math.sin(2 * Math.PI * t))} ${f1(cy - q * Math.cos(2 * Math.PI * t))}`;
  return svg(o.w, o.h, d.map((x) => { const p = Math.min(0.9999, x.v / tot), b = a + p, m = (a + b) / 2, big = p > 0.5 ? 1 : 0, s = g(o.f, x.n, x.tip || `${x.n}: ${o.fmt(x.v)}`, `<path d="M${P(r, a)}A${r} ${r} 0 ${big} 1 ${P(r, b)}L${P(ri, b)}A${ri} ${ri} 0 ${big} 0 ${P(ri, a)}Z" fill="${x.c}" stroke="#fff" stroke-width="1.5"/>${T(cx + (r + 8) * Math.sin(2 * Math.PI * m), cy - (r + 8) * Math.cos(2 * Math.PI * m) + 4, lab(x.v, x.v / tot), { a: Math.sin(2 * Math.PI * m) < 0 ? 'end' : 'start', c: COL.ink })}`); a = b; return s; }).join('') + d.map((x, i) => `<circle cx="6" cy="${f1(cy - (d.length * lh) / 2 + lh / 2 + i * lh)}" r="4.5" fill="${x.c}"/>${T(16, cy - (d.length * lh) / 2 + lh / 2 + 4 + i * lh, x.n)}`).join(''));
}
/* Data bar inside a table cell */
const dbar = (v, max, t) => `<div class="db"><i style="width:${Math.min(100, Math.max(0, (100 * v) / (max || 1)))}%"></i><b>${t}</b></div>`;
const seg = (key, items) => `<div class="seg">${items.map((n) => `<button${on(() => { S.opt[key] = n; })} aria-pressed="${S.opt[key] === n}">${n}</button>`).join('')}</div>`;
function table(id, d, cs, o = {}) {
  const so = S.sort[id]; let a = d;
  if (so) { const k = cs[so.i].s; a = d.slice().sort((x, y) => { const p = k(x), q = k(y); return (typeof p === 'number' ? p - q : String(p).localeCompare(String(q))) * so.d; }); }
  return `<div class="sc tb" data-s="${id}"><table><thead><tr>${cs.map((c, i) => `<th class="${c.c || ''}" style="width:${c.w || 'auto'}"${so && so.i === i ? ` aria-sort="${so.d > 0 ? 'ascending' : 'descending'}"` : ''}><button${on(() => { S.sort[id] = { i, d: so && so.i === i ? -so.d : 1 }; })}>${c.t}${so && so.i === i ? (so.d > 0 ? ' ▲' : ' ▼') : ''}</button></th>`).join('')}</tr></thead><tbody>${a.slice(0, 250).map((r) => `<tr${o.key ? ` data-k="${esc(r[o.key])}" tabindex="0" class="${S.row === r[o.key] ? 'on' : ''}"${on(() => { S.row = S.row === r[o.key] ? null : r[o.key]; })}` : ''}>${cs.map((c) => `<td class="${c.c || ''}">${c.h(r)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cs.length}" class="msg">No data for this selection</td></tr>`}</tbody>${o.total ? `<tfoot><tr>${cs.map((c, i) => `<td class="${c.c || ''}">${i ? (c.f ? c.f(d) : '') : 'Total'}</td>`).join('')}</tr></tfoot>` : ''}</table></div>${a.length > 250 ? `<div class="more">First 250 of ${a.length} rows. Use the filters to see the others.</div>` : ''}`;
}
const slicer = ([k, l, kind]) => { if (kind === 'range') { const v = S.range || R.range; return ['From', 'To'].map((t, i) => `<div class="sf"><span>${l} ${t.toLowerCase()}</span><input class="sl dt${S.range ? ' on' : ''}" type="date" data-range="${i}" value="${v[i]}" min="${R.range[0]}" max="${R.range[1]}" aria-label="${l} ${t.toLowerCase()}"></div>`).join(''); } const v = S.f[k] || []; return `<div class="sf"><span>${l}</span><button class="sl${v.length ? ' on' : ''}" data-menu="${k}" aria-haspopup="listbox" aria-label="${l}"><b>${v.length ? esc(v.length > 1 ? v.length + ' selected' : v[0]) : 'All'}</b></button></div>`; };
/* Dropdown slicer on a field parameter: changes what a chart is split by */
const pick = (key, items) => `<button class="sl by" aria-label="Split by" data-opt="${key}" data-items="${esc(items.join('|'))}" aria-haspopup="listbox"><b>${esc(S.opt[key])}</b></button>`;
const IC = { filter: '<path d="M2 3h14l-5.4 6.6V15l-3.2-1.8V9.600z"/>', clear: '<path d="M3.500 9a5.500 5.500 0 1 0 1.800-4M5 1.800V5.300h3.500"/>', full: '<path d="M2.500 6.500v-4h4M11.500 2.500h4v4M15.500 11.500v4h-4M6.500 15.500h-4v-4"/>', close: '<path d="M4 4l10 10M14 4 4 14"/>' };
const ico = (p) => `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>`;
const ib = (i, l, fn, x = '') => `<button class="ib${x}" aria-label="${l}"${tip(l)}${on(fn)}>${ico(IC[i])}</button>`;

/* Pop-up pages, like the report page tooltips of Power BI. A report lists them in "pops": title of the visual -> function(name of the bar or row). */
const mini = (d, fmt, mx, x = '') => `<div class="mb">${d.map((r) => `<span>${esc(r.n)}</span><i><b style="width:${f1(Math.min(100, (100 * r.v) / (mx || 1)))}%"></b></i><em>${fmt(r.v)}${x}</em>`).join('') || '<span>No data</span>'}</div>`;
const popName = (e) => (e.dataset.k ?? (e.dataset.tip || '').split('\n')[0]);
function pop(e, x, y, pin) {
  const b = $('#pop'), m = e?.closest?.('g.hit,tr[data-k]'), v = m?.closest('.viz'), f = v && R.pops?.[v.dataset.v], d = f && f(popName(m));
  if (S.pin && !pin) return true; S.pin = !!pin; b.hidden = !d; if (!d) return false;
  const key = v.dataset.v + popName(m) + S.page; if (b.dataset.key !== key || pin) { const keep = H; H = []; b.innerHTML = `<h4>${esc(d.title)}<small>${d.sub}</small></h4>${d.body}<p>Pop-up page: ${d.page}</p>`; H = keep; b.dataset.key = key; }
  const w = b.offsetWidth, h = b.offsetHeight, W = document.documentElement.clientWidth; b.style.left = Math.max(8, Math.min(W - w - 8, x + 18 + w > W - 8 ? x - w - 18 : x + 18)) + 'px'; b.style.top = Math.max(8, Math.min(y + 14, innerHeight - h - 8)) + 'px'; return true;
}
const unpop = () => { S.pin = false; const b = $('#pop'); if (b) b.hidden = true; };

function draw() {
  const act = document.activeElement?.dataset || {}, q = document.activeElement?.matches?.('.search'), at = q && document.activeElement.selectionStart, keep = $$('.sc').map((e) => [e.dataset.s, e.scrollTop]); H = [];
  const p = R.pages[S.page], v = p.view(), act2 = Object.entries(S.f).filter((x) => x[1].length), all = R.panel.flatMap((g) => g[1]), names = Object.fromEntries(all), sel = (S.range ? [['date', S.range]] : []).concat(act2).map(([k, x]) => `${names[k] || 'Selection'}: ${x.length > 3 ? x.length + ' selected' : x.join(k === 'date' ? ' to ' : ', ')}`).join('. ');
  $('#sheet').innerHTML = `<header><i class="logo" aria-hidden="true">${ico(R.logo)}</i><div class="ti"><h2>${v.title || p.name}${p.hidden ? '' : `<small>${R.title}</small>`}</h2><p>${v.say}${sel && !p.hidden ? ` <b>Filtered by ${esc(sel)}</b>` : ''}</p></div><div class="act">${v.action || ''}${p.hidden ? '' : ib('clear', 'Clear all filters', clear, act2.length || S.q || S.range ? '' : ' off') + ib('filter', 'Open filters', () => { S.pane = !S.pane; }, S.pane || act2.length || S.range ? ' p' : '')}${ib('full', 'Full screen', full)}</div></header>
  <nav aria-label="Report navigation">${R.pages.map((g, i) => (g.hidden ? '' : `<button aria-label="${g.name}"${tip(g.name)}${on(() => go(i))}${i === S.page || (p.hidden && i === S.from) ? ' aria-current="page"' : ''}>${ico(g.icon)}</button>`)).join('')}</nav>
  <main class="${p.hidden ? 'pf' : ''}">${v.body}</main>
  ${S.pane ? `<aside class="pane" aria-label="Filters"><h3>Filters ${ib('close', 'Close filters', () => { S.pane = false; })}</h3>${R.panel.filter((g) => !g[2] || g[2].includes(S.page)).map((g) => `<h4>${g[0]}</h4><div class="two">${g[1].map(slicer).join('')}</div>`).join('')}<button class="b" ${act2.length || S.range ? '' : 'disabled'}${on(clear)}>Clear all filters</button></aside>` : ''}`;
  $('#tabs').innerHTML = R.pages.map((g, i) => (g.hidden ? '' : `<button data-page="${i}"${i === S.page || (p.hidden && i === S.from) ? ' aria-current="page"' : ''}>${g.name}</button>`)).join('');
  whole();
  $$('.sc').forEach((e) => { const k = keep.find((x) => x[0] === e.dataset.s); if (k) e.scrollTop = k[1]; });
  if (q) { const i = $('.search'); i?.focus(); i?.setSelectionRange(at, at); } else if (act.h) $(`[data-h="${act.h}"]`)?.focus({ preventScroll: true });
}
function full() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }
function clear() { S.f = {}; S.range = null; S.q = ''; S.row = null; }
function go(i) { if (R.keep === false) { const p = R.panel.filter((g) => !g[2] || g[2].includes(i)).flatMap((g) => g[1].map((x) => x[0])); Object.keys(S.f).forEach((k) => { const d = (R.pages[i].data || []).map((n) => R.source[n]).flat(); S.f[k] = p.includes(k) ? S.f[k].filter((v) => d.some((r) => r[k] === v)) : []; }); } if (R.pages[i].hidden) S.from = S.page; S.page = i; S.pane = false; S.focus = null; $$('.sc').forEach((e) => { e.scrollTop = 0; }); if (document.body.classList.contains('m')) scrollTo(0, 0); }
function fit() { const W = document.documentElement.clientWidth, m = W < 760, hh = innerHeight - 70, z = Math.min((W - 16) / 1280, (hh - 12) / 720), f = $('#fit'); document.body.classList.toggle('m', m); $('#sheet').style.transform = m ? '' : `scale(${z})`; f.style.left = (W - 1280 * z) / 2 + 'px'; f.style.top = 34 + (hh - 720 * z) / 2 + 'px'; S.z = m ? 1 : z; }
function menu(b) {
  const k = b.dataset.menu || b.dataset.opt, own = !!b.dataset.opt, was = $('.menu')?.dataset.k; $('.menu')?.remove(); if (was === k) return;
  const s = $('#sheet').getBoundingClientRect(), r = b.getBoundingClientRect(), e = document.createElement('div'); e.className = 'menu'; e.dataset.k = k; if (own) e.dataset.own = 1; e.setAttribute('role', 'listbox');
  const src = R.source.filter((t) => k in t[0] && (!R.pages[S.page].data || R.pages[S.page].data.includes(R.source.indexOf(t)))).flat(), all = own ? (R.lists?.[k] || b.dataset.items.split('|')) : (() => { const u = uniq(src.map((x) => x[k])).filter((x) => x !== '' && x != null); return R.order[k] ? R.order[k].filter((x) => u.includes(x)) : u.sort(); })();
  if (all.length > 25) e.insertAdjacentHTML('beforeend', '<input class="search" data-find type="search" placeholder="Search" aria-label="Search in the list">');
  e.innerHTML += all.map((x) => `<button role="option" data-v="${esc(x)}" aria-selected="${own ? S.opt[k] === x : has(k, x)}"><i></i>${esc(x)}</button>`).join('');
  $('#sheet').append(e); e.style.left = Math.max(4, Math.min((r.left - s.left) / S.z, s.width / S.z - e.offsetWidth - 8)) + 'px'; e.style.top = Math.min((r.bottom - s.top) / S.z + 3, s.height / S.z - e.offsetHeight - 8) + 'px'; $('button', e).focus({ preventScroll: true });
}
function start(def) {
  R = def; def.init?.(S); document.body.insertAdjacentHTML('afterbegin', `<div id="note"><span><b>Demo with sample data.</b> ${def.hint}</span><button id="tour" class="gt-start" type="button">▶ Guided tour</button><a href="${def.link}">About this project</a></div><div id="fit"><div id="sheet"></div></div><nav id="tabs" aria-label="Report pages"></nav>`+'<div id="tip" role="status" hidden></div><div id="pop" role="status" hidden></div>');
  { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* not a page name */ } const i = R.pages.findIndex((p) => !p.hidden && p.name === h); if (i > 0) S.page = i; }
  fit(); draw(); addEventListener('resize', () => { $('.menu')?.remove(); fit(); });
  document.addEventListener('click', (e) => { $('#tip').hidden = true; unpop();
    const o = e.target.closest('.menu button'); if (o) { const M0 = $('.menu').dataset, k = M0.k; if (M0.own) { S.opt[k] = o.dataset.v; return draw(); } const src = R.source.filter((t) => k in t[0] && (!R.pages[S.page].data || R.pages[S.page].data.includes(R.source.indexOf(t)))).flat(), v = src.map((r) => r[k]).find((x) => String(x) === o.dataset.v) ?? o.dataset.v, c = S.f[k] || []; S.f[k] = c.includes(v) ? c.filter((x) => x !== v) : [...c, v]; draw(); menu($(`[data-menu="${k}"]`)); $(`.menu [data-v="${CSS.escape(String(v))}"]`)?.focus(); return; }
    const b = e.target.closest('[data-menu],[data-opt]'); if (b) return menu(b); if (!e.target.closest('.menu')) $('.menu')?.remove();
    const tb = e.target.closest('#tabs button'); if (tb) { go(+tb.dataset.page); return draw(); }
    const h = e.target.closest('[data-h]'); if (h && !h.disabled) { H[+h.dataset.h](); draw(); if (R.pops && e.pointerType === 'touch') pop(h, e.clientX, e.clientY, true); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('.menu')?.remove(); if (S.pane || S.focus) { S.pane = false; S.focus = null; draw(); } } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-h],g[data-h]')) { e.preventDefault(); H[+e.target.dataset.h](); draw(); } });
  document.addEventListener('input', (e) => { if (e.target.matches('[data-find]')) { const q = e.target.value.toLowerCase(); $$('.menu button').forEach((x) => { x.hidden = !x.textContent.toLowerCase().includes(q); }); return; } if (e.target.matches('.search')) { S.q = e.target.value; draw(); } });
  document.addEventListener('change', (e) => { const i = e.target.dataset?.range; if (i != null && e.target.value) { S.range = [...(S.range || R.range)]; S.range[i] = e.target.value; draw(); } });
  document.addEventListener('focusin', (e) => { if (R.pops && e.target.matches?.('g.hit:focus-visible,tr[data-k]:focus-visible')) { const r = e.target.getBoundingClientRect(); pop(e.target, r.left + r.width / 2, r.bottom); } });
  document.addEventListener('pointermove', (e) => { const t = e.pointerType === 'mouse' && e.target.closest?.('[data-tip]'), b = $('#tip'), p = e.pointerType === 'mouse' && pop(e.target, e.clientX, e.clientY); b.hidden = !t || p; if (t && !p) { b.textContent = t.dataset.tip; b.style.left = Math.min(e.clientX + 14, innerWidth - b.offsetWidth - 8) + 'px'; b.style.top = Math.min(e.clientY + 14, innerHeight - b.offsetHeight - 8) + 'px'; } });
}
