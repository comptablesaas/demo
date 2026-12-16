// Sample data for the design demo. Every firm, person, company and number here is made up.
// Never put real client data (such as the Horus screenshots) in this repository.

const DEMO = (() => {
  const firm = { name: "Cabinet Exemple", city: "Casablanca" };

  // Firm users. The owner is the firm's first user: every permission, can't be deactivated.
  const users = [
    { id: 1, first: "Nadia", last: "Benali", email: "n.benali@cabinet-exemple.ma", phone: "+212 6 61 23 45 67", dept: "Direction", lang: "fr", role: "Administrator", owner: true, active: true, folders: 0, lastSeen: "Today 08:42" },
    { id: 2, first: "Karim", last: "Tazi", email: "k.tazi@cabinet-exemple.ma", phone: "+212 6 62 11 22 33", dept: "Accounting", lang: "fr", role: "Accountant", active: true, folders: 2, lastSeen: "Today 09:15" },
    { id: 3, first: "Hind", last: "Amrani", email: "h.amrani@cabinet-exemple.ma", phone: "+212 6 70 44 55 66", dept: "Accounting", lang: "fr", role: "Accountant", active: true, folders: 0, lastSeen: "Yesterday 17:58" },
    { id: 4, first: "Omar", last: "Chraibi", email: "o.chraibi@cabinet-exemple.ma", phone: "", dept: "Data entry", lang: "fr", role: "Assistant", active: true, locked: true, folders: 6, lastSeen: "12 Dec 2026" },
    { id: 5, first: "Sara", last: "Lahlou", email: "s.lahlou@cabinet-exemple.ma", phone: "+212 6 50 98 76 54", dept: "Data entry", lang: "en", role: "Assistant", active: true, folders: 4, lastSeen: "Today 10:03" },
    { id: 6, first: "Mehdi", last: "Ouazzani", email: "m.ouazzani@cabinet-exemple.ma", phone: "", dept: "Audit", lang: "fr", role: "Read only", active: true, folders: 0, lastSeen: "3 Dec 2026" },
    { id: 7, first: "Youssef", last: "Kettani", email: "y.kettani@cabinet-exemple.ma", phone: "", dept: "Accounting", lang: "fr", role: "Accountant", active: false, folders: 0, lastSeen: "30 Sep 2026" },
  ];
  users.forEach((u) => (u.initials = (u.first[0] + u.last[0]).toUpperCase()));

  // Permission codes. "built" ones exist on the server today; the others arrive with their features.
  const permissions = [
    { group: "Firm", level: "firm", items: [
      ["users.manage", "Manage users, roles and folder access", true],
      ["folders.create", "Create folders", true],
      ["audit.view", "View the audit log", true],
      ["clients.manage", "Create and revoke mobile app accesses", false],
    ] },
    { group: "Folder", level: "folder", items: [
      ["folder.view", "Open the folder and see its details", true],
      ["folder.edit", "Edit the folder's details and tax profile", true],
      ["thirdparties.view", "See third parties", true],
      ["thirdparties.edit", "Add and edit third parties", true],
    ] },
    { group: "Entries (coming with entry posting)", level: "folder", items: [
      ["entries.view", "See entries", false],
      ["entries.post", "Post entries", false],
      ["entries.reverse", "Reverse posted entries", false],
      ["documents.process", "Accept or reject client documents", false],
    ] },
    { group: "Periods and returns (coming with fiscal years and VAT)", level: "folder", items: [
      ["periods.close", "Close periods and fiscal years", false],
      ["vat.prepare", "Prepare VAT returns", false],
      ["vat.file", "Mark VAT returns as filed", false],
      ["settings.edit", "Edit chart of accounts, journals and automatic accounts", false],
    ] },
  ];

  const roles = [
    { id: "admin", name: "Administrator", system: true, users: 1, desc: "Everything, across the firm.",
      codes: ["users.manage", "folders.create", "audit.view", "clients.manage", "folder.view", "folder.edit", "thirdparties.view", "thirdparties.edit", "entries.view", "entries.post", "entries.reverse", "documents.process", "periods.close", "vat.prepare", "vat.file", "settings.edit"] },
    { id: "accountant", name: "Accountant", system: true, users: 3, desc: "Full accounting work in their folders.",
      codes: ["folders.create", "clients.manage", "folder.view", "folder.edit", "thirdparties.view", "thirdparties.edit", "entries.view", "entries.post", "entries.reverse", "documents.process", "periods.close", "vat.prepare", "vat.file", "settings.edit"] },
    { id: "assistant", name: "Assistant", system: true, users: 2, desc: "Data entry; no closing or filing.",
      codes: ["folder.view", "thirdparties.view", "thirdparties.edit", "entries.view", "entries.post", "documents.process"] },
    { id: "readonly", name: "Read only", system: true, users: 1, desc: "Sees, never changes.",
      codes: ["folder.view", "thirdparties.view", "entries.view"] },
    { id: "intern", name: "Intern (custom)", system: false, users: 0, desc: "Third parties and document sorting only.",
      codes: ["folder.view", "thirdparties.view", "thirdparties.edit", "documents.process"] },
  ];

  // Client folders. ICE: 15 digits; IF: up to 8 digits; RC with its court.
  const F = (code, name, type, form, city, mgr, tax, vat, opts = {}) => ({
    code, name, type, form, city, manager: mgr, tax, vat,
    ice: opts.ice || "00" + String(1000000 + code.length * 7919 + name.length * 104729).padStart(9, "0").slice(0, 9) + "0000".slice(0, 4),
    if: opts.if || String(10000000 + name.length * 523451).slice(0, 8),
    rc: opts.rc ?? (form === "Auto-entrepreneur" || form === "Liberal profession" ? "" : String(100000 + name.length * 3313).slice(0, 6)),
    court: opts.court ?? (form === "Auto-entrepreneur" || form === "Liberal profession" ? "" : city),
    tp: opts.tp ?? String(30000000 + name.length * 81343).slice(0, 8),
    cnss: opts.cnss ?? (opts.employees === 0 ? "" : String(7000000 + name.length * 9137).slice(0, 7)),
    vatBasis: opts.vatBasis || (vat === "Not subject" ? "" : "Receipts"),
    yearEnd: opts.yearEnd || "31/12/2026",
    contact: opts.contact || "", email: opts.email || `contact@${code.toLowerCase()}.ma`, phone: opts.phone || "+212 5 22 00 00 00",
    lang: opts.lang || "FR", mobile: opts.mobile ?? true, active: opts.active ?? true, private: !!opts.private,
    docs: opts.docs || 0, vatDue: !!opts.vatDue, fav: !!opts.fav, created: opts.created || "2024",
    chart: "CGNC", length: opts.length || 8, model: opts.model || "Normal", capital: opts.capital || "",
  });

  const folders = [
    F("ATLAS", "Atlas Menuiserie SARL", "Legal", "SARL", "Casablanca", "Karim Tazi", "IS", "Monthly", { docs: 3, vatDue: true, fav: true, contact: "Salma Idrissi", capital: "100 000", ice: "001524789000043" }),
    F("ZERKTOUNI", "Café Zerktouni SARL", "Legal", "SARL", "Casablanca", "Karim Tazi", "IS", "Quarterly", { docs: 2, fav: true, contact: "Salma Idrissi", capital: "50 000", ice: "002871340000028" }),
    F("NOVATEX", "Novatex Textile SA", "Legal", "SA", "Tanger", "Hind Amrani", "IS", "Monthly", { docs: 2, vatDue: true, fav: true, model: "Normal", capital: "3 000 000", ice: "001190235000071" }),
    F("BENS", "Bensouda Imprimerie SARL AU", "Legal", "SARL AU", "Fès", "Hind Amrani", "IS", "Quarterly", { capital: "10 000", ice: "003012457000019" }),
    F("ARGANE", "Coopérative Argane Souss", "Legal", "Cooperative", "Agadir", "Hind Amrani", "IS", "Not subject", { mobile: false, ice: "002456781000032" }),
    F("DRALAMI", "Dr Alami Samir — Cabinet dentaire", "Natural", "Liberal profession", "Rabat", "Karim Tazi", "IR · RNR", "Quarterly", { ice: "002998341000056", employees: 0, docs: 0 }),
    F("ELKHAYAT", "El Khayat Transport SARL", "Legal", "SARL", "Marrakech", "Karim Tazi", "IS", "Monthly", { vatDue: true, capital: "500 000", ice: "001876543000090" }),
    F("MAGHREB-AGRI", "Maghreb Agri Services SA", "Legal", "SA", "Meknès", "Nadia Benali", "IS", "Monthly", { yearEnd: "30/06/2027", vatDue: true, capital: "2 000 000", ice: "001345678000012", private: true }),
    F("RIADZITOUN", "Riad Zitoun Maison d'hôtes SARL", "Legal", "SARL", "Marrakech", "Hind Amrani", "IS", "Quarterly", { lang: "EN", docs: 0, capital: "100 000", ice: "002765432000087" }),
    F("TAZIBAT", "Tazi Bâtiment & Travaux SARL", "Legal", "SARL", "Kénitra", "Karim Tazi", "IS", "Monthly", { vatDue: true, capital: "1 000 000", ice: "001654987000034" }),
    F("BERRADA", "Berrada Youssef", "Natural", "Trader", "Oujda", "Hind Amrani", "IR · RNS", "Quarterly", { ice: "003210987000065", mobile: false }),
    F("SOUKDIGITAL", "Souk Digital SAS", "Legal", "SAS", "Casablanca", "Nadia Benali", "IS", "Monthly", { lang: "EN", vatDue: true, capital: "300 000", ice: "003456120000048" }),
    F("CHAOUI", "Chaoui Lina", "Natural", "Auto-entrepreneur", "Casablanca", "Karim Tazi", "Auto-entrepreneur", "Not subject", { employees: 0, ice: "003987650000021", tp: "" }),
    F("OCEANFISH", "Ocean Fish Export SARL", "Legal", "SARL", "Agadir", "Hind Amrani", "IS", "Monthly", { vatDue: true, capital: "800 000", ice: "001432198000076" }),
    F("PHARMANOUR", "Pharmacie Nour", "Natural", "Trader", "Salé", "Hind Amrani", "IR · RNR", "Quarterly", { ice: "002345987000043" }),
    F("IDRISSI-IMMO", "Idrissi Immobilier SCI", "Legal", "SCI", "Rabat", "Nadia Benali", "IS", "Not subject", { mobile: false, employees: 0, ice: "002134567000089" }),
    F("ATELIERMOD", "Atelier Mode Fassi SARL AU", "Legal", "SARL AU", "Fès", "Karim Tazi", "IS", "Quarterly", { docs: 0, capital: "20 000", ice: "003567891000012" }),
    F("ELECTROSUD", "Electro Sud Distribution SARL", "Legal", "SARL", "Laâyoune", "Hind Amrani", "IS", "Monthly", { vatDue: true, capital: "400 000", ice: "001987123000054" }),
    F("CAFETAFILALT", "Café Tafilalt", "Natural", "Trader", "Errachidia", "Karim Tazi", "IR · CPU", "Not subject", { mobile: false, ice: "003876512000037", employees: 0 }),
    F("GLOBALCONS", "Global Conseil SARL", "Legal", "SARL", "Casablanca", "Nadia Benali", "IS", "Quarterly", { capital: "100 000", ice: "002678543000061", active: false }),
    F("SAFIMETAL", "Safi Métal Industrie SA", "Legal", "SA", "Safi", "Nadia Benali", "IS", "Monthly", { vatDue: true, capital: "5 000 000", ice: "001276345000018" }),
    F("BOULANGERIE-AF", "Boulangerie Al Fajr SARL AU", "Legal", "SARL AU", "Tétouan", "Karim Tazi", "IS", "Quarterly", { capital: "10 000", ice: "003145678000095", active: false }),
    F("BRANCH-FR", "Lumière Conseil SAS — succursale Maroc", "Legal", "Branch", "Casablanca", "Nadia Benali", "IS", "Monthly", { lang: "EN", capital: "", ice: "002543219000083" }),
    F("ASSO-AMAL", "Association Amal Éducation", "Legal", "Association", "Marrakech", "Hind Amrani", "Not subject", "Not subject", { mobile: false, rc: "", court: "", tp: "", ice: "003654321000070" }),
  ];

  // "My list": the folders the signed-in user pinned with the star.
  ["ELKHAYAT", "TAZIBAT", "DRALAMI", "CHAOUI", "ATELIERMOD", "SOUKDIGITAL", "MAGHREB-AGRI"]
    .forEach((c) => (folders.find((f) => f.code === c).fav = true));

  // Mobile app accesses of the ATLAS folder (DOC-01).
  const clientAccesses = [
    { name: "Salma Idrissi", phone: "+212 6 61 00 11 22", code: "ATL-4821", status: "Active", last: "Today 08:10" },
    { name: "Rachid Idrissi", phone: "+212 6 62 33 44 55", code: "ATL-7093", status: "Password to change", last: "Never" },
  ];

  const audit = [
    { at: "15/12/2026 10:42", user: "Karim Tazi", folder: "ATLAS", action: "updated", entity: "Third party", id: "SCIERIE-NORD", changes: [["Payment term (days)", "60", "90"], ["RIB", "011780000012345678901234", "007780000098765432101278"]] },
    { at: "15/12/2026 10:15", user: "Sara Lahlou", folder: "NOVATEX", action: "created", entity: "Third party", id: "TEXIMPORT", changes: [["Name", "", "Tex Import SARL"], ["Supplier", "", "Yes"], ["ICE", "", "002345671000034"]] },
    { at: "15/12/2026 09:58", user: "Nadia Benali", folder: "", action: "updated", entity: "User", id: "Omar Chraibi", changes: [["Firm role", "Read only", "Assistant"]] },
    { at: "15/12/2026 09:12", user: "Omar Chraibi", folder: "", action: "login.locked", entity: "User", id: "o.chraibi@cabinet-exemple.ma", changes: [] },
    { at: "15/12/2026 09:11", user: "Omar Chraibi", folder: "", action: "login.failed", entity: "User", id: "o.chraibi@cabinet-exemple.ma", changes: [] },
    { at: "15/12/2026 08:42", user: "Nadia Benali", folder: "", action: "login.succeeded", entity: "User", id: "n.benali@cabinet-exemple.ma", changes: [] },
    { at: "14/12/2026 17:30", user: "Hind Amrani", folder: "MAGHREB-AGRI", action: "updated", entity: "Folder", id: "MAGHREB-AGRI", changes: [["Private", "No", "Yes"]] },
    { at: "14/12/2026 16:05", user: "Nadia Benali", folder: "SOUKDIGITAL", action: "created", entity: "Folder access", id: "Sara Lahlou", changes: [["Role", "", "Assistant"]] },
    { at: "14/12/2026 11:20", user: "Karim Tazi", folder: "ELKHAYAT", action: "updated", entity: "Folder", id: "ELKHAYAT", changes: [["VAT filing", "Quarterly", "Monthly"]] },
    { at: "13/12/2026 15:47", user: "Nadia Benali", folder: "", action: "created", entity: "Role", id: "Intern (custom)", changes: [["Permissions", "", "folder.view, thirdparties.view, thirdparties.edit, documents.process"]] },
    { at: "13/12/2026 10:02", user: "Nadia Benali", folder: "GLOBALCONS", action: "updated", entity: "Folder", id: "GLOBALCONS", changes: [["Active", "Yes", "No"]] },
  ];

  const me = users[0];
  return {
    firm, users, roles, permissions, folders, clientAccesses, audit,
    me: { ...me, role: "Owner · Administrator" },
    currentFolder: () => folders.find((f) => f.code === (new URLSearchParams(location.search).get("code") || sessionStorage.getItem("demo-folder") || "ATLAS")) || folders[0],
  };
})();
