/* Helpers for the guided tours of the reports: find a visual by its title, a filter by its field, a button by its words. */
window.ReportTour = function (o) {
  'use strict';
  const first = JSON.stringify(Report.state), sheet = () => document.querySelector('.sheet'), vis = () => [...sheet().querySelectorAll('.v')];
  const H = {
    v: (t) => () => vis().find((e) => { const h = e.querySelector('.t'); return h && h.textContent.startsWith(t); }),
    k: (kind, i = 0) => () => vis().filter((e) => e.dataset.k === kind)[i],
    f: (field) => () => sheet().querySelector(`[data-menu="${field}"]`),
    b: (t) => () => [...sheet().querySelectorAll('.nav button,.btn,.tiles button')].find((e) => e.textContent.trim() === t),
    row: () => sheet().querySelector('tr.pick'),
    bar: (t, k) => () => { const e = H.v(t)(); return e && [...e.querySelectorAll('g.hit')].find((g) => g.dataset.tip.startsWith(k)); },
    pick: (field, value) => async (T) => { await T.click(H.f(field)); await T.click(`.menu button[data-v="${value}"]`); await T.wait(500); },
    clear: () => { Report.state.pick = null; Report.draw(); },
    page: (i) => () => { if (Report.state.page !== i) document.querySelector(`.tabs [data-page="${i}"]`).click(); }
  };
  const steps = o.steps(H);
  window.TOUR = Tour({ font: '"Segoe UI",system-ui,sans-serif', button: '#tour', ...o, steps,
    reset: async () => { document.querySelectorAll('.menu').forEach((m) => m.remove()); const f = JSON.parse(first), S = Report.state; Object.keys(S).forEach((k) => { if (!(k in f) && k !== 'z') delete S[k]; }); Object.assign(S, f); history.replaceState(null, '', location.pathname + location.search); Report.draw(); scrollTo(0, 0); document.querySelector('.stage').scrollTo(0, 0); } });
};
