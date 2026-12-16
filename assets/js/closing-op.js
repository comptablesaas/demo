// The frame shared by the four closing operations (long-term loans, reclassification, interest, currency revaluation).
// Each runs the same way: choose the year and the settings, check the calculation, look at the entries it proposes,
// post them in the closing journal (CLO), and keep a history so an operation never runs twice for a year.
//
//   mountClosingOp({
//     crumb, title, sub, notice,               // header and the rule it applies
//     settings: (year) => html,                // the settings card; inputs with data-p="name" are read into params
//     compute: (year, params) => ({ columns, rows, total, entries: [[account, label, debit, credit, tp]], note }),
//     reverse: true,                           // the entries are reversed on the first day of the next year
//     history: [{ year, on, by, status, amount }],
//   });

function mountClosingOp(cfg) {
  const $ = (id) => document.getElementById(id);
  const YEARS = [
    { y: 2025, label: "2025", state: "Closing period open", canPost: true },
    { y: 2026, label: "2026", state: "Preview: the closing period isn't open yet", canPost: false },
  ];
  let year = 2025;

  $("page").innerHTML = `
    ${folderPageHead({ crumb: cfg.crumb || "Accounting › Entries › Closing operations", title: cfg.title, sub: cfg.sub })}
    ${cfg.notice ? `<div class="notice ${cfg.noticeKind || ""}" style="margin-bottom:14px">${icon(cfg.noticeKind === "warn" ? "alert" : "info")}<span>${cfg.notice}</span></div>` : ""}
    <div class="cl-layout">
      <div class="cl-main">
        <section class="card cl-step"><div class="card-head"><span class="cl-n">1</span><h3>Year and settings</h3></div>
          <div class="card-body">
            <div class="fp-chips" id="cl-years" style="margin-bottom:12px">${YEARS.map((x) => `<label class="opt"><input type="radio" name="cl-year" value="${x.y}" ${x.y === year ? "checked" : ""} /><span>${x.label} · ${x.state.split(":")[0].toLowerCase()}</span></label>`).join("")}</div>
            <div id="cl-settings"></div>
          </div></section>
        <section class="card cl-step"><div class="card-head"><span class="cl-n">2</span><h3>Calculation</h3><span class="muted" id="cl-calc-sub"></span><div class="actions"><button class="btn sm" data-demo="Calculation report exported to Excel for the year-end file (demo).">${icon("export")} Excel</button></div></div>
          <div class="table-wrap"><table class="data" id="cl-calc"></table></div>
          <div id="cl-note"></div></section>
        <section class="card cl-step"><div class="card-head"><span class="cl-n">3</span><h3>Entries to post</h3><span class="muted" id="cl-entry-sub"></span></div>
          <div class="table-wrap"><table class="data" id="cl-entries"></table></div>
          <div class="card-body cl-post" id="cl-post"></div></section>
      </div>
      <aside class="card cl-hist"><div class="card-head"><h3>History</h3></div><div id="cl-history"></div></aside>
    </div>`;

  const params = () => Object.fromEntries([...document.querySelectorAll("#cl-settings [data-p]")].map((el) => [el.dataset.p, el.type === "checkbox" ? el.checked : el.value]));

  function draw() {
    const yi = YEARS.find((x) => x.y === year), p = params();
    const r = cfg.compute(year, p);
    $("cl-calc-sub").textContent = `at 31/12/${year}`;
    $("cl-calc").innerHTML = `<thead><tr>${r.columns.map((c) => `<th class="${c.num ? "num" : ""}">${c.label}</th>`).join("")}</tr></thead>
      <tbody>${r.rows.map((row) => `<tr>${r.columns.map((c, i) => `<td class="${c.num ? "num mono" : ""} ${c.cls || ""}">${row[i] ?? ""}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${r.columns.length}" class="empty">${r.empty || "Nothing to process for this year."}</td></tr>`}</tbody>
      ${r.total ? `<tfoot><tr>${r.total.map((v, i) => `<td class="${r.columns[i].num ? "num mono" : ""}">${v ?? ""}</td>`).join("")}</tr></tfoot>` : ""}`;
    $("cl-note").innerHTML = r.note ? `<div class="card-body" style="padding-top:10px"><div class="notice ${r.noteKind || ""}">${icon(r.noteKind === "warn" ? "alert" : "info")}<span>${r.note}</span></div></div>` : "";

    const E = r.entries || [], td = E.reduce((t, l) => t + (l[2] || 0), 0), tc = E.reduce((t, l) => t + (l[3] || 0), 0);
    $("cl-entry-sub").textContent = E.length ? `journal CLO · dated 31/12/${year}${cfg.reverse ? ` · reversed on 01/01/${year + 1}` : ""}` : "";
    $("cl-entries").innerHTML = E.length ? `<thead><tr><th>Account</th><th>Label</th><th>Third party</th><th class="num">Debit</th><th class="num">Credit</th></tr></thead>
      <tbody>${E.map((l) => `<tr><td class="mono">${l[0]}${l[5] ? ` <span class="badge outline" title="Account to confirm with an accountant">to confirm</span>` : ""}</td><td>${l[1]}</td><td>${l[4] || ""}</td><td class="num mono">${l[2] ? mad(l[2]) : ""}</td><td class="num mono">${l[3] ? mad(l[3]) : ""}</td></tr>`).join("")}</tbody>
      <tfoot><tr><td colspan="3">Total</td><td class="num mono">${mad(td)}</td><td class="num mono">${mad(tc)}</td></tr></tfoot>` : `<tbody><tr><td class="empty">${r.noEntries || "No entry: nothing to post."}</td></tr></tbody>`;

    const done = cfg.history.find((h) => h.year === year && h.status === "Posted");
    $("cl-post").innerHTML = !E.length ? "" : done
      ? `<div class="notice ok">${icon("check")}<span>Already posted for ${year} on ${done.on} by ${done.by}. To run it again, cancel that run first: its entries are reversed, never deleted.</span></div>
         <div style="display:flex;gap:8px;margin-top:10px"><span class="grow" style="flex:1"></span><button class="btn" data-demo="The ${year} run is cancelled with a reversing entry (demo).">${icon("refresh")} Cancel the ${year} run</button></div>`
      : `<div style="display:flex;gap:8px;align-items:center">
          ${cfg.reverse ? `<label class="fp-switch" style="flex:1"><span>Reverse on 01/01/${year + 1}, in the opening period</span><input type="checkbox" role="switch" checked /></label>` : `<span style="flex:1"></span>`}
          <button class="btn primary" ${yi.canPost ? "" : "disabled"} data-demo="Posted in journal CLO (demo: nothing is saved). The run is added to the history.">${icon("check")} Post ${E.length} lines</button></div>
         ${yi.canPost ? "" : `<div class="hint" style="margin-top:6px">${yi.state}. The calculation is shown so the issue can be seen during the year.</div>`}`;

    $("cl-history").innerHTML = cfg.history.length ? cfg.history.map((h) => `<div class="cl-run">
        <div class="l1"><b>${h.year}</b><span class="badge ${h.status === "Posted" ? "ok" : "outline"}">${h.status}</span></div>
        <div class="l2">${h.on} · ${h.by}</div>${h.amount != null ? `<div class="l2 mono">${mad(h.amount)} MAD</div>` : ""}${h.note ? `<div class="l2">${h.note}</div>` : ""}</div>`).join("")
      : `<div class="empty-sm">Never run in this folder.</div>`;
  }

  function settings() { $("cl-settings").innerHTML = cfg.settings(year); $("cl-settings").querySelectorAll("[data-p]").forEach((el) => el.addEventListener(el.tagName === "SELECT" || el.type === "checkbox" || el.type === "radio" ? "change" : "input", draw)); }
  document.querySelectorAll('[name="cl-year"]').forEach((r) => (r.onchange = () => { year = +r.value; settings(); draw(); }));
  settings(); draw();
}
