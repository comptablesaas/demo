// Made-up data for the Management pages (document collection, client communication, treasury).
// Load after ledger-data.js: documents already posted point to the ATLAS entries of LEDGER.
//
//   GES.docs        incoming documents of the folder in use (ATLAS)
//   GES.collection  documents received per folder and month, for the whole firm
//   GES.mails       emails of the shared invoices mailbox
//   GES.library     documents the firm keeps for the client (library)
//   GES.reminders   payment reminders already sent for ATLAS
//   GES.batches     supplier payment batches of ATLAS
//   GES.questions   questions sent to the client about entry lines

const GES = (() => {
  const TP = Object.fromEntries(ACC.thirdParties.map((t) => [t.key, t]));
  const at = (m, d, h = 9, mi = 0) => new Date(2026, m, d, h, mi);
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
  const r2 = (n) => Math.round(n * 100) / 100;

  // ---------------------------------------------------------------- incoming documents (DOC-05)
  // status: todo (to process), posted (an entry was made from it), rejected (back to the client, kept in the bin)
  // flag: split (several invoices in one file), duplicate, folder (sent to the wrong company)
  const docs = [];
  const D = (o) => docs.push({ id: 1000 + docs.length + 1, pages: 1, unread: false, flag: "", note: "", vat: 0, ...o });
  const SENDERS = { app: "Salma Idrissi", upload: "Nadia Benali" };

  // documents already posted: one per purchase or sales invoice since 25 November
  const amounts = (e) => {
    const sale = e.journal === "VTE";
    const ttc = e.lines.find((l) => l.account === (sale ? "34210000" : "44110000"));
    const vat = e.lines.filter((l) => /^(4455|3455)/.test(l.account)).reduce((t, l) => t + l.debit + l.credit, 0);
    const total = ttc ? ttc.debit + ttc.credit : 0;
    return { ttc: r2(total), vat: r2(vat), ht: r2(total - vat) };
  };
  LEDGER.entries.filter((e) => /^(ACH|VTE)$/.test(e.journal) && e.date >= new Date(2026, 10, 25)).forEach((e, i) => {
    const sale = e.journal === "VTE";
    D({ file: `${e.ref}.pdf`, origin: sale ? "upload" : "app", by: sale ? SENDERS.upload : SENDERS.app, received: addDays(e.date, 1 + (i % 3)),
      type: sale ? "sale" : "purchase", tp: e.tp, ref: e.ref, date: e.date, ...amounts(e), status: "posted", entry: e });
  });
  const qui = docs.find((d) => d.entry?.ref === "QUI-2678");
  const bank = LEDGER.entries.find((e) => e.journal === "BQ1" && e.period === 12);
  D({ file: "Releve-BQ1-1-15-12-2026.pdf", origin: "upload", by: "Nadia Benali", received: at(11, 15, 16, 20), type: "bank", tp: "", ref: bank.ref, date: at(11, 15), ttc: 0, ht: 0, status: "posted", entry: bank, pages: 2, note: "Downloaded from the bank's website" });

  // documents still to process
  D({ file: "FAC-SDN-1187.pdf", origin: "app", by: SENDERS.app, received: at(11, 16, 10, 42), type: "purchase", tp: "SCIERIE-NORD", ref: "SDN-1187", date: at(10, 28), ht: 18400, vat: 3680, ttc: 22080, status: "todo", unread: true,
    note: "The Scierie du Nord one came late, sorry.", lines: [["Chêne massif, plateaux 54 mm", 11200], ["Hêtre étuvé", 7200]] });
  D({ file: "IMG_20261216_1015.jpg", origin: "app", by: SENDERS.app, received: at(11, 16, 10, 42), type: "purchase", tp: "QUINC-DERB", ref: qui ? qui.ref : "QUI-2678", date: qui ? qui.date : at(11, 5), ht: qui ? qui.ht : 2350, vat: qui ? qui.vat : 470, ttc: qui ? qui.ttc : 2820,
    status: "todo", unread: true, flag: "duplicate", dupOf: qui?.id, photo: true, lines: [["Quincaillerie", qui ? qui.ht : 2350]] });
  D({ file: "Ticket-carburant-28-11.jpg", origin: "app", by: SENDERS.app, received: at(11, 16, 10, 42), type: "receipt", tp: "", ref: "", date: at(10, 28), ht: 333.33, vat: 66.67, ttc: 400, status: "todo", unread: true, photo: true,
    note: "Paid in cash", lines: [["Gasoil, 32,5 L", 333.33]] });
  D({ file: "Scan-factures-novembre.pdf", origin: "app", by: SENDERS.app, received: at(11, 15, 18, 5), type: "purchase", tp: "", ref: "", date: null, ht: 0, ttc: 0, status: "todo", flag: "split", pages: 4,
    note: "Transport and phone invoices for November",
    parts: [
      { page: 1, tp: "TRANS-RAPIDE", ref: "TR-11-0482", what: "Invoice, page 1 of 2", ttc: 3990 },
      { page: 2, tp: "TRANS-RAPIDE", ref: "TR-11-0482", what: "Invoice, page 2 of 2", ttc: 0 },
      { page: 3, tp: "RESEAU-TEL", ref: "RT-2611-30517", what: "Invoice", ttc: 1428 },
      { page: 4, tp: "REGIE-EAU", ref: "RE-11-778412", what: "Invoice", ttc: 3762 },
    ] });
  D({ file: "Facture-machine-espresso.pdf", origin: "app", by: SENDERS.app, received: at(11, 14, 12, 31), type: "purchase", tp: "", tpName: "Équipements CHR Maroc SARL", ref: "ECM-5521", date: at(11, 12), ht: 24500, vat: 4900, ttc: 29400,
    status: "todo", flag: "folder", toName: "Café Zerktouni SARL", toIce: "002871340000028", suggest: "ZERKTOUNI", lines: [["Machine espresso 2 groupes", 22000], ["Installation et réglage", 2500]] });
  D({ file: "Attestation-CNSS-11-2026.pdf", origin: "upload", by: "Karim Tazi", received: at(11, 11, 15, 2), type: "other", tp: "", ref: "", date: at(11, 10), ttc: 0, ht: 0, status: "todo", note: "Certificate for the public tender file" });

  // rejected (kept in the recycle bin for the audit trail)
  D({ file: "IMG_20261208_1744.jpg", origin: "app", by: SENDERS.app, received: at(11, 8, 17, 44), type: "purchase", tp: "", ref: "", date: null, ttc: 0, ht: 0, status: "rejected", photo: true,
    reason: "Photo too dark: the amounts can't be read. Please take it again in daylight, or send the PDF.", rejectedBy: "Karim Tazi", rejectedOn: at(11, 9, 9, 5) });
  D({ file: "Devis-cuisine-Bennani.pdf", origin: "app", by: SENDERS.app, received: at(11, 3, 11, 10), type: "other", tp: "BENNANI-R", ref: "", date: at(11, 2), ttc: 0, ht: 0, status: "rejected",
    reason: "This is a quote, not an invoice: nothing to post. Send the invoice once the kitchen is delivered.", rejectedBy: "Karim Tazi", rejectedOn: at(11, 3, 14, 30) });

  // ---------------------------------------------------------------- documents received per folder and month (DOC-09)
  const MONTHS6 = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const collection = DEMO.folders.filter((f) => f.active).map((f) => {
    const base = f.vat === "Monthly" ? 14 : f.vat === "Quarterly" ? 7 : 3;
    const counts = MONTHS6.map((m, i) => (f.mobile ? Math.max(0, Math.round(base * (0.55 + rnd() * 0.9))) : 0));
    const uploads = MONTHS6.map(() => Math.round(rnd() * (f.mobile ? 2 : 6)));
    if (!f.mobile) counts[5] = 0;
    if (["RIADZITOUN", "ATELIERMOD", "BENS", "OCEANFISH"].includes(f.code)) counts[5] = uploads[5] = 0;     // nothing yet this month
    if (f.code === "OCEANFISH") counts[4] = uploads[4] = 0;                                                  // nothing for two months
    if (f.code === "ATLAS") { counts[5] = docs.filter((d) => d.origin === "app" && d.received.getMonth() === 11).length; uploads[5] = docs.filter((d) => d.origin === "upload" && d.received.getMonth() === 11).length; }
    const last = counts[5] ? at(11, 16 - Math.floor(rnd() * 12), 8 + Math.floor(rnd() * 10)) : counts[4] ? at(10, 28 - Math.floor(rnd() * 20)) : at(9, 20);
    return { f, counts, uploads, last: f.code === "ATLAS" ? at(11, 16, 10, 42) : last, pending: f.code === "ATLAS" ? docs.filter((d) => d.status === "todo").length : Math.round(rnd() * (counts[5] ? 6 : 0)) };
  });

  // ---------------------------------------------------------------- the shared invoices mailbox (DOC-12)
  const M = (from, addr, subject, when, body, atts, folder, o = {}) => ({ id: "", from, addr, subject, when, body, atts, folder, read: !!o.read, done: !!o.done });
  const mails = [];
  mails.push(
    M("Scierie du Nord SARL", "compta@scierie-nord.ma", "Facture SDN-1192 · Atlas Menuiserie", at(11, 16, 9, 12), "Bonjour,\n\nVeuillez trouver ci-joint notre facture SDN-1192 pour la livraison du 14/12.\n\nCordialement,\nService comptabilité", [["FAC-SDN-1192.pdf", "invoice", "212 kB"]], "ATLAS"),
    M("Réseau Télécom SA", "pro@reseau-telecom.example", "Votre facture de décembre est disponible", at(11, 16, 7, 40), "Votre facture du mois de décembre 2026 est disponible. Montant : 1 428,00 MAD TTC.\nPrélèvement le 05/01/2027.", [["RT-2612-30517.pdf", "invoice", "96 kB"]], "ATLAS"),
    M("Youssef Alaoui", "y.alaoui@novatex.example", "Factures fournisseurs décembre", at(11, 15, 18, 22), "Bonsoir,\nVoici les factures de fil et d'emballage. La facture transport suit demain.\nYoussef", [["Fact-Filature-8841.pdf", "invoice", "340 kB"], ["Fact-Emballages-1207.pdf", "invoice", "188 kB"], ["photo-bon-livraison.jpg", "other", "1.2 MB"]], "NOVATEX"),
    M("Hassan Tazi", "h.tazi@tazibat.example", "Situation de travaux n°4 + facture béton", at(11, 15, 11, 5), "Bonjour Karim,\nCi-joint la situation n°4 du chantier de Kénitra et la facture de béton.\nMerci", [["Situation-04-chantier-K.pdf", "invoice", "520 kB"], ["Facture-beton-BPE-3321.pdf", "invoice", "150 kB"]], "TAZIBAT", { read: true }),
    M("Newsletter Fiscalité", "news@fiscalite-info.example", "Loi de finances 2027 : ce qui change", at(11, 15, 8, 0), "Les principales mesures de la loi de finances 2027…", [], "", { read: true }),
    M("Leila Bennis", "leila@soukdigital.example", "Abonnements logiciels novembre", at(11, 14, 16, 48), "Hello, here are the software subscriptions for November (paid by card).\nLeila", [["Invoice-Cloud-Nov.pdf", "invoice", "64 kB"], ["Invoice-Design-Tool-Nov.pdf", "invoice", "58 kB"]], "SOUKDIGITAL", { read: true }),
    M("Transports Rapides SARL", "factures@trans-rapides.example", "Facture TR-12-0511", at(11, 12, 10, 30), "Madame, Monsieur,\nVeuillez trouver ci-joint la facture TR-12-0511.\nTransports Rapides", [["TR-12-0511.pdf", "invoice", "120 kB"]], "ATLAS", { read: true, done: true }),
    M("Inconnu", "billing@shop-online.example", "Your order receipt #48812", at(11, 11, 22, 3), "Thank you for your order. Receipt attached.", [["Receipt-48812.pdf", "invoice", "40 kB"]], "", { read: true }),
    M("Samir Alami", "dr.alami@cabinet-dentaire.example", "Facture matériel (sonde)", at(11, 10, 13, 15), "Bonjour, la facture de la sonde d'échographie.\nDr Alami", [["Facture-sonde.pdf", "invoice", "280 kB"]], "DRALAMI", { read: true, done: true }),
  );
  mails.forEach((m, i) => (m.id = "m" + (i + 1)));

  // ---------------------------------------------------------------- the library (COM-02)
  const L = (cat, title, date, o = {}) => ({ id: "L" + (library.length + 1), cat, title, date, comment: o.comment || "", tags: o.tags || [], visible: o.visible ?? true, by: o.by || "Karim Tazi", auto: !!o.auto, size: o.size || "120 kB", file: o.file || title.replace(/[^\w]+/g, "-") + ".pdf" });
  const library = [];
  const MONTH_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  for (let m = 0; m < 10; m++) {   // January to October: November's return is due by 20/12
    library.push(L("VAT", `Accusé de dépôt TVA · ${MONTH_FR[m]} 2026`, at(m + 1, 18 - (m % 3)), { comment: `Monthly VAT return for ${MONTH_FR[m]} 2026, filed on SIMPL-TVA`, tags: ["VAT", "SIMPL"], auto: true, by: "Fiducompta", size: "48 kB", visible: m !== 9 }));
  }
  library.push(
    L("Annual accounts", "Liasse fiscale 2024 · modèle normal", at(2, 28), { comment: "Tax return for 2024 with the financial statements (Bilan, CPC, ESG, TF, ETIC)", tags: ["Annual accounts", "IS"], size: "1.4 MB" }),
    L("Annual accounts", "Accusé de dépôt IS 2024", at(2, 31), { comment: "Filed on SIMPL-IS", tags: ["IS", "SIMPL"], size: "52 kB" }),
    L("Annual accounts", "Procès-verbal de l'AGO 2024", at(5, 26), { comment: "Approval of the 2024 accounts and allocation of the result", tags: ["Legal"], size: "310 kB" }),
    L("Certificates", "Attestation de régularité fiscale", at(1, 12), { comment: "Valid for 3 months · for the Résidence Anfa tender", tags: ["Tax", "Tender"], size: "88 kB" }),
    L("Certificates", "Attestation CNSS · novembre 2026", at(11, 10), { comment: "From the incoming documents", tags: ["CNSS"], size: "76 kB", by: "Karim Tazi" }),
    L("Company documents", "Statuts mis à jour", at(0, 15), { comment: "After the 2024 capital increase", tags: ["Legal"], size: "2.1 MB" }),
    L("Company documents", "Modèle J · extrait du registre de commerce", at(0, 20), { comment: "Less than 3 months old on that date", tags: ["RC"], size: "140 kB" }),
    L("Company documents", "Attestation ICE", at(0, 20), { tags: ["ICE"], size: "60 kB" }),
    L("Internal", "Notes de révision 2025", at(11, 2), { comment: "Points to settle before closing 2025", tags: ["Closing"], visible: false, by: "Nadia Benali" }),
  );

  // ---------------------------------------------------------------- payment reminders sent (TRE-04)
  const reminders = [
    { tp: "PROMO-BOUSK", level: 1, date: at(9, 15), channel: "Email", invoices: 2, amount: 49800, status: "Sent", by: "Karim Tazi" },
    { tp: "PROMO-BOUSK", level: 2, date: at(10, 14), channel: "Email", invoices: 3, amount: 82080, status: "Opened", by: "Karim Tazi" },
    { tp: "HOTEL-PALM", level: 1, date: at(10, 20), channel: "Email", invoices: 1, amount: 27360, status: "Paid since", by: "Karim Tazi" },
    { tp: "CAFE-ZERK", level: 1, date: at(10, 20), channel: "Printed", invoices: 1, amount: 18600, status: "Sent", by: "Karim Tazi" },
    { tp: "RES-ANFA", level: 1, date: at(8, 12), channel: "Email", invoices: 1, amount: 21480, status: "Paid since", by: "Omar Chraibi" },
  ];

  // ---------------------------------------------------------------- supplier payment batches (TRE-05), from the bank statements
  const batches = [];
  const pays = (ref) => LEDGER.entries.find((e) => e.ref === ref)?.lines.filter((l) => l.tp && l.account === "44110000" && TP[l.tp].rib) || [];
  const B = (id, created, exec, status, lines, o = {}) => batches.push({ id, created, exec, status, by: o.by || "Karim Tazi", file: `${id}.csv`, format: "Banque Exemple · virements de masse (CSV)",
    lines: lines.map((l, i) => ({ tp: l.tp, amount: l.debit || l.amount, rib: TP[l.tp].rib, ref: l.ref || `${id}-${String(i + 1).padStart(2, "0")}`, status: l.status || status, note: l.note || "" })) });
  B("VIR-2026-11-20", at(10, 19, 16, 2), at(10, 21), "Paid", pays("RL 11/2026").filter((l) => l.on >= at(10, 15)));
  B("VIR-2026-12-05", at(11, 4, 11, 30), at(11, 7), "Paid", pays("RL 12/2026").filter((l) => l.on <= at(11, 8)), { by: "Omar Chraibi" });
  B("VIR-2026-12-10", at(11, 9, 17, 45), at(11, 11), "Sent to the bank",
    [...pays("RL 12/2026").filter((l) => l.on > at(11, 8)), { tp: "SCIERIE-NORD", amount: 15840, status: "Refused", note: "The bank refused the line: RIB key does not match (check the supplier's RIB)" }]);

  // ---------------------------------------------------------------- questions to the client (COM-01)
  const questions = [
    { id: "Q-14", date: at(11, 2, 10, 5), type: "Unmatched payment", subject: "Bank transfer of 15 000,00 from Rachid Bennani on 20/11", lines: 1, status: "Answered", answer: "It's the deposit for his kitchen. The invoice will be issued at delivery in January.", by: "Karim Tazi" },
    { id: "Q-15", date: at(11, 9, 15, 40), type: "Missing invoice", subject: "Advance of 25 000,00 paid to Outils Pro Europe on 14/10", lines: 1, status: "Waiting", answer: "", by: "Karim Tazi" },
    { id: "Q-12", date: at(10, 18, 9, 20), type: "Old unpaid invoice", subject: "3 invoices of Promo Immo Bouskoura unpaid after 60 days", lines: 3, status: "Closed", answer: "Dispute on the finishing; they will pay once fixed. Keep the reminders going.", by: "Karim Tazi" },
  ];

  return { docs, collection, MONTHS6, mails, library, reminders, batches, questions };
})();
