/* Power BI-style prototype kit
 * A tiny report engine: pages, slicers, cross-filtering, drill-through, cards, gauges, charts, tables.
 * Data is always synthetic. Requires Chart.js 4 (loaded by the page).
 */
(function () {
  const PAL = ["#0A7D70", "#5A48C2", "#E07A5F", "#2C62A0", "#C98A0B", "#C2477D", "#4C8A2B", "#0E9AA7"];

  // ── seeded random for repeatable synthetic data ──
  function rng(seed) {
    let s = seed >>> 0;
    const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    r.pick = (a) => a[Math.floor(r() * a.length)];
    r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
    r.wpick = (a, w) => { const t = w.reduce((x, y) => x + y, 0); let v = r() * t; for (let i = 0; i < a.length; i++) { if ((v -= w[i]) < 0) return a[i]; } return a[a.length - 1]; };
    return r;
  }

  // ── aggregation helpers ──
  const H = {
    group(rows, key, val, agg = "count", order) {
      const m = new Map();
      for (const r of rows) {
        const k = typeof key === "function" ? key(r) : r[key];
        if (!m.has(k)) m.set(k, []);
        m.get(k).push(r);
      }
      let out = [...m.entries()].map(([k, rs]) => [k, H.agg(rs, val, agg)]);
      if (order) out.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
      else out.sort((a, b) => b[1] - a[1]);
      return { labels: out.map((x) => x[0]), values: out.map((x) => Math.round(x[1] * 10) / 10) };
    },
    agg(rows, val, agg) {
      if (agg === "count") return rows.length;
      const xs = rows.map((r) => (typeof val === "function" ? val(r) : r[val])).filter((x) => x != null);
      if (agg === "sum") return xs.reduce((a, b) => a + b, 0);
      if (agg === "avg") return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
      if (agg === "distinct") return new Set(xs).size;
      return 0;
    },
    top(g, n) { return { labels: g.labels.slice(0, n), values: g.values.slice(0, n) }; },
    money(v) { return v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? (v / 1e3).toFixed(0) + "K" : String(Math.round(v)); },
    pct(v) { return (Math.round(v * 10) / 10) + "%"; },
    pill(text, color) { return `<span class="pbi-pill" style="background:${color}22;color:${color}">${text}</span>`; },
    bar(v) { return `<div class="pbi-bar"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div>`; },
    rng, PAL,
  };

  function report(cfg) {
    const state = { page: cfg.pages.find((p) => !p.drill).name, filters: {}, selected: null, search: "" };
    // deep links: #page=<name>&sel=<key>
    try {
      const hp = new URLSearchParams(location.hash.slice(1));
      if (hp.get("page") && cfg.pages.some((p) => p.name === hp.get("page"))) state.page = hp.get("page");
      if (hp.get("sel")) state.selected = isNaN(+hp.get("sel")) ? hp.get("sel") : +hp.get("sel");
      if (hp.get("theme") === "light" || hp.get("theme") === "dark") document.documentElement.dataset.theme = hp.get("theme");
    } catch (e) { /* ignore */ }
    const charts = [];
    document.title = cfg.title + " · prototype";
    document.body.innerHTML = `
      <div class="pbi-top"><div class="pbi-logo"></div><div><div class="pbi-title">${cfg.title}</div><div class="pbi-sub">${cfg.subtitle || ""}</div></div>
      <span class="pbi-badge">Prototype · synthetic data only</span></div>
      <div class="pbi-wrap"><div id="slicers" class="pbi-slicers"></div><div id="active" class="pbi-active"></div><div id="page"></div>
      <div class="pbi-note">Interactive prototype of a production Power BI report, rebuilt in HTML with made-up data. Click bars to cross-filter, use the slicers, and click table rows to drill through.</div></div>
      <div id="tabs" class="pbi-tabs"></div>`;

    // data access with filters applied
    function rowsOf(t) {
      let rows = cfg.data[t] || [];
      for (const [f, v] of Object.entries(state.filters)) if (v !== "" && v != null && rows.length && f in rows[0]) rows = rows.filter((r) => String(r[f]) === String(v));
      return rows;
    }
    const ctx = { t: rowsOf, all: (t) => cfg.data[t] || [], get selected() { return state.selected; }, H, filters: state.filters };

    function renderSlicers() {
      const box = document.getElementById("slicers");
      box.innerHTML = "";
      for (const s of cfg.slicers) {
        const vals = [...new Set((cfg.data[s.table] || []).map((r) => r[s.field]))].filter((x) => x != null);
        if (s.order) vals.sort((a, b) => s.order.indexOf(a) - s.order.indexOf(b)); else vals.sort();
        const el = document.createElement("div");
        el.className = "pbi-slicer";
        el.innerHTML = `<label>${s.label}</label><select><option value="">All</option>${vals.map((v) => `<option ${String(state.filters[s.field]) === String(v) ? "selected" : ""}>${v}</option>`).join("")}</select>`;
        el.querySelector("select").onchange = (e) => { state.filters[s.field] = e.target.value; render(); };
        box.appendChild(el);
      }
      const c = document.createElement("button");
      c.className = "pbi-clear"; c.textContent = "Clear all filters";
      c.onclick = () => { for (const k in state.filters) delete state.filters[k]; render(); };
      box.appendChild(c);
    }
    function renderActive() {
      const a = document.getElementById("active");
      a.innerHTML = Object.entries(state.filters).filter(([, v]) => v).map(([k, v]) => `<span class="pbi-chipf" data-k="${k}">${k}: ${v} ✕</span>`).join("");
      a.querySelectorAll(".pbi-chipf").forEach((c) => (c.onclick = () => { delete state.filters[c.dataset.k]; render(); }));
    }
    function renderTabs() {
      const t = document.getElementById("tabs");
      t.innerHTML = cfg.pages.filter((p) => !p.drill || state.page === p.name).map((p) => `<div class="pbi-tab ${p.name === state.page ? "on" : ""} ${p.drill ? "drill" : ""}" data-p="${p.name}">${p.drill ? "↳ " : ""}${p.name}</div>`).join("");
      t.querySelectorAll(".pbi-tab").forEach((el) => (el.onclick = () => { state.page = el.dataset.p; render(); }));
    }

    function chart(body, type, d, v) {
      const cv = document.createElement("canvas");
      body.appendChild(cv);
      const horizontal = type === "bar";
      const kind = type === "bar" || type === "column" ? "bar" : type === "gaugeArc" ? "doughnut" : type;
      const datasets = d.datasets || [{ label: v.title, data: d.values }];
      datasets.forEach((ds, i) => {
        const many = kind === "doughnut" || kind === "pie";
        ds.backgroundColor = ds.backgroundColor || (many ? PAL : (datasets.length > 1 ? PAL[i] : PAL[v.color || 0]));
        ds.borderColor = ds.borderColor || (kind === "line" ? PAL[i] : undefined);
        ds.borderWidth = kind === "line" ? 2.5 : 0;
        ds.borderRadius = kind === "bar" ? 4 : 0;
        ds.tension = 0.35; ds.pointRadius = kind === "line" ? 3 : 0;
      });
      const ink = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "#6b778c";
      const c = new Chart(cv, {
        type: kind,
        data: { labels: d.labels, datasets },
        options: {
          responsive: true, maintainAspectRatio: false, indexAxis: horizontal ? "y" : "x",
          cutout: kind === "doughnut" ? "62%" : undefined,
          plugins: { legend: { display: kind === "doughnut" || kind === "pie" || datasets.length > 1, position: "right", labels: { boxWidth: 10, color: ink, font: { size: 11 } } } },
          scales: kind === "doughnut" || kind === "pie" ? {} : {
            x: { grid: { display: !horizontal ? false : true, color: "rgba(127,140,160,.15)" }, ticks: { color: ink, font: { size: 11 } }, stacked: !!v.stacked },
            y: { grid: { display: horizontal ? false : true, color: "rgba(127,140,160,.15)" }, ticks: { color: ink, font: { size: 11 } }, stacked: !!v.stacked, beginAtZero: true },
          },
          onClick: (e, els) => {
            if (!v.field || !els.length) return;
            const lab = d.labels[els[0].index];
            state.filters[v.field] = String(state.filters[v.field]) === String(lab) ? "" : lab;
            render();
          },
        },
      });
      charts.push(c);
    }

    function gauge(body, val, v) {
      const pct = Math.max(0, Math.min(100, val));
      const color = pct >= (v.good || 80) ? "#4C8A2B" : pct >= (v.warn || 60) ? "#C98A0B" : "#E07A5F";
      body.innerHTML = `<svg viewBox="0 0 200 120" style="width:100%;height:100%">
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="rgba(127,140,160,.2)" stroke-width="18" stroke-linecap="round"/>
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="${color}" stroke-width="18" stroke-linecap="round" pathLength="100" stroke-dasharray="${pct} 100"/>
        <text x="100" y="92" text-anchor="middle" font-size="30" font-weight="700" fill="currentColor">${H.pct(pct)}</text>
        <text x="100" y="114" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${v.sub || ""}</text></svg>`;
    }

    function table(body, d, v) {
      const wrap = document.createElement("div");
      wrap.className = "pbi-scroll";
      let rows = d.rows;
      if (v.search) {
        const s = document.createElement("input");
        s.className = "pbi-search"; s.placeholder = "Search…"; s.value = state.search;
        s.style.cssText = "width:100%;margin-bottom:6px";
        s.oninput = () => { state.search = s.value; const pos = s.selectionStart; render(); const n = document.querySelector(".pbi-search"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
        body.parentElement.insertBefore(s, body);
        if (state.search) rows = rows.filter((r) => r.cells.join(" ").toLowerCase().includes(state.search.toLowerCase()));
      }
      wrap.innerHTML = `<table class="pbi-table"><thead><tr>${d.columns.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map((r, i) => `<tr class="${v.drill ? "click" : ""}" data-i="${i}">${r.cells.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      body.appendChild(wrap);
      if (v.drill) wrap.querySelectorAll("tbody tr").forEach((tr) => (tr.onclick = () => { state.selected = rows[+tr.dataset.i].key; state.page = v.drill; render(); window.scrollTo(0, 0); }));
    }

    function render() {
      charts.splice(0).forEach((c) => c.destroy());
      renderSlicers(); renderActive(); renderTabs();
      const page = cfg.pages.find((p) => p.name === state.page);
      const host = document.getElementById("page");
      host.innerHTML = "";
      if (page.drill) {
        const b = document.createElement("button");
        b.className = "pbi-clear pbi-back"; b.textContent = "← Back";
        b.onclick = () => { state.page = page.back || cfg.pages[0].name; render(); };
        host.appendChild(b);
        if (!state.selected && page.defaultKey) state.selected = page.defaultKey(ctx);
      }
      const grid = document.createElement("div");
      grid.className = "pbi-grid";
      host.appendChild(grid);
      for (const v of page.visuals) {
        const el = document.createElement("div");
        el.className = "pbi-vis" + (v.type === "card" ? " pbi-card" : "");
        el.style.gridColumn = `${v.x + 1} / span ${v.w}`;
        el.style.gridRow = `${v.y + 1} / span ${v.h}`;
        el.innerHTML = `<h4><span>${v.title || ""}</span>${v.field ? '<span title="Click to cross-filter">⇅</span>' : ""}</h4><div class="body"></div>`;
        grid.appendChild(el);
        const body = el.querySelector(".body");
        const d = v.data(ctx);
        if (v.type === "card") body.innerHTML = `<div class="v">${d.value}</div><div class="s">${d.sub || ""}</div>`;
        else if (v.type === "gauge") gauge(body, d.value, v);
        else if (v.type === "table") table(body, d, v);
        else if (v.type === "text") body.innerHTML = `<div class="pbi-text">${d.html}</div>`;
        else chart(body, v.type, d, v);
      }
    }
    render();
  }

  window.PBI = { report, H, rng };
})();
