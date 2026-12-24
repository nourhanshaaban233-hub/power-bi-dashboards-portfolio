/* Helpers for the guided tours of the reports: find a visual by its title, a filter by its field, a button by its words. */
window.ReportTour = function (o) {
  'use strict';
  const first = JSON.stringify({ page: S.page, f: S.f, opt: S.opt, sort: S.sort, range: S.range || null });
  const shown = (e) => e && e.getClientRects().length > 0, starts = (e, t) => e.textContent.trim().startsWith(t);
  const redraw = () => { document.querySelectorAll('.menu').forEach((m) => m.remove()); draw(); };
  const H = {
    v: (t, i = 0) => () => $$('#sheet .viz').filter((e) => e.dataset.v.startsWith(t))[i],
    cards: () => $('#sheet .cards'),
    filters: () => $('#sheet header [aria-label="Open filters"]'),
    open: () => $('#sheet header .b'),
    b: (t) => () => $$('#sheet header button, #sheet main button').find((e) => starts(e, t)),
    /* The page icons on the left. On a phone they are hidden, so the tabs at the bottom are used. */
    tab: (t) => () => { const e = $(`#sheet > nav [aria-label="${t}"]`); return shown(e) ? e : $$('#tabs button').find((x) => x.textContent === t); },
    row: () => $('#sheet tr[tabindex]'),
    bar: (t, k, i = 0) => () => { const e = H.v(t, i)(); return e && $$('g.hit', e).find((g) => g.dataset.tip.startsWith(k)); },
    hit: (t, k, i = 0) => async (T) => { await T.click(H.bar(t, k, i)); await T.wait(600); },
    press: (t) => async (T) => { await T.click(H.b(t)); await T.wait(500); },
    /* Open the filter panel, choose one value and close the panel again */
    filter: (field, value) => async (T) => {
      if (!S.pane) await T.click(H.filters);
      await T.wait(250); await T.click(`.pane [data-menu="${field}"]`); await T.click(`.menu button[data-v="${value}"]`);
      await T.wait(350); $$('.menu').forEach((m) => m.remove()); await T.click('.pane [aria-label="Close filters"]'); await T.wait(450);
    },
    /* A list in the title bar or in a visual: choose one value */
    choose: (key, value) => async (T) => { await T.click(`[data-opt="${key}"]`); await T.click(`.menu button[data-v="${value}"]`); await T.wait(500); },
    clear: () => { S.f = JSON.parse(first).f; S.range = null; S.row = null; S.q = ''; redraw(); },
    page: (i) => () => { if (S.page !== i) { go(i); redraw(); } }
  };
  window.TOUR = Tour({ font: '"Segoe UI",system-ui,sans-serif', color: 'var(--brand)', button: '#tour', scroller: '.sc', ...o, steps: o.steps(H).map((s) => ({ ...s, before: async (T) => { unpop(); if (s.before) await s.before(T); } })),
    reset: async () => { unpop(); Object.assign(S, { q: '', row: null, pane: false, focus: null, from: 0 }, JSON.parse(first)); redraw(); $$('.sc').forEach((e) => { e.scrollTop = 0; }); scrollTo(0, 0); } });
};
