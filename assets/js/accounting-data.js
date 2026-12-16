// Sample accounting data for the Accounting pages, for the folder in use (ATLAS, a joinery workshop).
// Every company, person, number and account here is made up. The same data is shown whatever folder is picked.

const ACC = (() => {
  // ---------------------------------------------------------------- third parties (FOL-03)
  // types: C customer, S supplier, B beneficiary. control: subsidiary of 3421 Clients / 4411 Fournisseurs.
  const T = (key, name, types, o = {}) => ({
    key, name, types, city: o.city || "Casablanca", address: o.address || "", country: o.country || "Morocco",
    ice: o.ice ?? "", if: o.if ?? "", rc: o.rc ?? "", taxIdForeign: o.taxIdForeign || "", vat: o.vat ?? true,
    contact: o.contact || "", phone: o.phone || "", email: o.email || "", invoiceEmail: o.invoiceEmail || "",
    rib: o.rib || "", bank: o.bank || "", iban: o.iban || "", term: o.term ?? 60,
    custAccount: types.includes("C") ? (o.custAccount || "34210000") : "", suppAccount: types.includes("S") ? (o.suppAccount || "44110000") : "",
    defAccount: o.defAccount || "", vatCode: o.vatCode || "", family: o.family || "", billingDiffers: !!o.billingDiffers,
    active: o.active ?? true, entries: o.entries ?? 0, balance: o.balance ?? 0, modified: o.modified || "02/12/2026",
  });
  const thirdParties = [
    T("SCIERIE-NORD", "Scierie du Nord SARL", "S", { city: "Tanger", ice: "001845273000062", if: "14857362", rc: "48213", contact: "Hamza Alaoui", phone: "+212 5 39 32 10 20", email: "compta@scierie-nord.ma", rib: "007780000098765432101278", bank: "Banque Exemple", term: 90, defAccount: "61210000", vatCode: "Purchases 20%", family: "Raw materials", entries: 46, balance: -84250.4, modified: "15/12/2026" }),
    T("BOIS-PANNEAUX", "Bois & Panneaux du Maroc SA", "S", { city: "Casablanca", ice: "002113649000081", if: "15229874", rc: "221034", contact: "Leila Fassi", phone: "+212 5 22 66 41 00", email: "factures@boispanneaux.ma", rib: "011780000012345678901234", bank: "Banque Exemple", defAccount: "61210000", vatCode: "Purchases 20%", family: "Raw materials", entries: 31, balance: -52800, modified: "28/11/2026" }),
    T("QUINC-DERB", "Quincaillerie Derb Omar", "S", { city: "Casablanca", ice: "000987654000017", if: "4521387", rc: "98451", contact: "Driss Bennani", phone: "+212 6 61 44 20 11", rib: "190780000045612378945612", bank: "Banque Exemple", term: 30, defAccount: "61250000", vatCode: "Purchases 20%", family: "Supplies", entries: 58, balance: -6140.75, billingDiffers: true }),
    T("TRANS-RAPIDE", "Transports Rapides SARL", "S", { city: "Mohammedia", ice: "002554781000039", if: "26541873", rc: "15478", contact: "Said Rami", phone: "+212 5 23 31 18 90", defAccount: "61420000", vatCode: "Purchases 14%", family: "Services", term: 30, entries: 12, balance: -3600 }),
    T("RESEAU-TEL", "Réseau Télécom SA", "S", { city: "Rabat", ice: "001002003000045", if: "1002003", rc: "48947", email: "pro@reseau-telecom.example", defAccount: "61450000", vatCode: "Purchases 20%", family: "Utilities", term: 30, entries: 12, balance: 0 }),
    T("REGIE-EAU", "Régie Eau et Électricité", "S", { city: "Casablanca", ice: "001478523000068", vat: true, defAccount: "61250000", vatCode: "Purchases 14%", family: "Utilities", term: 30, entries: 12, balance: -1840.2 }),
    T("OUTILS-EU", "Outils Pro Europe GmbH", "S", { city: "Stuttgart", country: "Germany", taxIdForeign: "DE298745613", iban: "DE89 3704 0044 0532 0130 00", vat: false, defAccount: "23320000", family: "Equipment", term: 30, entries: 3, balance: -12450 }),
    T("HOTEL-PALM", "Hôtel Les Palmiers SA", "C", { city: "Marrakech", ice: "001236547000058", if: "3654789", rc: "65412", contact: "Nawal Berrada", phone: "+212 5 24 43 22 10", email: "achats@hotel-palmiers.ma", invoiceEmail: "factures@hotel-palmiers.ma", defAccount: "71210000", vatCode: "Sales 20%", family: "Hotels", entries: 22, balance: 156400, billingDiffers: true }),
    T("RES-ANFA", "Résidence Anfa Garden SARL", "C", { city: "Casablanca", ice: "002365412000077", if: "25478963", rc: "335874", contact: "Omar Tahiri", phone: "+212 6 62 78 45 12", email: "syndic@anfagarden.ma", defAccount: "71210000", vatCode: "Sales 20%", family: "Real estate", entries: 15, balance: 48900 }),
    T("PROMO-BOUSK", "Promo Immo Bouskoura SARL", "CS", { city: "Bouskoura", ice: "002987412000026", if: "36521478", rc: "412587", contact: "Kenza Idrissi", phone: "+212 5 22 59 30 30", defAccount: "71210000", vatCode: "Sales 20%", family: "Real estate", entries: 9, balance: 212000, modified: "10/12/2026" }),
    T("ECOLE-ORANG", "École Les Orangers", "C", { city: "Rabat", ice: "001963258000041", if: "6985214", rc: "", contact: "Mme Chafik", phone: "+212 5 37 70 12 12", defAccount: "71240000", vatCode: "Sales 20%", family: "Schools", entries: 6, balance: 0, term: 30 }),
    T("CAFE-ZERK", "Café Zerktouni SARL", "C", { city: "Casablanca", ice: "002871340000028", if: "40125874", rc: "125874", defAccount: "71210000", vatCode: "Sales 20%", family: "Cafés & restaurants", entries: 4, balance: 18600 }),
    T("BENNANI-R", "Rachid Bennani (private customer)", "C", { city: "Casablanca", vat: false, phone: "+212 6 70 11 22 33", defAccount: "71210000", vatCode: "Sales 20%", family: "Private customers", entries: 2, balance: 0, term: 0 }),
    T("MENUIS-OLD", "Menuiserie Al Amal (closed)", "S", { city: "Salé", ice: "001112223000015", active: false, entries: 8, balance: 0, modified: "15/03/2025", family: "Raw materials" }),
  ];

  // ---------------------------------------------------------------- fiscal years and periods (FOL-04)
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const periods = (year, openFrom, vatTo, closing) => MONTHS.map((m, i) => ({
    n: i + 1, label: `${m} ${year}`, status: openFrom === null || i + 1 < openFrom ? "closed" : "open", vatClosed: i + 1 <= vatTo,
    entries: 160 + ((i * 37 + year) % 90),
  })).concat([{ n: 13, label: `Closing ${year}`, status: closing, vatClosed: true, entries: closing === "closed" ? 24 : closing === "open" ? 11 : 0 }]);
  const years = [
    { label: "2026", start: "01/01/2026", end: "31/12/2026", months: 12, status: "open", entries: 2214, periods: periods(2026, 11, 10, "not-open") },
    { label: "2025", start: "01/01/2025", end: "31/12/2025", months: 12, status: "closing", entries: 2468, periods: periods(2025, null, 12, "open") },
    { label: "2024", start: "01/01/2024", end: "31/12/2024", months: 12, status: "closed", entries: 2301, periods: periods(2024, null, 12, "closed") },
    { label: "2023", start: "01/03/2023", end: "31/12/2023", months: 10, status: "closed", entries: 1486, periods: periods(2023, null, 12, "closed").slice(2), firstYear: true },
  ];

  // ---------------------------------------------------------------- journals (FOL-06)
  const J = (code, name, type, o = {}) => ({ code, name, type, account: o.account || "", rib: o.rib || "", currency: o.currency || "MAD",
    format: o.format || "YYMMnnn", docs: o.docs ?? 0, last: o.last || "", dormant: !!o.dormant, balanceCheck: o.balanceCheck ?? (type === "Bank" || type === "Cash") });
  const journals = [
    J("ACH", "Purchases", "Purchases", { docs: 612, last: "12/12/2026" }),
    J("VTE", "Sales", "Sales", { docs: 248, last: "14/12/2026" }),
    J("BQ1", "Bank · main account", "Bank", { account: "51410001", rib: "011780000012345678901234", docs: 365, last: "15/12/2026" }),
    J("BQ2", "Bank · euro account", "Bank", { account: "51410002", rib: "011780000012345678904455", currency: "EUR", docs: 18, last: "30/11/2026" }),
    J("CAI", "Cash", "Cash", { account: "51610000", docs: 142, last: "13/12/2026" }),
    J("OD", "Miscellaneous", "Miscellaneous", { docs: 64, last: "30/11/2026" }),
    J("SAL", "Payroll", "Miscellaneous", { docs: 11, last: "30/11/2026" }),
    J("AMO", "Depreciation", "Miscellaneous", { format: "YYnnn", docs: 1, last: "31/12/2025" }),
    J("TVA", "VAT settlement", "Miscellaneous", { docs: 10, last: "20/11/2026" }),
    J("ANV", "Opening entries (à-nouveaux)", "Opening", { format: "YYnnn", docs: 1, last: "01/01/2026" }),
    J("CLO", "Closing entries", "Closing", { format: "YYnnn", docs: 1, last: "31/12/2025" }),
    J("BQ3", "Bank · old account", "Bank", { account: "51410003", rib: "190780000011122233344455", docs: 96, last: "31/05/2024", dormant: true }),
  ];
  const journalTypes = ["Purchases", "Sales", "Bank", "Cash", "Miscellaneous", "Opening", "Closing"];

  // ---------------------------------------------------------------- chart of accounts (FOL-07)
  // [number, label, statement line, flags]. 1 digit: class, 2: heading, 4: account (title), 8: postable sub-account.
  const chartRows = [
    ["1", "Comptes de financement permanent", "Balance sheet · Liabilities"],
    ["11", "Capitaux propres", "Liabilities · Equity"],
    ["1111", "Capital social"], ["11110000", "Capital social", "", { used: true }],
    ["1140", "Réserve légale"], ["11400000", "Réserve légale", "", { used: true }],
    ["1161", "Report à nouveau (solde créditeur)"], ["11610000", "Report à nouveau (solde créditeur)", "", { used: true }],
    ["1191", "Résultat net de l'exercice (bénéficiaire)"], ["11910000", "Résultat net de l'exercice (bénéficiaire)", "", {}],
    ["14", "Dettes de financement", "Liabilities · Long-term debt"],
    ["1481", "Emprunts auprès des établissements de crédit"], ["14810000", "Emprunts auprès des établissements de crédit", "", { used: true }],
    ["2", "Comptes d'actif immobilisé", "Balance sheet · Assets"],
    ["23", "Immobilisations corporelles", "Assets · Fixed assets"],
    ["2332", "Matériel et outillage"], ["23320000", "Matériel et outillage", "", { used: true }], ["23320100", "Machines CNC", "", { used: true, custom: true }],
    ["2340", "Matériel de transport"], ["23400000", "Matériel de transport", "", { used: true }],
    ["2351", "Mobilier de bureau"], ["23510000", "Mobilier de bureau", "", {}],
    ["2355", "Matériel informatique"], ["23550000", "Matériel informatique", "", { used: true }],
    ["28", "Amortissements des immobilisations", "Assets · Fixed assets (contra)"],
    ["2833", "Amortissements du matériel et outillage"], ["28330000", "Amortissements du matériel et outillage", "", { used: true }],
    ["2834", "Amortissements du matériel de transport"], ["28340000", "Amortissements du matériel de transport", "", { used: true }],
    ["2835", "Amortissements du mobilier, matériel de bureau et aménagements divers"], ["28350000", "Amortissements du mobilier et matériel de bureau", "", { used: true }],
    ["3", "Comptes d'actif circulant (hors trésorerie)", "Balance sheet · Assets"],
    ["31", "Stocks", "Assets · Current assets"],
    ["3121", "Matières premières"], ["31210000", "Matières premières (bois, panneaux)", "", { used: true }],
    ["34", "Créances de l'actif circulant", "Assets · Current assets"],
    ["3411", "Fournisseurs débiteurs, avances et acomptes"], ["34110000", "Fournisseurs débiteurs, avances et acomptes", "", { tp: true, reconcile: true }],
    ["3421", "Clients"], ["34210000", "Clients", "", { used: true, control: true, tp: true, reconcile: true }],
    ["3424", "Clients douteux ou litigieux"], ["34240000", "Clients douteux ou litigieux", "", { tp: true }],
    ["3455", "État, TVA récupérable"], ["34551000", "État, TVA récupérable sur immobilisations", "", { used: true }], ["34552000", "État, TVA récupérable sur charges", "", { used: true }],
    ["3491", "Charges constatées d'avance"], ["34910000", "Charges constatées d'avance", "", {}],
    ["4", "Comptes de passif circulant (hors trésorerie)", "Balance sheet · Liabilities"],
    ["44", "Dettes du passif circulant", "Liabilities · Current liabilities"],
    ["4411", "Fournisseurs"], ["44110000", "Fournisseurs", "", { used: true, control: true, tp: true, reconcile: true }],
    ["4421", "Clients créditeurs, avances et acomptes"], ["44210000", "Clients créditeurs, avances et acomptes", "", { tp: true }],
    ["4432", "Rémunérations dues au personnel"], ["44320000", "Rémunérations dues au personnel", "", { used: true }],
    ["4441", "Caisse nationale de sécurité sociale"], ["44410000", "CNSS", "", { used: true }],
    ["4452", "État, impôts, taxes et assimilés"], ["44525000", "État, IR retenu à la source", "", { used: true }],
    ["4455", "État, TVA facturée"], ["44550000", "État, TVA facturée", "", { used: true }],
    ["4456", "État, TVA due"], ["44560000", "État, TVA due", "", { used: true }],
    ["4463", "Comptes courants des associés"], ["44630000", "Comptes courants des associés", "", { used: true, tp: true }],
    ["5", "Comptes de trésorerie", "Balance sheet · Cash"],
    ["51", "Trésorerie-actif", "Assets · Cash"],
    ["5115", "Virements de fonds"], ["51150000", "Virements de fonds", "", { used: true }],
    ["5141", "Banques"], ["51410001", "Banque · compte principal", "", { used: true, reconcile: true, custom: true }], ["51410002", "Banque · compte en euros", "", { used: true, reconcile: true, custom: true }], ["51410003", "Banque · ancien compte", "", { inactive: true, custom: true }],
    ["5161", "Caisses"], ["51610000", "Caisse", "", { used: true }],
    ["6", "Comptes de charges", "Income statement · Expenses"],
    ["61", "Charges d'exploitation", "Expenses · Operating"],
    ["6121", "Achats de matières premières"], ["61210000", "Achats de matières premières", "", { used: true }],
    ["6125", "Achats non stockés de matières et fournitures"], ["61250000", "Achats non stockés de matières et fournitures", "", { used: true }],
    ["6132", "Redevances de crédit-bail"], ["61320000", "Redevances de crédit-bail", "", { used: true }],
    ["6142", "Transports"], ["61420000", "Transports", "", { used: true }],
    ["6145", "Frais postaux et frais de télécommunications"], ["61450000", "Frais de télécommunications", "", { used: true }],
    ["6147", "Services bancaires"], ["61470000", "Services bancaires", "", { used: true }],
    ["6171", "Rémunérations du personnel"], ["61710000", "Rémunérations du personnel", "", { used: true }],
    ["6174", "Charges sociales"], ["61740000", "Charges sociales (CNSS employeur)", "", { used: true }],
    ["6193", "Dotations d'exploitation aux amortissements des immobilisations corporelles"], ["61930000", "DEA des immobilisations corporelles", "", { used: true }],
    ["63", "Charges financières", "Expenses · Financial"],
    ["6311", "Intérêts des emprunts et dettes"], ["63110000", "Intérêts des emprunts et dettes", "", { used: true }],
    ["7", "Comptes de produits", "Income statement · Income"],
    ["71", "Produits d'exploitation", "Income · Operating"],
    ["7121", "Ventes de biens produits"], ["71210000", "Ventes de biens produits (menuiserie)", "", { used: true }],
    ["7124", "Ventes de services produits"], ["71240000", "Ventes de services (pose et entretien)", "", { used: true }],
    ["73", "Produits financiers", "Income · Financial"],
    ["7331", "Gains de change"], ["73310000", "Gains de change", "", {}],
  ];
  const chart = chartRows.map(([number, label, line, f = {}]) => ({
    number, label, level: number.length === 1 ? 1 : number.length === 2 ? 2 : number.length === 4 ? 3 : 4,
    kind: number.length === 1 ? "Class" : number.length === 2 ? "Heading" : number.length === 4 ? "Account" : "Sub-account",
    line: line || "", used: !!f.used, control: !!f.control, tp: !!f.tp, reconcile: !!f.reconcile, active: !f.inactive, custom: !!f.custom,
  }));
  // each postable account inherits its statement line from the nearest heading
  chart.forEach((a, i) => { if (!a.line) a.line = [...chart.slice(0, i)].reverse().find((p) => p.level === 2 && a.number.startsWith(p.number))?.line || ""; });
  const accountLabel = (n) => chart.find((a) => a.number === n)?.label || "";

  // ---------------------------------------------------------------- automatic accounts (FOL-05)
  // [role, description, accounts (several allowed when an array has more than one), note]
  const autoAccounts = [
    { id: "tp", label: "Third parties", roles: [
      ["Customer control accounts", "Where customer invoices and receipts are posted.", ["34210000"], true],
      ["Supplier control accounts", "Where supplier invoices and payments are posted.", ["44110000"], true],
      ["Doubtful customers", "Customers moved out of 3421 when payment is in doubt.", ["34240000"]],
      ["Supplier advances", "Advances and deposits paid to suppliers.", ["34110000"]],
      ["Customer advances", "Advances received from customers.", [""]],
      ["Invoices to receive", "Charges of the year whose invoice has not arrived.", ["44170000"]],
      ["Invoices to issue", "Sales of the year not invoiced yet.", ["34270000"]],
    ] },
    { id: "vat", label: "VAT", roles: [
      ["VAT recoverable on charges", "Deductible VAT on purchases of goods and services.", ["34552000"]],
      ["VAT recoverable on fixed assets", "Deductible VAT on investments.", ["34551000"]],
      ["VAT invoiced", "VAT on sales, until the return is filed.", ["44550000"]],
      ["VAT due", "Balance owed to the tax office after the return.", ["44560000"]],
      ["VAT credit", "Credit carried forward to the next return.", ["34560000"]],
      ["Withholding VAT", "Only if the folder has VAT withheld at source. To confirm with an accountant.", [""]],
    ] },
    { id: "fin", label: "Financial", roles: [
      ["Bank accounts counted as cash", "Accounts shown as available cash.", ["51410001", "51410002"], true],
      ["Cash", "Cash in hand.", ["51610000"]],
      ["Internal transfers", "Money moving between the folder's own accounts.", ["51150000"]],
      ["Bank charges", "Fees taken by the bank.", ["61470000"]],
      ["Exchange losses", "Realised losses on foreign-currency payments.", ["63310000"]],
      ["Exchange gains", "Realised gains on foreign-currency payments.", ["73310000"]],
      ["Payment differences", "Small differences written off when matching.", ["61880000"]],
    ] },
    { id: "def", label: "Defaults", roles: [
      ["Default purchase account", "Used when a supplier has no default account.", ["61250000"]],
      ["Default sales account", "Used when a customer has no default account.", ["71210000"]],
      ["Suspense account", "Bank lines not identified yet.", ["47100000"]],
      ["Partners' current accounts", "Money lent or withdrawn by partners.", ["44630000"]],
      ["Unknown customer", "Documents posted before the customer is identified.", ["34210099"]],
      ["Unknown supplier", "Documents posted before the supplier is identified.", ["44110099"]],
    ] },
    { id: "pay", label: "Payroll", roles: [
      ["Wages payable", "Net pay owed to employees.", ["44320000"]],
      ["CNSS", "Social security contributions.", ["44410000"]],
      ["Retirement funds (CIMR)", "Only for folders with a complementary pension plan.", ["44430000"]],
      ["Health insurance (AMO, mutuals)", "Employee and employer shares.", ["44450000"]],
      ["IR withheld", "Income tax withheld on salaries.", ["44525000"]],
      ["Salaries (expense)", "Gross salaries.", ["61710000"]],
    ] },
    { id: "res", label: "Result", roles: [
      ["Retained earnings (credit)", "Profits carried forward.", ["11610000"]],
      ["Retained earnings (debit)", "Losses carried forward.", ["11690000"]],
      ["Legal reserve", "", ["11400000"]],
      ["Net profit", "", ["11910000"]],
      ["Net loss", "", ["11990000"]],
      ["Dividends payable", "", ["44650000"]],
    ] },
    { id: "dep", label: "Depreciation", roles: [
      ["Depreciation of tangible assets", "Contra accounts, by asset family (28xx).", ["28330000", "28340000"], true],
      ["Depreciation expense", "Allowances for the year.", ["61930000"]],
      ["Net book value of assets sold", "", ["65130000"]],
      ["Proceeds of assets sold", "", ["75130000"]],
    ] },
    { id: "def2", label: "Deferrals", roles: [
      ["Prepaid charges", "Charges paid for a later period.", ["34910000"]],
      ["Deferred income", "Income received for a later period.", ["44910000"]],
    ] },
  ];

  // ---------------------------------------------------------------- beneficiaries and employees (FOL-11)
  const beneficiaries = [
    { key: "EMP-001", last: "El Idrissi", first: "Youssef", type: "Employee", cin: "BE512347", cnss: "112547896", email: "y.elidrissi@atlas-menuiserie.example", phone: "+212 6 61 20 30 40", account: "44320000", amount: 6800, rib: "011780000065432178945612", city: "Casablanca" },
    { key: "EMP-002", last: "Ait Ali", first: "Fatima", type: "Employee", cin: "BK784512", cnss: "112547901", email: "", phone: "+212 6 62 50 60 70", account: "44320000", amount: 5400, rib: "011780000065432178941122", city: "Casablanca" },
    { key: "EMP-003", last: "Ouahbi", first: "Mustapha", type: "Employee", cin: "BH302145", cnss: "112547915", email: "", phone: "", account: "44320000", amount: 4900, rib: "", city: "Mohammedia" },
    { key: "DIR-001", last: "Tazi", first: "Ahmed", type: "Director", cin: "B456789", cnss: "", email: "a.tazi@atlas-menuiserie.example", phone: "+212 6 61 00 00 01", account: "44630000", amount: 15000, rib: "011780000065432178940001", city: "Casablanca" },
    { key: "IND-001", last: "Benjelloun", first: "Samir", type: "Self-employed", cin: "", ice: "002547896000013", email: "s.benjelloun@archi.example", phone: "+212 6 70 80 90 00", account: "44110000", amount: 0, rib: "", city: "Rabat", note: "Architect · fees" },
    { key: "DIV-001", last: "Cabinet Juridique Alami", first: "", type: "Other", cin: "", ice: "001478965000052", email: "", phone: "+212 5 22 22 33 44", account: "44110000", amount: 0, rib: "", city: "Casablanca", note: "Legal fees" },
  ];

  // ---------------------------------------------------------------- vehicles (FOL-12)
  const vehicles = [
    { reg: "12345-A-6", label: "Delivery van", kind: "Utility", fuel: "Diesel", acquired: "15/04/2024", priceTtc: 268000, asset: "IMM-0007", driver: "Youssef El Idrissi", active: true },
    { reg: "54321-B-1", label: "Manager's car", kind: "Passenger", fuel: "Petrol", acquired: "02/09/2025", priceTtc: 420000, asset: "IMM-0011", driver: "Ahmed Tazi", active: true },
    { reg: "98765-D-6", label: "Workshop pick-up", kind: "Utility", fuel: "Diesel", acquired: "10/01/2020", priceTtc: 185000, asset: "IMM-0003", driver: "", active: false },
  ];
  const carRules = { ceilingTtc: 300000, rate: 0.2, year: 2026 };

  // ---------------------------------------------------------------- fixed assets (ENT-02)
  // Straight line, prorata in months from the month of acquisition. Depreciation accounts: 2833 equipment, 2834 vehicles, 2835 furniture and IT.
  const fixedAssets = [
    { key: "IMM-0001", label: "Scie à format", account: "23320000", dep: "28330000", acquired: "2019-03-01", cost: 180000, rate: 10, supplier: "Outils Pro Europe GmbH" },
    { key: "IMM-0002", label: "Plaqueuse de chants", account: "23320000", dep: "28330000", acquired: "2021-06-15", cost: 170000, rate: 10, supplier: "Outils Pro Europe GmbH" },
    { key: "IMM-0003", label: "Pick-up atelier 98765-D-6", account: "23400000", dep: "28340000", acquired: "2020-01-10", cost: 185000, rate: 20, disposed: "2025-04-30", price: 42000, vehicle: "98765-D-6" },
    { key: "IMM-0004", label: "Mobilier du showroom", account: "23510000", dep: "28350000", acquired: "2020-09-01", cost: 64000, rate: 10 },
    { key: "IMM-0005", label: "Centre d'usinage CNC", account: "23320100", dep: "28330000", acquired: "2024-03-05", cost: 600000, rate: 10, supplier: "Outils Pro Europe GmbH", loan: "EMP-2024-01" },
    { key: "IMM-0006", label: "Postes de conception (CAO)", account: "23550000", dep: "28350000", acquired: "2023-02-01", cost: 45000, rate: 20 },
    { key: "IMM-0007", label: "Fourgon de livraison 12345-A-6", account: "23400000", dep: "28340000", acquired: "2024-04-15", cost: 268000, rate: 20, vehicle: "12345-A-6" },
    { key: "IMM-0009", label: "Serveur et réseau", account: "23550000", dep: "28350000", acquired: "2024-10-01", cost: 40000, rate: 20 },
    { key: "IMM-0011", label: "Voiture de direction 54321-B-1", account: "23400000", dep: "28340000", acquired: "2025-09-02", cost: 420000, rate: 20, vehicle: "54321-B-1" },
  ];
  // purchases posted on a class 2 account that aren't in the register yet
  const pendingAssets = [
    { ref: "INF-2612", date: "09/12/2026", supplier: "Réseau Télécom SA", label: "Ordinateurs portables (3)", account: "23550000", amount: 27600 },
    { ref: "OUT-2611", date: "24/11/2026", supplier: "Outils Pro Europe GmbH", label: "Aspiration centralisée", account: "23320000", amount: 96500 },
  ];
  /** Depreciation plan: [{ year, open, dep, close, nbv }] from the year of acquisition to the end (or the disposal). */
  function depPlan(a) {
    const [y, m] = a.acquired.split("-").map(Number), yearly = a.cost * a.rate / 100, out = [];
    const endY = a.disposed ? +a.disposed.slice(0, 4) : 9999;
    let acc = 0;
    for (let yr = y; acc < a.cost - 0.005 && yr <= endY; yr++) {
      const months = yr === y ? 13 - m : yr === endY ? +a.disposed.slice(5, 7) : 12;
      const dep = Math.round(Math.min(yearly * months / 12, a.cost - acc) * 100) / 100;
      out.push({ year: yr, open: acc, dep, close: acc + dep, nbv: a.cost - acc - dep });
      acc += dep;
    }
    return out;
  }

  // ---------------------------------------------------------------- loans and credits (FOL-13)
  const loans = [
    { key: "EMP-2024-01", type: "Loan", label: "CNC machine loan", lender: "Banque Exemple", start: "2024-03-05", amount: 600000, rate: 5.5, months: 60, freq: "Monthly", method: "Constant instalment",
      accounts: { long: "14810000", short: "14810000", interest: "63110000", bank: "BQ1" }, attachment: "contract-loan-2024.pdf" },
    { key: "EMP-2026-02", type: "Loan", label: "Workshop extension loan", lender: "Banque Exemple", start: "2026-07-01", amount: 350000, rate: 6.0, months: 84, freq: "Quarterly", method: "Constant capital",
      accounts: { long: "14810000", short: "14810000", interest: "63110000", bank: "BQ1" }, attachment: "" },
    { key: "CB-2025-01", type: "Leasing", label: "Edge-banding machine (crédit-bail)", lender: "Leasing Exemple SA", start: "2025-02-01", amount: 410000, rate: 7.2, months: 48, freq: "Monthly", method: "Constant instalment",
      accounts: { long: "", short: "", interest: "61320000", bank: "BQ1" }, attachment: "leasing-contract.pdf" },
    { key: "EMP-2019-01", type: "Loan", label: "First van loan", lender: "Banque Exemple", start: "2019-06-01", amount: 120000, rate: 6.5, months: 48, freq: "Monthly", method: "Constant instalment",
      accounts: { long: "14810000", short: "14810000", interest: "63110000", bank: "BQ1" }, attachment: "" },
  ];

  /** Repayment schedule: [{ n, date, capital, interest, payment, remaining }] (in MAD, rounded to centimes). */
  function schedule(l) {
    const per = l.freq === "Quarterly" ? 3 : 1, n = l.months / per, r = l.rate / 100 / (12 / per);
    const rows = []; let rem = l.amount; const [y, m, d] = l.start.split("-").map(Number);
    const pay = l.method === "Constant instalment" ? (l.amount * r) / (1 - Math.pow(1 + r, -n)) : 0;
    for (let i = 1; i <= n; i++) {
      const interest = Math.round(rem * r * 100) / 100;
      let capital = l.method === "Constant instalment" ? Math.round((pay - interest) * 100) / 100 : Math.round((l.amount / n) * 100) / 100;
      if (i === n) capital = Math.round(rem * 100) / 100;
      rem = Math.round((rem - capital) * 100) / 100;
      const dt = new Date(y, m - 1 + i * per, d);
      rows.push({ n: i, date: dt, capital, interest, payment: Math.round((capital + interest) * 100) / 100, remaining: Math.max(rem, 0) });
    }
    return rows;
  }
  /** Position at a date: remaining capital, due within a year, due after a year. */
  function loanPosition(l, at = new Date(2026, 11, 31)) {
    const s = schedule(l), next = new Date(at); next.setFullYear(at.getFullYear() + 1);
    const remaining = s.filter((r) => r.date > at).reduce((t, r) => t + r.capital, 0);
    const within = s.filter((r) => r.date > at && r.date <= next).reduce((t, r) => t + r.capital, 0);
    const started = new Date(l.start) <= at;
    return { remaining: started ? remaining : l.amount, within: started ? within : s.filter((r) => r.date <= next).reduce((t, r) => t + r.capital, 0),
      after: (started ? remaining : l.amount) - (started ? within : s.filter((r) => r.date <= next).reduce((t, r) => t + r.capital, 0)),
      repaid: started && remaining < 0.005, end: s[s.length - 1].date, payment: s[0].payment, count: s.length };
  }

  return { thirdParties, years, journals, journalTypes, chart, accountLabel, autoAccounts, beneficiaries, vehicles, carRules, loans, schedule, loanPosition, fixedAssets, pendingAssets, depPlan };
})();

// ---------------------------------------------------------------- formatting helpers for amounts and dates

/** 1234.5 → "1 234,50" (Moroccan style, no currency). Negative amounts keep their minus sign. */
function mad(n, { dec = 2, blankZero = false } = {}) {
  if (blankZero && Math.abs(n) < 0.005) return "";
  return Number(n).toLocaleString("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec }).replace(/ | /g, " ");
}
/** Date → "05/03/2024". */
function dmy(d) { return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`; }
/** "011780000012345678901234" → "011 780 0000123456789012 34" (bank, town, account, key). */
function ribFmt(r) { return r ? `${r.slice(0, 3)} ${r.slice(3, 6)} ${r.slice(6, 22)} ${r.slice(22)}` : ""; }
