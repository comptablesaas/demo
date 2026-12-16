// Shared by the consultation pages: a period picker, the entry drawer, the printout preview with the
// header CNC opinion no. 24 asks for (2.7 a), and the CGNC statement templates (bilan, CPC, ESG).
// Load after ledger-data.js and grid.js.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Period choice for a filter panel: quick choices as chips, and a from–to pair. */
function periodPicker(box, { from = 1, to = 12, onChange }) {
  const start = { from, to };
  const PRE = [["Year", 1, 12], ["Q4", 10, 12], ["Open periods", 11, 12], ["November", 11, 11]];
  box.innerHTML = `
    <div class="fp-chips">${PRE.map(([l, a, b], i) => `<label class="opt"><input type="radio" name="pp-pre" value="${i}" /><span>${l}</span></label>`).join("")}</div>
    <div style="display:flex;gap:8px;align-items:center;margin-top:8px">
      <select class="input" id="pp-from" aria-label="From period">${MONTHS.map((m, i) => `<option value="${i + 1}">${m} 2026</option>`).join("")}</select>
      <span class="muted">to</span>
      <select class="input" id="pp-to" aria-label="To period">${MONTHS.map((m, i) => `<option value="${i + 1}">${m} 2026</option>`).join("")}</select>
    </div>`;
  const f = box.querySelector("#pp-from"), t = box.querySelector("#pp-to");
  const sync = () => box.querySelectorAll('[name="pp-pre"]').forEach((r) => (r.checked = PRE[r.value][1] === +f.value && PRE[r.value][2] === +t.value));
  const set = (a, b) => { f.value = a; t.value = b; sync(); };
  set(from, to);
  box.querySelectorAll('[name="pp-pre"]').forEach((r) => (r.onchange = () => { set(PRE[r.value][1], PRE[r.value][2]); onChange?.(); }));
  [f, t].forEach((s) => (s.onchange = () => { if (+f.value > +t.value) (s === f ? t : f).value = s.value; sync(); onChange?.(); }));
  return {
    value: () => ({ from: +f.value, to: +t.value }),
    label: () => (f.value === t.value ? `${MONTHS[f.value - 1]} 2026` : `${MONTHS[f.value - 1]}–${MONTHS[t.value - 1]} 2026`),
    changed: () => +f.value !== start.from || +t.value !== start.to,
    reset: () => set(start.from, start.to),
  };
}

/** Read-only view of a validated entry, with its document. */
function openEntry(e) {
  const TP = Object.fromEntries(ACC.thirdParties.map((t) => [t.key, t]));
  const j = ACC.journals.find((x) => x.code === e.journal);
  const td = e.lines.reduce((t, l) => t + l.debit, 0), tc = e.lines.reduce((t, l) => t + l.credit, 0);
  showDrawer(`
    <div class="form-head">
      <span class="folder-badge mono" style="font-size:12px">${e.journal}</span>
      <div class="ttl"><h2>${e.ref}</h2><div class="muted">${j.name} · ${e.num || "draft"} · ${dmy(e.date)}</div></div>
      <button class="icon-btn" data-close style="margin-left:auto" title="Close">${icon("x")}</button>
    </div>
    <div class="body"><div class="section">
      <div class="grid-3" style="margin-bottom:14px">
        <div><div class="muted" style="font-size:12px">Document date</div>${dmy(e.docDate)}</div>
        <div><div class="muted" style="font-size:12px">Period</div>${MONTHS[e.period - 1]} 2026 ${e.period <= 10 ? `<span class="badge outline">${icon("lock")} closed</span>` : ""}</div>
        <div><div class="muted" style="font-size:12px">${e.status === "validated" ? "Validated by" : "Started by"}</div>${e.author}</div>
      </div>
      <div class="table-wrap" style="border:1px solid var(--border);border-radius:8px"><table class="data">
        <thead><tr><th>Account</th><th>Description</th><th>Third party</th><th class="num">Debit</th><th class="num">Credit</th><th>Match</th></tr></thead>
        <tbody>${e.lines.map((l) => `<tr><td class="mono" title="${ACC.accountLabel(l.account)}">${l.account}</td><td>${l.label}</td><td>${TP[l.tp]?.name || ""}</td><td class="num mono">${l.debit ? mad(l.debit) : ""}</td><td class="num mono">${l.credit ? mad(l.credit) : ""}</td><td class="mono">${l.letter}</td></tr>`).join("")}</tbody>
        <tfoot><tr><td colspan="3">Total</td><td class="num mono">${mad(td)}</td><td class="num mono">${mad(tc)}</td><td></td></tr></tfoot>
      </table></div>
      <div class="notice" style="margin-top:12px">${icon("lock")}<span>A validated entry can't change. To correct it, post a reversal in an open period.</span></div>
    </div></div>
    <div class="form-foot">
      ${/^(ACH|VTE|BQ)/.test(e.journal) ? `<button class="btn" data-demo="Opening ${e.ref}.pdf (demo).">${icon("clip")} Document</button>` : ""}
      <span class="grow"></span>
      <a class="btn" href="posting.html?j=${e.journal}">Open in posting</a>
      <button class="btn primary" data-close>Close</button>
    </div>`);
}

/** A printout preview: the CNC header, the body, continuous page numbers. */
function printPreview(title, period, bodyHtml, { pages = 1 } = {}) {
  const f = DEMO.currentFolder(), now = new Date(2026, 11, 16, 10, 42);
  showDialog(`
    <div class="dialog-head"><h2>Print preview</h2><span class="muted" style="margin-left:8px">${title}</span><button class="icon-btn" data-close title="Close">${icon("x")}</button></div>
    <div class="dialog-body" style="background:var(--surface-2);max-height:70vh;overflow:auto">
      <div class="paper print-page">
        <div class="pp-head"><div><b>${f.name}</b><br>ICE 002233445000067 · IF 40512387<br>Kept by Cabinet Exemple, Casablanca</div>
          <div style="text-align:right">${title}<br>${period}<br>Printed ${dmy(now)} 10:42 by Nadia Benali</div></div>
        ${bodyHtml}
        <div class="pp-foot"><span>Fiducompta desktop 1.0.0</span><span>Page 1 / ${pages}</span></div>
      </div>
    </div>
    <div class="dialog-foot"><span class="muted" style="font-size:12px;margin-right:auto">Large printouts are made on the server and downloaded when ready.</span>
      <button class="btn" data-demo="PDF made on the server (demo: no file).">${icon("export")} PDF</button><button class="btn primary" data-demo="Sent to the printer (demo)." data-close>Print</button></div>`, "wide");
}

// ---------------------------------------------------------------- CGNC statement templates
// A line: [code, label, accounts (prefixes, "-" before one to subtract), kind]. kind: "h" heading, "t" total (sums the lines
// since the previous total of the same level, or a formula). Amounts: assets and expenses debit-positive, the rest credit-positive.
const STATEMENTS = {
  actif: [
    ["A1", "Actif immobilisé", null, "h"],
    ["A11", "Immobilisations en non-valeurs", ["21"]],
    ["A12", "Immobilisations incorporelles", ["22"]],
    ["A13", "Immobilisations corporelles", ["23"], "", ["283"]],
    ["A14", "Immobilisations financières", ["24", "25"]],
    ["A15", "Écarts de conversion actif", ["27"]],
    ["AT1", "Total I", ["A11", "A12", "A13", "A14", "A15"], "t"],
    ["A2", "Actif circulant (hors trésorerie)", null, "h"],
    ["A21", "Stocks", ["31"], "", ["391"]],
    ["A22", "Fournisseurs débiteurs, avances et acomptes", ["3411"]],
    ["A23", "Clients et comptes rattachés", ["342"], "", ["394"]],
    ["A24", "Personnel", ["343"]],
    ["A25", "État", ["345"]],
    ["A26", "Autres débiteurs et comptes de régularisation", ["348", "349"]],
    ["A27", "Écarts de conversion actif (éléments circulants)", ["37"]],
    ["AT2", "Total II", ["A21", "A22", "A23", "A24", "A25", "A26", "A27"], "t"],
    ["A3", "Trésorerie", null, "h"],
    ["A31", "Banques, Trésorerie générale et chèques postaux", ["514"]],
    ["A32", "Caisses, régies d'avances et accréditifs", ["516"]],
    ["A33", "Chèques et valeurs à encaisser, virements de fonds", ["511"]],
    ["AT3", "Total III", ["A31", "A32", "A33"], "t"],
    ["AT", "Total général", ["AT1", "AT2", "AT3"], "T"],
  ],
  passif: [
    ["P1", "Financement permanent", null, "h"],
    ["P11", "Capital social", ["111"]],
    ["P12", "Réserve légale", ["114"]],
    ["P13", "Report à nouveau", ["116"]],
    ["P14", "Résultat net de l'exercice", ["RESULT"]],
    ["P15", "Capitaux propres assimilés", ["13"]],
    ["P16", "Dettes de financement", ["14"]],
    ["P17", "Provisions durables pour risques et charges", ["15"]],
    ["P18", "Écarts de conversion passif", ["17"]],
    ["PT1", "Total I", ["P11", "P12", "P13", "P14", "P15", "P16", "P17", "P18"], "t"],
    ["P2", "Passif circulant (hors trésorerie)", null, "h"],
    ["P21", "Fournisseurs et comptes rattachés", ["441"]],
    ["P22", "Clients créditeurs, avances et acomptes", ["442"]],
    ["P23", "Personnel", ["443"]],
    ["P24", "Organismes sociaux", ["444"]],
    ["P25", "État", ["445"]],
    ["P26", "Comptes d'associés", ["446"]],
    ["P27", "Autres créanciers", ["448"]],
    ["P28", "Autres provisions pour risques et charges", ["45"]],
    ["P29", "Écarts de conversion passif (éléments circulants)", ["47"]],
    ["PT2", "Total II", ["P21", "P22", "P23", "P24", "P25", "P26", "P27", "P28", "P29"], "t"],
    ["P3", "Trésorerie", null, "h"],
    ["P31", "Crédits d'escompte, de trésorerie, banques (soldes créditeurs)", ["55"]],
    ["PT3", "Total III", ["P31"], "t"],
    ["PT", "Total général", ["PT1", "PT2", "PT3"], "T"],
  ],
  cpc: [
    ["C1", "Produits d'exploitation", null, "h"],
    ["C11", "Ventes de marchandises (en l'état)", ["711"]],
    ["C12", "Ventes de biens et services produits", ["712"]],
    ["C13", "Variation de stocks de produits", ["713"]],
    ["C14", "Immobilisations produites par l'entreprise pour elle-même", ["714"]],
    ["C15", "Subventions d'exploitation", ["716"]],
    ["C16", "Autres produits d'exploitation", ["718"]],
    ["C17", "Reprises d'exploitation, transferts de charges", ["719"]],
    ["CT1", "Total I", ["C11", "C12", "C13", "C14", "C15", "C16", "C17"], "t"],
    ["C2", "Charges d'exploitation", null, "h"],
    ["C21", "Achats revendus de marchandises", ["611"]],
    ["C22", "Achats consommés de matières et fournitures", ["612"]],
    ["C23", "Autres charges externes", ["613", "614"]],
    ["C24", "Impôts et taxes", ["616"]],
    ["C25", "Charges de personnel", ["617"]],
    ["C26", "Autres charges d'exploitation", ["618"]],
    ["C27", "Dotations d'exploitation", ["619"]],
    ["CT2", "Total II", ["C21", "C22", "C23", "C24", "C25", "C26", "C27"], "t"],
    ["CR3", "III. Résultat d'exploitation (I − II)", ["CT1", "-CT2"], "T"],
    ["C4", "Produits financiers", ["73"]],
    ["C5", "Charges financières", ["63"]],
    ["CR6", "VI. Résultat financier (IV − V)", ["C4", "-C5"], "T"],
    ["CR7", "VII. Résultat courant (III + VI)", ["CR3", "CR6"], "T"],
    ["C8", "Produits non courants", ["75"]],
    ["C9", "Charges non courantes", ["65"]],
    ["CR10", "X. Résultat non courant (VIII − IX)", ["C8", "-C9"], "T"],
    ["CR11", "XI. Résultat avant impôts (VII + X)", ["CR7", "CR10"], "T"],
    ["C12b", "Impôts sur les résultats", ["670"]],
    ["CR13", "XIII. Résultat net (XI − XII)", ["CR11", "-C12b"], "T"],
  ],
  esg: [
    ["E1", "Ventes de marchandises (en l'état)", ["711"]],
    ["E2", "Achats revendus de marchandises", ["611"]],
    ["ER1", "I. Marge brute sur ventes en l'état", ["E1", "-E2"], "t"],
    ["E3", "Ventes de biens et services produits", ["712"]],
    ["E4", "Variation de stocks de produits", ["713"]],
    ["E5", "Immobilisations produites par l'entreprise pour elle-même", ["714"]],
    ["ER2", "II. Production de l'exercice", ["E3", "E4", "E5"], "t"],
    ["E6", "Achats consommés de matières et fournitures", ["612"]],
    ["E7", "Autres charges externes", ["613", "614"]],
    ["ER3", "III. Consommation de l'exercice", ["E6", "E7"], "t"],
    ["ER4", "IV. Valeur ajoutée (I + II − III)", ["ER1", "ER2", "-ER3"], "T"],
    ["E8", "Subventions d'exploitation", ["716"]],
    ["E9", "Impôts et taxes", ["616"]],
    ["E10", "Charges de personnel", ["617"]],
    ["ER5", "V. Excédent brut d'exploitation (EBE)", ["ER4", "E8", "-E9", "-E10"], "T"],
    ["E11", "Autres produits d'exploitation", ["718"]],
    ["E12", "Autres charges d'exploitation", ["618"]],
    ["E13", "Reprises d'exploitation, transferts de charges", ["719"]],
    ["E14", "Dotations d'exploitation", ["619"]],
    ["ER6", "VI. Résultat d'exploitation", ["ER5", "E11", "-E12", "E13", "-E14"], "T"],
    ["E15", "Résultat financier", ["73", "-63"]],
    ["ER7", "VIII. Résultat courant", ["ER6", "E15"], "T"],
    ["E16", "Résultat non courant", ["75", "-65"]],
    ["E17", "Impôts sur les résultats", ["670"]],
    ["ER8", "XI. Résultat net de l'exercice", ["ER7", "E16", "-E17"], "T"],
  ],
};

// Made-up 2025 income statement, by line code (the demo's ledger only holds 2026).
const CPC_2025 = { C12: 1688420, C17: 0, C22: 742180, C23: 236950, C24: 8400, C25: 214600, C27: 243650, C4: 0, C5: 27940, C9: 1200, C12b: 48500 };

/**
 * Amounts of a statement from balances by account ({ account: balance, debit-positive }).
 * Returns Map code → { gross, minus, net } (minus: depreciation shown beside the gross value).
 */
function computeStatement(lines, bal, { result = 0, n1 = null } = {}) {
  const sumPrefix = (p) => Object.entries(bal).filter(([a]) => a.startsWith(p)).reduce((t, [, v]) => t + v, 0);
  const sign = (code) => (/^(A|C2|C5|C9|C12b|E2|E6|E7|E9|E10|E12|E14|E17)/.test(code) ? 1 : -1);  // debit-positive lines
  const out = new Map();
  lines.forEach(([code, , refs, kind, minusRefs]) => {
    if (!refs) return out.set(code, null);
    if (n1 && !kind) return out.set(code, { net: n1[code] || 0, gross: n1[code] || 0, minus: 0 });
    let gross = 0, minus = 0;
    refs.forEach((r) => {
      const neg = r.startsWith("-"), k = neg ? r.slice(1) : r;
      // a result straight from accounts (income minus expenses): the credit-positive balances already net out
      if (/^\d/.test(k) && /^(E15|E16)$/.test(code)) { gross += -sumPrefix(k); return; }
      if (out.has(k)) {   // a total: add the gross values and the depreciation of its lines
        const o = out.get(k) || { gross: 0, minus: 0 };
        gross += neg ? -o.gross : o.gross; minus += neg ? -o.minus : o.minus; return;
      }
      const v = k === "RESULT" ? result : sign(code) * sumPrefix(k);
      gross += neg ? -v : v;
    });
    (minusRefs || []).forEach((r) => (minus += -sumPrefix(r)));               // depreciation is a credit balance
    out.set(code, { gross, minus, net: gross - minus });
  });
  return out;
}

/** Balances (debit-positive) at the end of a period, from the trial balance. */
function balancesTo(to = 12, { drafts = false } = {}) {
  return Object.fromEntries(LEDGER.trial({ from: 1, to, drafts }).map((r) => [r.account, r.balance]));
}
/** The 2025 balance sheet: the opening entry of 2026. */
function balances2025() {
  const b = {};
  LEDGER.lines().filter((l) => l.entry.journal === "ANV").forEach((l) => (b[l.account] = (b[l.account] || 0) + l.debit - l.credit));
  return b;
}
