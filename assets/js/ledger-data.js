// Made-up entries of folder ATLAS for 2026, generated the same way on every load (fixed seed).
// Used by the posting, consultation, declaration and diagnostic pages. Load after accounting-data.js.
//
//   LEDGER.entries   [{ id, journal, num, date, docDate, period, ref, label, tp, status, author, lines: [{ account, label, debit, credit, tp, due, on, letter }] }]
//                    (line.on: the movement date of a bank line)
//   LEDGER.lines()   every line, with .entry pointing to its entry
//   LEDGER.trial({ from, to, accounts })   trial balance rows per account
//   LEDGER.open(tpKey)   the third party's unmatched lines
//   LEDGER.TODAY     16/12/2026, the demo's "today"

const LEDGER = (() => {
  let seed = 20261216;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const between = (a, b) => a + rnd() * (b - a);
  const r2 = (n) => Math.round(n * 100) / 100;
  const r10 = (n) => Math.round(n / 10) * 10;
  const TODAY = new Date(2026, 11, 16);
  const TP = Object.fromEntries(ACC.thirdParties.map((t) => [t.key, t]));
  const AUTHORS = ["Nadia Benali", "Omar Chraibi", "Sara Lahlou"];
  const day = (m, d) => new Date(2026, m, d);
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

  const entries = [];
  const counters = {};
  function add(journal, date, ref, label, lines, o = {}) {
    const j = ACC.journals.find((x) => x.code === journal);
    const status = o.status || "validated";
    let num = "";
    if (status === "validated") {
      const perMonth = j.format.includes("MM");
      const k = journal + (perMonth ? date.getMonth() : "");
      counters[k] = (counters[k] || 0) + 1;
      num = j.format.replace("YY", "26").replace("MM", String(date.getMonth() + 1).padStart(2, "0")).replace(/n+/, (m) => String(counters[k]).padStart(m.length, "0"));
    }
    const e = {
      id: entries.length + 1, journal, num, date, docDate: o.docDate || date, period: date.getMonth() + 1, ref, label, tp: o.tp || "", status,
      author: o.author || AUTHORS[Math.floor(rnd() * (status === "draft" ? 1 : 3))],
      lines: lines.filter((l) => l[2] || l[3]).map(([account, lbl, debit, credit, tp, due, on]) => ({ account, label: lbl || label, debit: r2(debit || 0), credit: r2(credit || 0), tp: tp || "", due: due || null, on: on || null, letter: "" })),
    };
    entries.push(e);
    return e;
  }

  // ---------------------------------------------------------------- opening entry (à-nouveaux)
  const openCust = { "HOTEL-PALM": 120000, "RES-ANFA": 95000, "PROMO-BOUSK": 80000, "ECOLE-ORANG": 45000, "CAFE-ZERK": 25000, "BENNANI-R": 15000 };
  const openSupp = { "SCIERIE-NORD": 90000, "BOIS-PANNEAUX": 70000, "QUINC-DERB": 8000, "TRANS-RAPIDE": 12000, "RESEAU-TEL": 3000, "REGIE-EAU": 5000, "OUTILS-EU": 22000 };
  const loanOpen = ACC.loans.filter((l) => l.type === "Loan" && new Date(l.start) < new Date(2026, 0, 1)).reduce((t, l) => t + ACC.loanPosition(l, new Date(2025, 11, 31)).remaining, 0);
  const op = [
    ["23320000", "", 350000], ["23320100", "", 600000], ["23400000", "", 688000], ["23550000", "", 85000], ["23510000", "", 64000],
    ["28330000", "", 0, 310916.67], ["28340000", "", 0, 121800], ["28350000", "", 0, 70000], ["31210000", "", 140000], ["51610000", "", 6000], ["51410001", "", 300000],
    ["11110000", "", 0, 500000], ["44630000", "Current account · Ahmed Tazi", 0, 250000], ["11400000", "", 0, 50000], ["14810000", "", 0, loanOpen],
    ["44560000", "VAT due for December 2025", 0, 28400], ["44410000", "CNSS December 2025", 0, 4850], ["44525000", "IR December 2025", 0, 850],
    ...Object.entries(openCust).map(([k, v]) => ["34210000", `Opening · ${TP[k].name}`, v, 0, k, day(0, 10)]),
    ...Object.entries(openSupp).map(([k, v]) => ["44110000", `Opening · ${TP[k].name}`, 0, v, k, day(0, 30)]),
  ];
  const opD = op.reduce((t, l) => t + (l[2] || 0), 0), opC = op.reduce((t, l) => t + (l[3] || 0), 0);
  op.push(["11610000", "", opC > opD ? opC - opD : 0, opD > opC ? opD - opC : 0]);   // retained earnings balance the opening entry
  add("ANV", day(0, 1), "ANV-2026", "Opening entries 2026", op, { author: "Nadia Benali" });

  // ---------------------------------------------------------------- the year, month by month
  const customers = ["HOTEL-PALM", "RES-ANFA", "PROMO-BOUSK", "ECOLE-ORANG", "CAFE-ZERK", "BENNANI-R"];
  const custWeight = [3, 3, 2, 2, 1, 1];
  const pickCust = () => { let x = rnd() * 12; for (let i = 0; i < customers.length; i++) { x -= custWeight[i]; if (x < 0) return customers[i]; } return customers[0]; };
  const SUPP = {
    "SCIERIE-NORD": { n: [1, 2], ht: [15000, 40000], vat: 0.2, acc: "61210000", what: "Bois massif" },
    "BOIS-PANNEAUX": { n: [1, 1], ht: [10000, 30000], vat: 0.2, acc: "61210000", what: "Panneaux MDF et contreplaqué" },
    "QUINC-DERB": { n: [1, 2], ht: [500, 4000], vat: 0.2, acc: "61250000", what: "Quincaillerie" },
    "TRANS-RAPIDE": { n: [1, 2], ht: [1000, 5000], vat: 0.14, acc: "61420000", what: "Transport de marchandises" },
    "RESEAU-TEL": { n: [1, 1], ht: [800, 1500], vat: 0.2, acc: "61450000", what: "Abonnement téléphone et internet" },
    "REGIE-EAU": { n: [1, 1], ht: [2000, 4500], vat: 0.14, acc: "61250000", what: "Eau et électricité" },
  };
  let invNo = 0, payroll = [];
  const VAT_RATE_NAME = (r) => `${Math.round(r * 100)} %`;
  const lastDay = (m) => new Date(2026, m + 1, 0).getDate();
  const dayIn = (m) => (m === 11 ? 1 + Math.floor(rnd() * 13) : 1 + Math.floor(rnd() * (lastDay(m) - 2)));

  for (let m = 0; m < 12; m++) {
    const dec = m === 11;
    // sales invoices
    const nSales = 5 + Math.floor(rnd() * 4) - (dec ? 2 : 0);
    for (let i = 0; i < nSales; i++) {
      const k = pickCust(), t = TP[k], dt = day(m, dayIn(m)), ht = r10(between(4000, 38000)), vat = r2(ht * 0.2);
      const ref = `F26-${String(++invNo).padStart(4, "0")}`;
      const what = t.defAccount === "71240000" ? "Pose et entretien" : pick(["Portes intérieures", "Placards sur mesure", "Cuisine équipée", "Habillage bois", "Mobilier d'accueil"]);
      add("VTE", dt, ref, `${what} · ${t.name}`, [
        ["34210000", `${ref} ${t.name}`, ht + vat, 0, k, addDays(dt, t.term)], [t.defAccount || "71210000", what, 0, ht], ["44550000", `TVA ${VAT_RATE_NAME(0.2)}`, 0, vat],
      ], { tp: k, status: dec && i >= nSales - 1 ? "draft" : "validated" });
    }
    // purchase invoices
    Object.entries(SUPP).forEach(([k, s]) => {
      const n = s.n[0] + Math.floor(rnd() * (s.n[1] - s.n[0] + 1));
      for (let i = 0; i < n; i++) {
        const t = TP[k], dt = day(m, dayIn(m)), ht = r2(between(...s.ht)), vat = r2(ht * s.vat);
        add("ACH", dt, `${k.slice(0, 3)}-${2600 + m * 7 + i + Math.floor(rnd() * 5)}`, `${s.what} · ${t.name}`, [
          [s.acc, s.what, ht, 0], ["34552000", `TVA ${VAT_RATE_NAME(s.vat)}`, vat, 0], ["44110000", t.name, 0, ht + vat, k, addDays(dt, t.term)],
        ], { tp: k, status: dec && k === "QUINC-DERB" ? "draft" : "validated" });
      }
    });
    if (m % 3 === 1) {   // imported tools, no VAT on the invoice (paid at customs)
      const dt = day(m, dayIn(m)), ht = r2(between(8000, 25000));
      add("ACH", dt, `OPE-${26100 + m}`, "Outillage importé · Outils Pro Europe GmbH", [["61250000", "Outillage", ht, 0], ["44110000", "Outils Pro Europe GmbH", 0, ht, "OUTILS-EU", addDays(dt, 60)]], { tp: "OUTILS-EU" });
    }
    // payroll at month end (not yet for December)
    if (!dec) {
      const end = day(m, lastDay(m)), gross = 17100, cnssE = r2(gross * 0.0448), cnssR = r2(gross * 0.2109), ir = 850, net = r2(gross - cnssE - ir);
      add("SAL", end, `PAIE-${String(m + 1).padStart(2, "0")}`, `Payroll ${end.toLocaleString("en-GB", { month: "long" })}`, [
        ["61710000", "Gross salaries", gross, 0], ["61740000", "Employer CNSS", cnssR, 0],
        ["44410000", "CNSS (employee and employer)", 0, cnssE + cnssR], ["44525000", "IR withheld", 0, ir], ["44320000", "Net pay", 0, net],
      ]);
      payroll.push({ m, net, cnss: cnssE + cnssR, ir });
    }
  }

  // ---------------------------------------------------------------- VAT returns (monthly, accrual basis in this demo)
  for (let m = 0; m < 11; m++) {
    const end = day(m, lastDay(m));
    const vs = entries.filter((e) => e.status === "validated" && e.period === m + 1).flatMap((e) => e.lines);
    const coll = r2(vs.filter((l) => l.account === "44550000").reduce((t, l) => t + l.credit - l.debit, 0));
    const ded = r2(vs.filter((l) => l.account === "34552000").reduce((t, l) => t + l.debit - l.credit, 0));
    add("TVA", end, `TVA-${String(m + 1).padStart(2, "0")}`, `VAT return ${end.toLocaleString("en-GB", { month: "long" })}`, [
      ["44550000", "VAT collected", coll, 0], ["34552000", "VAT deductible", 0, ded], ["44560000", "VAT due", 0, r2(coll - ded)],
    ]);
  }

  // ---------------------------------------------------------------- bank and cash, statement by statement
  const letters = {};
  const nextLetter = (k) => { const n = (letters[k] = (letters[k] || 0) + 1) - 1; return String.fromCharCode(65 + Math.floor(n / 26)) + String.fromCharCode(65 + (n % 26)); };
  const vatPaid = (m) => entries.find((e) => e.ref === `TVA-${String(m + 1).padStart(2, "0")}`)?.lines.find((l) => l.account === "44560000").credit;
  const instal = (l, m) => ACC.schedule(l).filter((r) => r.date.getFullYear() === 2026 && r.date.getMonth() === m);

  for (let m = 0; m < 12; m++) {
    const dec = m === 11, end = dec ? day(11, 15) : day(m, lastDay(m)), mv = [];
    const tpLine = (acc, l, sign) => mv.push({ dt: l._pay, acc, tp: l.tp, label: l.label, amt: sign * (l.debit || l.credit), match: l });
    // customers pay around their due date; suppliers are paid at the due date
    entries.filter((e) => e.status === "validated").forEach((e) => e.lines.forEach((l) => {
      if (!l.tp || !l.due || l.letter || l._planned) return;
      const cust = l.account === "34210000";
      const late = cust ? Math.floor(between(-10, 35)) : Math.floor(between(-5, 5));
      const pay = addDays(l.due, late);
      if (pay > end || pay < day(m, 1)) { if (pay < day(m, 1)) { l._pay = day(m, 2 + Math.floor(rnd() * 5)); } else return; } else l._pay = pay;
      if (cust && rnd() < 0.12 && !dec) return;   // some customers are late
      if (l.tp === "PROMO-BOUSK" && cust && m > 8) return;   // a slow payer, to show in reminders
      l._planned = true;
      tpLine(cust ? "34210000" : "44110000", l, cust ? 1 : -1);
    }));
    if (m > 0 && payroll[m - 1]) {
      const p = payroll[m - 1];
      mv.push({ dt: day(m, 3), acc: "44320000", label: "Salaries paid", amt: -p.net });
      mv.push({ dt: day(m, 10), acc: "44410000", label: "CNSS paid", amt: -p.cnss });
      mv.push({ dt: day(m, 12), acc: "44525000", label: "IR paid", amt: -p.ir });
    }
    if (m === 0) { mv.push({ dt: day(0, 8), acc: "44410000", label: "CNSS December 2025", amt: -4850 }, { dt: day(0, 12), acc: "44525000", label: "IR December 2025", amt: -850 }, { dt: day(0, 19), acc: "44560000", label: "VAT December 2025", amt: -28400 }); }
    if (m > 0) mv.push({ dt: day(m, 19), acc: "44560000", label: `VAT ${day(m - 1, 1).toLocaleString("en-GB", { month: "long" })}`, amt: -vatPaid(m - 1) });
    ACC.loans.forEach((l) => instal(l, m).forEach((r) => {
      if (r.date > end) return;
      if (l.type === "Leasing") mv.push({ dt: r.date, acc: "61320000", label: `Leasing rent ${l.key}`, amt: -r.payment });
      else { mv.push({ dt: r.date, acc: "14810000", label: `Loan ${l.key} · capital ${r.n}`, amt: -r.capital }); mv.push({ dt: r.date, acc: "63110000", label: `Loan ${l.key} · interest ${r.n}`, amt: -r.interest }); }
    }));
    if (m === 6) mv.push({ dt: day(6, 1), acc: "14810000", label: "Loan EMP-2026-02 released", amt: 350000 });
    // advances and the partners' current account (for the closing operations)
    if (m === 9) mv.push({ dt: day(9, 14), acc: "44110000", tp: "OUTILS-EU", label: "Advance on order · Outils Pro Europe GmbH", amt: -25000 });
    if (m === 10) mv.push({ dt: day(10, 20), acc: "34210000", tp: "BENNANI-R", label: "Advance on kitchen order · Rachid Bennani", amt: 15000 });
    if (m === 5) mv.push({ dt: day(5, 10), acc: "44630000", label: "Current account contribution · Ahmed Tazi", amt: 100000 });
    if (m === 8) mv.push({ dt: day(8, 25), acc: "44630000", label: "Current account repayment · Ahmed Tazi", amt: -50000 });
    mv.push({ dt: day(m, Math.min(lastDay(m), dec ? 14 : 28)), acc: "61470000", label: "Bank charges", amt: -r2(between(150, 420)) });
    mv.push({ dt: day(m, 5), acc: "51150000", label: "Cash withdrawal", amt: -3000 });
    if (dec) for (let i = mv.length - 1; i >= 0; i--) if (mv[i].dt > end) mv.splice(i, 1);   // the draft statement stops on the 15th
    mv.sort((a, b) => a.dt - b.dt);
    const lines = [];
    mv.forEach((x) => {
      if (x.match) {
        const letter = nextLetter(x.tp);
        x.match.letter = letter;
        lines.push([x.acc, `Payment · ${TP[x.tp].name}`, x.amt < 0 ? -x.amt : 0, x.amt > 0 ? x.amt : 0, x.tp, null, x.dt]);
        lines._letters = (lines._letters || []).concat([[lines.length - 1, letter]]);
      } else lines.push([x.acc, x.label, x.amt < 0 ? -x.amt : 0, x.amt > 0 ? x.amt : 0, x.tp || "", null, x.dt]);
    });
    const net = mv.reduce((t, x) => t + x.amt, 0);
    lines.push(["51410001", "Statement total", net > 0 ? net : 0, net < 0 ? -net : 0]);
    const e = add("BQ1", end, `RL ${String(m + 1).padStart(2, "0")}/2026`, `Bank statement ${m + 1}/2026`, lines, { status: dec ? "draft" : "validated" });
    (lines._letters || []).forEach(([i, letter]) => {
      const kept = lines.filter((l) => l[2] || l[3]);
      const idx = kept.indexOf(lines[i]);
      if (idx >= 0) e.lines[idx].letter = dec ? "" : letter;
    });
    if (dec) mv.forEach((x) => { if (x.match) x.match.letter = ""; });   // a draft statement matches nothing yet

    // cash: the withdrawal and small expenses
    const cash = [["51150000", "Cash from the bank", 0, 3000]], spend = [];
    for (let i = 0; i < 4 + Math.floor(rnd() * 3); i++) spend.push(r2(between(150, 900)));
    spend.forEach((s, i) => cash.push([i % 2 ? "61250000" : "61420000", i % 2 ? "Petites fournitures" : "Carburant et péages", s, 0]));
    const out = spend.reduce((t, s) => t + s, 0);
    cash.push(["51610000", "Cash movements", 3000 > out ? 3000 - out : 0, out > 3000 ? out - 3000 : 0]);
    add("CAI", end, `CAI ${String(m + 1).padStart(2, "0")}/2026`, `Cash ${m + 1}/2026`, cash, { status: dec ? "draft" : "validated" });
  }
  entries.forEach((e) => e.lines.forEach((l) => { delete l._pay; delete l._planned; }));
  entries.sort((a, b) => a.date - b.date || a.id - b.id);

  function pick(a) { return a[Math.floor(rnd() * a.length)]; }

  // ---------------------------------------------------------------- reading the ledger
  const allLines = entries.flatMap((e) => e.lines.map((l, i) => Object.assign(l, { entry: e, i })));
  const lines = ({ drafts = false } = {}) => allLines.filter((l) => drafts || l.entry.status === "validated");
  const label = (n) => ACC.accountLabel(n);

  /** Trial balance: one row per account with opening (à-nouveaux), period debit and credit, and closing balance. */
  function trial({ from = 1, to = 12, drafts = false } = {}) {
    const rows = new Map();
    lines({ drafts }).forEach((l) => {
      const p = l.entry.period, anv = l.entry.journal === "ANV";
      if (p > to) return;
      const r = rows.get(l.account) || { account: l.account, label: label(l.account), openD: 0, openC: 0, debit: 0, credit: 0 };
      if (anv || p < from) { r.openD += l.debit; r.openC += l.credit; } else { r.debit += l.debit; r.credit += l.credit; }
      rows.set(l.account, r);
    });
    return [...rows.values()].map((r) => {
      const b = r.openD + r.debit - r.openC - r.credit;
      return { ...r, open: r2(r.openD - r.openC), balance: r2(b), balD: b > 0 ? r2(b) : 0, balC: b < 0 ? r2(-b) : 0 };
    }).sort((a, b) => a.account.localeCompare(b.account));
  }

  /** A third party's lines on its control account, open (not matched) first. */
  const tpLines = (key, { drafts = false } = {}) => lines({ drafts }).filter((l) => l.tp === key && /^(3421|4411|3411|4421)/.test(l.account));
  const open = (key) => tpLines(key).filter((l) => !l.letter);
  const tpBalance = (key) => r2(tpLines(key).reduce((t, l) => t + l.debit - l.credit, 0));

  return { entries, lines, trial, tpLines, open, tpBalance, TODAY };
})();
