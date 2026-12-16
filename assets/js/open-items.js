// Customer and supplier open items: one screen, with kind "C" or "S" (specs TRE-01 and TRE-02).
// Unpaid invoices aged at a reference date, the invoices of each third party, matching (lettrage),
// and for suppliers the legal payment terms of law 69-21.

function mountOpenItems(kind) {
  const $ = (id) => document.getElementById(id);
  const C = kind === "C", CTRL = C ? "34210000" : "44110000", WHO = C ? "customer" : "supplier", SIGN = C ? 1 : -1;
  const TODAY = LEDGER.TODAY;
  const day = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const r2 = (n) => Math.round(n * 100) / 100;
  const esc = (x) => String(x ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const list = ACC.thirdParties.filter((t) => t.types.includes(kind));
  const isPay = (l) => /^(BQ|CAI)/.test(l.entry.journal);
  // law 69-21 (to confirm with an accountant): 60 days when no term is agreed, 120 at most; the fine starts at 2.75 % for the first month late, then 0.85 % a month
  const LAW = { def: 60, max: 120, first: 0.0275, next: 0.0085, threshold: 2000000 };
  const legalTerm = (t) => Math.min(t.term || LAW.def, LAW.max);

  $("head").innerHTML = folderPageHead({
    crumb: "Management › Treasury", title: C ? "Customer open items" : "Supplier open items",
    sub: C ? "what customers still owe, by how late it is" : "what is still owed to suppliers, and since when",
    actions: (C ? `<a class="btn" href="reminders.html">${icon("send")} Payment reminders</a>` : `<a class="btn" href="payments.html">${icon("bank")} Prepare payments</a>`)
      + `<button class="btn" id="suggest-btn">${icon("refresh")} Suggest matches</button><button class="btn" id="print-btn">${icon("doc")} Print</button>`,
  });

  let REF = new Date(TODAY);
  const expanded = new Set();
  const picked = new Map();   // tp key → Set of line ids

  // when each matching group was settled: the latest payment carrying its letter
  const settled = () => {
    const m = new Map();
    LEDGER.lines().filter((l) => l.letter && l.account === CTRL).forEach((l) => {
      const k = l.tp + "|" + l.letter, d = isPay(l) ? (l.on || l.entry.date) : l.entry.date;
      if (!m.has(k) || m.get(k) < d) m.set(k, d);
    });
    return m;
  };

  function openLines(t, S) {
    return LEDGER.lines().filter((l) => l.tp === t.key && l.account === CTRL && (l.entry.journal === "ANV" || (l.on || l.entry.date) <= REF)
      && (!l.letter || S.get(t.key + "|" + l.letter) > REF));
  }
  const id = (l) => `${l.entry.id}-${l.i}`;
  const amt = (l) => r2(SIGN * (l.debit - l.credit));
  const lateDays = (l) => (l.due ? Math.floor((REF - l.due) / 864e5) : null);

  function stats(t, S) {
    const ls = openLines(t, S), b = { b90: 0, b60: 0, b30: 0, b0: 0, nyd: 0, pay: 0, legal: 0, fine: 0 };
    ls.forEach((l) => {
      const a = amt(l), d = lateDays(l);
      if (a < 0 || d === null) { b.pay += a; return; }
      if (d > 90) b.b90 += a; else if (d > 60) b.b60 += a; else if (d > 30) b.b30 += a; else if (d > 0) b.b0 += a; else b.nyd += a;
      if (!C) {
        const over = Math.floor((REF - day(l.entry.docDate || l.entry.date, legalTerm(t))) / 864e5);
        if (over > 0 && l.entry.journal !== "ANV") { b.legal += a; b.fine += a * (LAW.first + LAW.next * (Math.ceil(over / 30) - 1)); }
      }
    });
    const all = LEDGER.lines().filter((l) => l.tp === t.key && l.account === CTRL && (l.on || l.entry.date) <= REF);
    const lastPay = all.filter(isPay).pop(), lastInv = all.filter((l) => /^(VTE|ACH)$/.test(l.entry.journal)).pop();
    return { t, ls, ...b, total: r2(ls.reduce((s, l) => s + amt(l), 0)), lastPay: lastPay ? lastPay.on || lastPay.entry.date : null, lastInv: lastInv ? lastInv.entry.date : null,
      overdue: b.b90 + b.b60 + b.b30 + b.b0 };
  }

  const f = (v) => (Math.abs(v) < 0.005 ? `<span class="faint">—</span>` : `<span class="${v < 0 ? "neg" : ""}">${mad(v)}</span>`);
  const sumOf = (k) => (rs) => f(rs.reduce((t, s) => t + s[k], 0));
  const cols = [
    { key: "x", label: "", sortable: false, w: "28px", render: (s) => `<button class="icon-btn sm oi-tw" data-x="${s.t.key}" aria-expanded="${expanded.has(s.t.key)}" title="Show the invoices">${icon("chevron")}</button>` },
    { key: "name", label: C ? "Customer" : "Supplier", sort: (s) => s.t.name, render: (s) => `<b>${esc(s.t.name)}</b><span class="sub-line">${s.t.key} · pays at ${s.t.term} days</span>` },
    { key: "total", label: "Total open", num: true, render: (s) => `<b>${f(s.total)}</b>`, total: sumOf("total") },
    { key: "b90", label: "> 90 d", num: true, thCls: "edge", cls: "edge", render: (s) => f(s.b90), total: sumOf("b90"), title: "Overdue by more than 90 days" },
    { key: "b60", label: "61–90 d", num: true, render: (s) => f(s.b60), total: sumOf("b60") },
    { key: "b30", label: "31–60 d", num: true, render: (s) => f(s.b30), total: sumOf("b30") },
    { key: "b0", label: "1–30 d", num: true, render: (s) => f(s.b0), total: sumOf("b0") },
    { key: "nyd", label: "Not yet due", num: true, render: (s) => f(s.nyd), total: sumOf("nyd") },
    { key: "pay", label: "Advances", num: true, render: (s) => f(s.pay), total: sumOf("pay"), title: C ? "Payments received and not matched to an invoice (advances)" : "Payments made and not matched to an invoice (advances)" },
    ...(C ? [] : [
      { key: "legal", label: "Past legal term", num: true, thCls: "edge", cls: "edge", render: (s) => f(s.legal), total: sumOf("legal"), title: "Unpaid after the agreed term, capped at 120 days (law 69-21)" },
      { key: "fine", label: "Fine (est.)", num: true, render: (s) => f(s.fine), total: sumOf("fine"), title: "2.75 % the first month, then 0.85 % a month (rates to confirm)" },
    ]),
    { key: "lastPay", label: "Last payment", sort: (s) => +(s.lastPay || 0), render: (s) => (s.lastPay ? dmy(s.lastPay) : `<span class="faint">—</span>`) },
  ];
  const grid = makeGrid($("grid"), { key: (s) => s.t.key, sort: "total", dir: -1, totals: true, columns: cols, empty: `No open item for these filters.`, onOpen: (s) => toggle(s.t.key) });

  let rows = [];
  function draw() {
    const S = settled(), q = ($("fq").value || "").toLowerCase(), sel = chipValue("f-sel");
    rows = list.map((t) => stats(t, S)).filter((s) => s.ls.length && (!q || `${s.t.key} ${s.t.name}`.toLowerCase().includes(q))
      && (!sel || (sel === "due" ? s.overdue > 0 : sel === "30" ? s.b30 + s.b60 + s.b90 > 0 : sel === "60" ? s.b60 + s.b90 > 0 : sel === "90" ? s.b90 > 0 : s.legal > 0)));
    grid.render(rows);
    // the invoices of each expanded third party, right under its row
    $("grid").querySelectorAll("tbody tr[data-k]").forEach((tr) => {
      const s = rows.find((x) => x.t.key === tr.dataset.k);
      if (!s || !expanded.has(s.t.key)) return;
      tr.classList.add("oi-open");
      tr.insertAdjacentHTML("afterend", `<tr class="oi-detail"><td colspan="${cols.length}">${detail(s)}</td></tr>`);
    });
    $("grid").querySelectorAll("[data-x]").forEach((b) => (b.onclick = () => toggle(b.dataset.x)));
    $("grid").querySelectorAll("[data-pick]").forEach((c) => (c.onchange = () => { const [k, lid] = c.dataset.pick.split("|"); const s = picked.get(k) || new Set(); c.checked ? s.add(lid) : s.delete(lid); picked.set(k, s); draw(); }));
    $("grid").querySelectorAll("[data-match]").forEach((b) => (b.onclick = () => match(b.dataset.match)));
    $("grid").querySelectorAll("[data-e]").forEach((tr) => (tr.ondblclick = () => openEntry(LEDGER.entries.find((e) => e.id === +tr.dataset.e))));

    const tot = rows.reduce((t, s) => t + s.total, 0), od = rows.reduce((t, s) => t + s.overdue, 0), o60 = rows.reduce((t, s) => t + s.b60 + s.b90, 0);
    $("kpis").innerHTML = [
      ["wallet", "", mad(tot, { dec: 0 }), `open on ${dmy(REF)}`],
      ["alert", od ? "warn" : "ok", mad(od, { dec: 0 }), `overdue · ${tot ? Math.round(od / tot * 100) : 0} % of the total`],
      ["calendar", o60 ? "bad" : "ok", mad(o60, { dec: 0 }), "overdue by more than 60 days"],
      C ? ["users", "", rows.filter((s) => s.overdue > 0).length, "customers with overdue invoices"]
        : ["shield", rows.some((s) => s.legal) ? "warn" : "ok", mad(rows.reduce((t, s) => t + s.fine, 0), { dec: 0 }), "fine for late payment, estimated (law 69-21)"],
    ].map(([i, k, v, l]) => `<div class="kpi" style="cursor:default"><span class="ico ${k}">${icon(i)}</span><span><span class="v mono">${v}</span><span class="l" style="display:block">${l}</span></span></div>`).join("");
    $("count").textContent = `${rows.length} ${WHO}s with open items on ${dmy(REF)}`;
    const used = !!q + !!sel + (+REF !== +TODAY);
    setFilterState({ count: used, shown: `${rows.length} ${WHO}s shown`, onClear: () => { $("fq").value = ""; chipReset("f-sel"); REF = new Date(TODAY); $("ref").value = "2026-12-16"; draw(); } });
  }

  function detail(s) {
    const sel = picked.get(s.t.key) || new Set(), ls = [...s.ls].sort((a, b) => (a.due || a.on || a.entry.date) - (b.due || b.on || b.entry.date));
    const selTot = r2(ls.filter((l) => sel.has(id(l))).reduce((t, l) => t + amt(l), 0));
    return `<div class="oi-inner">
      <table class="data oi-lines"><thead><tr><th></th><th>Date</th><th>Journal</th><th>Document</th><th>Due</th><th class="num">Days late</th>${C ? "" : `<th class="num" title="Law 69-21">Legal term</th>`}<th class="num">Amount</th></tr></thead><tbody>
      ${ls.map((l) => { const d = lateDays(l), a = amt(l), lt = !C && l.entry.journal !== "ANV" && a > 0 ? day(l.entry.docDate || l.entry.date, legalTerm(s.t)) : null; return `<tr data-e="${l.entry.id}" class="${sel.has(id(l)) ? "selected" : ""}">
        <td style="width:30px"><input type="checkbox" data-pick="${s.t.key}|${id(l)}" ${sel.has(id(l)) ? "checked" : ""} aria-label="Select for matching" /></td>
        <td>${dmy(l.on || l.entry.date)}</td><td class="mono">${l.entry.journal}</td><td>${esc(l.entry.ref)}${l.letter ? ` <span class="badge" title="Matched after ${dmy(REF)}">${l.letter} later</span>` : ""}</td>
        <td>${l.due ? dmy(l.due) : `<span class="muted">${a < 0 ? "payment" : "—"}</span>`}</td>
        <td class="num ${d > 60 ? "neg" : ""}">${d > 0 ? d : ""}</td>
        ${C ? "" : `<td class="num ${lt && lt < REF ? "neg" : ""}">${lt ? dmy(lt) : ""}</td>`}
        <td class="num mono">${f(a)}</td></tr>`; }).join("")}
      </tbody></table>
      <div class="oi-match">
        <span>${sel.size ? `${sel.size} selected · balance <b class="mono ${Math.abs(selTot) < 0.005 ? "" : "neg"}">${mad(selTot)}</b>` : "Tick an invoice and the payment that settles it to match them"}</span>
        <span class="grow"></span>
        ${sel.size ? (Math.abs(selTot) < 0.005 ? `<button class="btn primary sm" data-match="${s.t.key}">${icon("check")} Match</button>` : `<span class="hint">The selection must balance to zero. A part payment stays open for the rest.</span>`) : ""}
        ${C && s.overdue ? `<a class="btn sm" href="reminders.html">${icon("send")} Reminder</a>` : ""}
      </div></div>`;
  }

  function toggle(k) { expanded.has(k) ? expanded.delete(k) : expanded.add(k); draw(); }

  const nextLetter = (tp) => { const used = LEDGER.lines().filter((l) => l.tp === tp && l.letter).map((l) => l.letter).sort(); const last = used[used.length - 1] || "AA"; const n = (last.charCodeAt(0) - 65) * 26 + last.charCodeAt(1) - 65 + 1; return String.fromCharCode(65 + Math.floor(n / 26)) + String.fromCharCode(65 + (n % 26)); };
  function match(tp, quiet) {
    const sel = picked.get(tp), letter = nextLetter(tp);
    LEDGER.lines().filter((l) => sel.has(id(l))).forEach((l) => (l.letter = letter));
    picked.delete(tp);
    if (!quiet) toast(`Matched with code ${letter} on ${dmy(TODAY)} by ${DEMO.me.first} ${DEMO.me.last}. Matching can be undone; the change is logged.`);
    draw();
  }

  // automatic matching: a payment and invoices of the same third party with exactly the same total
  $("suggest-btn").onclick = () => {
    const S = settled(), props = [];
    list.forEach((t) => {
      const ls = openLines(t, S), pays = ls.filter((l) => amt(l) < 0), invs = ls.filter((l) => amt(l) > 0);
      pays.forEach((p) => {
        const one = invs.find((i) => Math.abs(amt(i) + amt(p)) < 0.005);
        if (one) return props.push({ t, lines: [p, one] });
        for (let a = 0; a < invs.length; a++) for (let b = a + 1; b < invs.length; b++) if (Math.abs(amt(invs[a]) + amt(invs[b]) + amt(p)) < 0.005) return props.push({ t, lines: [p, invs[a], invs[b]] });
      });
    });
    const o = showDialog(`
      <div class="dialog-head"><h2>Suggested matches</h2><button class="icon-btn" data-close title="Close">${icon("x")}</button></div>
      <div class="dialog-body">${props.length ? `<div class="hint">A payment and invoices of the same ${WHO} with exactly the same total.</div>
        ${props.map((p, i) => `<label class="radio-card"><input type="checkbox" data-p="${i}" checked /><div><b>${esc(p.t.name)}</b>${p.lines.map((l) => `<span style="display:block">${esc(l.entry.ref)} · ${dmy(l.on || l.entry.date)} · ${mad(amt(l))}</span>`).join("")}</div></label>`).join("")}`
        : `<div class="notice">${icon("info")}<div>No exact match found. The unmatched payments are advances (${rows.filter((s) => s.pay).map((s) => s.t.name).join(", ") || "none"}): they wait for their invoice. Match them by hand when it comes.</div></div>`}</div>
      <div class="dialog-foot"><button class="btn" data-close>Close</button>${props.length ? `<button class="btn primary" id="sg-ok">${icon("check")} Match the ticked ones</button>` : ""}</div>`, "sm");
    const ok = o.querySelector("#sg-ok");
    if (ok) ok.onclick = () => { let n = 0; o.querySelectorAll("[data-p]:checked").forEach((c) => { const p = props[+c.dataset.p]; picked.set(p.t.key, new Set(p.lines.map(id))); match(p.t.key, true); n++; }); closeDialog(); toast(`${n} groups matched.`); };
  };

  $("print-btn").onclick = () => printPreview(C ? "Customer open items" : "Supplier open items", `At ${dmy(REF)}`,
    `<table><thead><tr><th>${C ? "Customer" : "Supplier"}</th><th class="r">Total open</th><th class="r">&gt; 90 d</th><th class="r">61–90</th><th class="r">31–60</th><th class="r">1–30</th><th class="r">Not yet due</th></tr></thead><tbody>
     ${rows.map((s) => `<tr><td>${esc(s.t.name)}</td><td class="r">${mad(s.total)}</td><td class="r">${mad(s.b90)}</td><td class="r">${mad(s.b60)}</td><td class="r">${mad(s.b30)}</td><td class="r">${mad(s.b0)}</td><td class="r">${mad(s.nyd)}</td></tr>`).join("")}</tbody></table>`);

  if (!C) {
    const ca = CPC_2025.C12;
    $("law").innerHTML = `${icon("shield")}<div><b>Law 69-21 on payment terms.</b> Unpaid after the agreed term (60 days if none, 120 at most), an invoice owes a fine to the tax office.
      ${DEMO.currentFolder().code} made ${mad(ca, { dec: 0 })} MAD of turnover in 2025, under the 2 million threshold: it files no payment-delay declaration, so the figures here are for information. Rates and thresholds to confirm with an accountant.</div>`;
  }
  $("ref").onchange = () => { const [y, m, d] = $("ref").value.split("-").map(Number); if (y) { REF = new Date(y, m - 1, d); draw(); } };
  $("fq").oninput = draw;
  document.querySelectorAll('[name="f-sel"]').forEach((el) => (el.onchange = draw));
  draw();
}
