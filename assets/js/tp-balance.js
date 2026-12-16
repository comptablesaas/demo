// Customer accounts and supplier accounts: one screen, with kind "C" or "S" (spec CON-02 and CON-03).
// The balance per third party, an A–Z index, the check against the control account, and the account detail with matching.

function mountTpBalance(kind) {
  const $ = (id) => document.getElementById(id);
  const C = kind === "C", CTRL = C ? "34210000" : "44110000", WHO = C ? "customer" : "supplier";
  const TODAY = LEDGER.TODAY;
  const list = ACC.thirdParties.filter((t) => t.types.includes(kind));

  $("head").innerHTML = folderPageHead({
    crumb: "Accounting › Consultations", title: C ? "Customer accounts" : "Supplier accounts",
    sub: `balance of each ${WHO} to date`,
    actions: `<button class="btn" id="print-btn">${icon("doc")} Print</button><button class="btn" data-demo="Exported to Excel (demo: no file).">${icon("export")} Excel</button>`,
  });
  $("az").innerHTML = ["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((l, i) => `<button class="${i ? "" : "on"}" data-az="${i ? l : ""}">${l}</button>`).join("");

  function stats(t, to) {
    const ls = LEDGER.tpLines(t.key).filter((l) => l.account === CTRL && (l.entry.journal === "ANV" || l.entry.period <= to));
    const inv = ls.filter((l) => /^(VTE|ACH)$/.test(l.entry.journal));
    const pay = ls.filter((l) => /^(BQ|CAI)/.test(l.entry.journal));
    const d = ls.reduce((s, l) => s + l.debit, 0), c = ls.reduce((s, l) => s + l.credit, 0);
    const yearAgo = new Date(TODAY); yearAgo.setFullYear(TODAY.getFullYear() - 1);
    const turnover = inv.filter((l) => l.entry.date > yearAgo).reduce((s, l) => s + (l.debit + l.credit) / 1.2, 0);
    const open = ls.filter((l) => !l.letter && l.due && /^(VTE|ACH|ANV)$/.test(l.entry.journal));
    const overdue = open.filter((l) => l.due < TODAY);
    const oldest = overdue.sort((a, b) => a.due - b.due)[0];
    return { t, debit: d, credit: c, bal: d - c, lastInv: inv[inv.length - 1]?.entry.date, lastPay: pay[pay.length - 1]?.on || pay[pay.length - 1]?.entry.date,
      turnover, overdue: overdue.reduce((s, l) => s + l.debit + l.credit, 0), oldestDays: oldest ? Math.round((TODAY - oldest.due) / 864e5) : 0, n: ls.length };
  }

  const dash = `<span class="faint">—</span>`;
  const sideOf = (v) => (Math.abs(v) < 0.005 ? dash : `${mad(Math.abs(v))} <span class="muted">${v > 0 ? "D" : "C"}</span>`);
  const grid = makeGrid($("grid"), {
    key: (s) => s.t.key, sort: "name", totals: true,
    rowClass: (s) => (s.t.active ? "" : "inactive"), onOpen: (s) => openAccount(s.t), empty: `No ${WHO} matches these filters.`,
    columns: [
      { key: "key", label: "Account", cls: "code", sort: (s) => s.t.key, render: (s) => s.t.key },
      { key: "name", label: "Name", sort: (s) => s.t.name, render: (s) => s.t.name },
      { key: "ice", label: C ? "ICE" : "ICE · IF", cls: "mono", sort: (s) => s.t.ice, render: (s) => (s.t.ice ? `${s.t.ice}${C ? "" : `<span class="sub-line">IF ${s.t.if || "—"}</span>`}` : `<span class="badge warn">Missing</span>`) },
      { key: "lastInv", label: "Last invoice", sort: (s) => +(s.lastInv || 0), render: (s) => (s.lastInv ? dmy(s.lastInv) : dash) },
      { key: "lastPay", label: "Last payment", sort: (s) => +(s.lastPay || 0), render: (s) => (s.lastPay ? dmy(s.lastPay) : dash) },
      { key: "turnover", label: "12-month turnover", num: true, title: "Excluding VAT, approximately", render: (s) => (s.turnover ? mad(s.turnover, { dec: 0 }) : dash), total: (rs) => mad(rs.reduce((t, s) => t + s.turnover, 0), { dec: 0 }) },
      { key: "overdue", label: "Overdue", num: true, title: C ? "Unpaid after the due date" : "Unpaid after the due date (law 69-21)", render: (s) => (s.overdue ? `<span class="neg">${mad(s.overdue)}</span><span class="sub-line">oldest ${s.oldestDays} days</span>` : dash), total: (rs) => mad(rs.reduce((t, s) => t + s.overdue, 0)) },
      { key: "debit", label: "Debit", num: true, render: (s) => mad(s.debit), total: (rs) => mad(rs.reduce((t, s) => t + s.debit, 0)) },
      { key: "credit", label: "Credit", num: true, render: (s) => mad(s.credit), total: (rs) => mad(rs.reduce((t, s) => t + s.credit, 0)) },
      { key: "bal", label: "Balance", num: true, render: (s) => sideOf(s.bal), total: (rs) => sideOf(rs.reduce((t, s) => t + s.bal, 0)) },
    ],
  });

  let az = "", lastSort = "";
  function draw() {
    const q = ($("fq").value || "").toLowerCase(), to = per.value().to, sort = chipValue("f-sort");
    const rows = list.map((t) => stats(t, to)).filter((s) => ($("f-inactive").checked || s.t.active)
      && (!$("f-settled").checked || Math.abs(s.bal) > 0.005)
      && (!$("f-overdue").checked || s.overdue > 0)
      && (!az || s.t.name.normalize("NFD").toUpperCase().startsWith(az))
      && (!q || `${s.t.key} ${s.t.name} ${s.t.ice}`.toLowerCase().includes(q)));
    if (sort !== lastSort) { grid.state.sort = sort || "name"; grid.state.dir = sort ? -1 : 1; lastSort = sort; }   // header clicks still work
    const shown = grid.render(rows);
    // CNC opinion no. 24 (2.5): the third parties add up to the control account
    const ctrl = LEDGER.lines().filter((l) => l.account === CTRL && (l.entry.journal === "ANV" || l.entry.period <= to)).reduce((t, l) => t + l.debit - l.credit, 0);
    const all = list.map((t) => stats(t, to)).reduce((t, s) => t + s.bal, 0);
    $("check").innerHTML = Math.abs(ctrl - all) < 0.01
      ? `<span class="badge ok">${icon("check")} Agrees with account ${CTRL}: ${mad(Math.abs(ctrl))} ${ctrl > 0 ? "D" : "C"}</span>`
      : `<span class="badge warn">${icon("alert")} Account ${CTRL} differs by ${mad(ctrl - all)}</span>`;
    $("count").textContent = `${shown.length} of ${list.length} ${WHO}s · to the end of ${MONTHS[to - 1]} 2026`;
    const used = !!q + !!az + per.changed() + $("f-settled").checked + $("f-overdue").checked + $("f-inactive").checked + !!sort;
    setFilterState({ count: used, shown: `${shown.length} ${WHO}s shown`, onClear: () => {
      $("fq").value = ""; az = ""; $("az").querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", !i)); per.reset(); chipReset("f-sort");
      ["f-settled", "f-overdue", "f-inactive"].forEach((id) => ($(id).checked = false)); draw();
    } });
  }

  // ---------------------------------------------------------------- one account, line by line
  function openAccount(t) {
    const ls = LEDGER.tpLines(t.key).filter((l) => l.account === CTRL);
    let run = 0;
    const rows = ls.map((l) => { run += l.debit - l.credit; return { l, run }; });
    const openOnly = () => document.getElementById("acc-open")?.checked;
    const d = showDrawer(`
      <div class="form-head">
        <span class="folder-badge">${t.name.slice(0, 2).toUpperCase()}</span>
        <div class="ttl"><h2>${t.name}</h2><div class="muted">${t.key} · account ${CTRL} · pays at ${t.term} days</div></div>
        <button class="icon-btn" data-close style="margin-left:auto" title="Close">${icon("x")}</button>
      </div>
      <div class="body"><div class="section">
        <label class="fp-switch" style="margin-bottom:10px"><span>Only unmatched lines</span><input type="checkbox" role="switch" id="acc-open" /></label>
        <div class="table-wrap" style="border:1px solid var(--border);border-radius:8px;max-height:calc(100vh - 260px)"><table class="data" id="acc-grid"></table></div>
      </div></div>
      <div class="form-foot"><a class="btn" href="thirdparties.html">${icon("user")} Third party record</a><span class="grow"></span>
        ${C ? `<a class="btn" href="reminders.html">${icon("send")} Reminder</a>` : ""}
        <button class="btn primary" data-close>Close</button></div>`);
    const paint = () => {
      const rs = rows.filter((r) => !openOnly() || !r.l.letter);
      d.querySelector("#acc-grid").innerHTML = `<thead><tr><th>Date</th><th>Journal</th><th>Document</th><th>Due</th><th class="num">Debit</th><th class="num">Credit</th><th class="num">Balance</th><th>Match</th></tr></thead>
        <tbody>${rs.map(({ l, run }) => `<tr data-e="${l.entry.id}" style="cursor:pointer"><td>${dmy(l.on || l.entry.date)}</td><td class="mono">${l.entry.journal}</td><td>${l.entry.ref}</td>
          <td class="${l.due && !l.letter && l.due < TODAY ? "neg" : ""}">${l.due ? dmy(l.due) : ""}</td>
          <td class="num mono">${l.debit ? mad(l.debit) : ""}</td><td class="num mono">${l.credit ? mad(l.credit) : ""}</td><td class="num mono">${sideOf(run)}</td>
          <td>${l.letter ? `<span class="badge ok">${l.letter}</span>` : `<span class="badge outline">open</span>`}</td></tr>`).join("") || `<tr><td colspan="8" class="empty">No line.</td></tr>`}</tbody>`;
      d.querySelectorAll("tr[data-e]").forEach((tr) => (tr.ondblclick = () => openEntry(LEDGER.entries.find((e) => e.id === +tr.dataset.e))));
    };
    d.querySelector("#acc-open").onchange = paint; paint();
  }

  $("print-btn").onclick = () => {
    const to = per.value().to, rows = list.map((t) => stats(t, to)).filter((s) => Math.abs(s.bal) > 0.005);
    printPreview(C ? "Customer balance" : "Supplier balance", `To the end of ${MONTHS[to - 1]} 2026`,
      `<table><thead><tr><th>Account</th><th>Name</th><th class="r">Debit</th><th class="r">Credit</th><th class="r">Balance</th></tr></thead><tbody>
       ${rows.map((s) => `<tr><td>${s.t.key}</td><td>${s.t.name}</td><td class="r">${mad(s.debit)}</td><td class="r">${mad(s.credit)}</td><td class="r">${mad(Math.abs(s.bal))} ${s.bal > 0 ? "D" : "C"}</td></tr>`).join("")}</tbody></table>`);
  };
  const per = periodPicker($("per-box"), { from: 1, to: 12, onChange: draw });
  $("az").querySelectorAll("button").forEach((b) => (b.onclick = () => { az = b.dataset.az; $("az").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); draw(); }));
  $("fq").oninput = draw;
  document.querySelectorAll('[name="f-sort"], #f-settled, #f-overdue, #f-inactive').forEach((el) => (el.onchange = draw));
  draw();
}
