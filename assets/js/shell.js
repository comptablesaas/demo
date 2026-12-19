// The desktop app's frame, shared by every page: sidebar (areas that open a full menu, and at the bottom the messages, notifications, language and theme buttons above the
// user's profile), the "island" centred at the top of the page with the folder and fiscal-year
// pickers, this page's filters and search, the filter panel on the right, and small
// helpers (icons, menus, dialogs, toasts).
// A page declares <body data-page="..." data-tabs="..."> and puts its content in <main id="page">.

// ---------------------------------------------------------------- language (demo)
// The pages are written in English. With French chosen (globe button), assets/js/i18n-fr.js is loaded: a dictionary
// from English text to French. The text on screen, and the title, aria-label and placeholder attributes, are swapped,
// including what scripts draw later (menus, dialogs, toasts), so the pages need no change. A text with numbers in it
// is looked up with {0}, {1}… in their place ("{0} required fields left"). Text not in the dictionary stays English.

const LANG = localStorage.getItem("demo-lang") === "fr" ? "fr" : "en";
if (LANG === "fr") {
  document.documentElement.lang = "fr";
  document.write('<script src="assets/js/i18n-fr.js"><\/script>'); // runs right after this file, before the page
}
const I18N_ATTRS = ["title", "aria-label", "placeholder"];
function trLookup(t) {
  const dict = window.FR;
  if (Object.prototype.hasOwnProperty.call(dict, t)) return dict[t];
  const nums = [];
  const tpl = t.replace(/\d+(?:[ \u00a0\u202f.,/:]\d+)*/g, (m) => `{${nums.push(m) - 1}}`);
  if (nums.length && Object.prototype.hasOwnProperty.call(dict, tpl)) return dict[tpl].replace(/\{(\d+)\}/g, (_, i) => nums[i]);
  return null;
}
function trText(s) {
  if (!window.FR) return null;
  const t = s.replace(/\s+/g, " ").trim();
  if (!t || !/[A-Za-z]/.test(t)) return null;
  const whole = trLookup(t);
  if (whole !== null || !t.includes(" · ")) return whole;
  // "Atlas Menuiserie SARL · every movement, account by account": each part on its own (names stay as they are)
  let any = false;
  const parts = t.split(" · ").map((p) => { const fr = p && /[A-Za-z]/.test(p) ? trLookup(p) : null; if (fr !== null) any = true; return fr ?? p; });
  return any ? parts.join(" · ") : null;
}
function trNode(n) {
  const v = n.nodeValue, fr = trText(v);
  if (fr === null) return;
  const out = v.match(/^\s*/)[0] + fr + v.match(/\s*$/)[0];
  if (out !== v) n.nodeValue = out;
}
function trAttrs(el) {
  I18N_ATTRS.forEach((a) => { const v = el.getAttribute(a); if (v) { const fr = trText(v); if (fr !== null && fr !== v) el.setAttribute(a, fr); } });
  if (el.tagName === "INPUT" && el.readOnly && el.value) { const fr = trText(el.value); if (fr !== null) el.value = fr; }
}
const I18N_SKIP = "script, style, textarea, [data-no-i18n]";
function trTree(root) {
  if (root.nodeType === 3) { if (!root.parentElement?.closest(I18N_SKIP)) trNode(root); return; }
  if (root.nodeType !== 1 || root.closest(I18N_SKIP)) return;
  trAttrs(root);
  root.querySelectorAll("*").forEach((el) => { if (!el.closest(I18N_SKIP)) trAttrs(el); });
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (!n.parentElement.closest(I18N_SKIP)) trNode(n);
}
/** Called by i18n-fr.js once the dictionary is loaded: translates the page as it is built, and whatever is drawn later. */
function startTranslation() {
  new MutationObserver((muts) => muts.forEach((m) => {
    if (m.type === "childList") m.addedNodes.forEach(trTree);
    else if (m.type === "characterData") trTree(m.target);
    else trAttrs(m.target);
  })).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: I18N_ATTRS });
  document.addEventListener("DOMContentLoaded", () => trTree(document.documentElement));
}

// ---------------------------------------------------------------- theme (applied first, to avoid a flash)

const savedTheme = localStorage.getItem("demo-theme");
if (savedTheme === "dark" || (!savedTheme && matchMedia("(prefers-color-scheme: dark)").matches)) {
  document.documentElement.dataset.theme = "dark";
}

// ---------------------------------------------------------------- icons

const ICONS = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  ledger: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  folders: '<path d="M7 8a2 2 0 0 1 2-2h3l2 2h5a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M3 12v5a2 2 0 0 0 2 2h11"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  doc: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  wallet: '<path d="M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11"/><path d="M16 13h.01"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  userPlus: '<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  export: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4"/>',
  columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.700 9.700 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  building: '<path d="M4 21V5l8-3v19M12 9h8v12M8 8h.01M8 12h.01M8 16h.01M16 13h.01M16 17h.01M2 21h20"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  message: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/>',
  clip: '<path d="M21 11.5 12.5 20a5 5 0 0 1-7-7L14 4.5a3.5 3.5 0 0 1 5 5L10.5 18a2 2 0 0 1-3-3L15 7.5"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  bank: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
};

function icon(name, cls = "") {
  return `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

// ---------------------------------------------------------------- navigation
// Mirrors the product's menu: the Dashboard (the home page, linked on its own) above three areas.
// Clicking an area opens a menu with all of its sections and pages. A page is [id, label] once
// designed, or just a label ("soon") until then. { group, items } is a heading inside a section.

const NAV = [
  {
    id: "accounting", area: "Accounting", icon: "calc", sections: [
      ["Folder management", [
        ["folders", "Folders dashboard"], ["thirdparties", "Third parties"],
        { group: "Configuration", items: [["fiscalyears", "Fiscal years"], ["autoaccounts", "Automatic accounts"], ["journals", "Journals"], ["chart", "Chart of accounts"],
          ["beneficiaries", "Beneficiaries & employees"], ["vehicles", "Vehicles"], ["loans", "Loans & credits"]] },
      ]],
      ["Entries", [
        ["documents", "Accounting documents"], ["assets", "Fixed assets"],
        { group: "Closing operations", items: [["cl-loans", "Long-term loans"], ["cl-reclass", "Asset / liability reclassification"], ["cl-interest", "Interest on accounts"], ["cl-fx", "Currency revaluation"]] },
      ]],
      ["Consultations", [
        ["search", "Entry search"], ["customers", "Customer accounts"], ["suppliers", "Supplier accounts"],
        { group: "General accounts", items: [["trial", "Trial balance"], ["statements", "Balance sheet & income statement"], ["ledger", "General ledger"], ["jprint", "Journals"]] },
        { group: "Analysis", items: [["analysis", "Analysis tables"], ["worksheets", "Excel worksheets"]] },
      ]],
      ["Declarations", [["vat", "VAT & tax returns"]]],
      ["Diagnostics", [["diagnostics", "General diagnostics"]]],
    ],
  },
  {
    id: "management", area: "Management", icon: "inbox", sections: [
      ["Document collection", [["inbox", "Incoming documents"], ["mailfind", "Invoices found in email"], ["collection", "Collection overview"]]],
      ["Client communication", [["clientcom", "Questions for the client"], ["library", "Document library"]]],
      ["Activity", [["pnl", "Monthly profit and loss"]]],
      ["Treasury", [["treasury", "Treasury dashboard"], ["openitems-c", "Customer open items"], ["openitems-s", "Supplier open items"], ["reminders", "Payment reminders"], ["payments", "Payments"]]],
    ],
  },
  {
    id: "settings", area: "Settings", icon: "settings", sections: [
      ["Firm", [["users", "Users"], ["roles", "Roles & permissions"], ["audit", "Audit log"], "Connected clients"]],
      ["Accounting", ["VAT codes", ["chartsstd", "Standard charts"], "Excel import", "Tables"]],
      ["Messages", ["Email accounts", "Message types", "Links to other software"]],
    ],
  },
];

const PAGE_TITLES = {
  options: "Design options: list page", chartsstd: "Standard charts of accounts", dashboard: "Dashboard", folders: "Folders dashboard", folder: "Folder", users: "Users", roles: "Roles & permissions", audit: "Audit log",
  thirdparties: "Third parties", fiscalyears: "Fiscal years", autoaccounts: "Automatic accounts", journals: "Journals", chart: "Chart of accounts",
  beneficiaries: "Beneficiaries & employees", vehicles: "Vehicles", loans: "Loans & credits",
  documents: "Accounting documents", posting: "Posting", assets: "Fixed assets",
  "cl-loans": "Long-term loans", "cl-reclass": "Asset / liability reclassification", "cl-interest": "Interest on accounts", "cl-fx": "Currency revaluation",
  search: "Entry search", customers: "Customer accounts", suppliers: "Supplier accounts", trial: "Trial balance", statements: "Balance sheet & income statement",
  ledger: "General ledger", jprint: "Journals (printout)", analysis: "Analysis tables", worksheets: "Excel worksheets", vat: "VAT & tax returns", diagnostics: "General diagnostics",
  inbox: "Incoming documents", mailfind: "Invoices found in email", collection: "Collection overview", clientcom: "Questions for the client", library: "Document library",
  pnl: "Monthly profit and loss", treasury: "Treasury dashboard", "openitems-c": "Customer open items", "openitems-s": "Supplier open items", reminders: "Payment reminders", payments: "Payments",
};

/** Every page of an area, flattened: { id, label } with id null for pages not designed yet. */
function areaPages(a) {
  const out = [];
  const add = (it) => (typeof it === "string" ? out.push({ id: null, label: it })
    : Array.isArray(it) ? out.push({ id: it[0], label: it[1] }) : it.items.forEach(add));
  a.sections.forEach(([, items]) => items.forEach(add));
  return out;
}

/** The menu id a page belongs to: the folder page lives under the Folders dashboard. */
const navId = (page) => ({ folder: "folders", posting: "documents" })[page] || page;

/** The open pages: the dashboard, the page's data-tabs list, then the current page. Used by the document tabs. */
function openPageIds(current) {
  const open = ["dashboard", ...(document.body.dataset.tabs || "").split(",").filter(Boolean)];
  if (!open.includes(current)) open.push(current);
  return open;
}
const openHref = (id) => (id === "folder" || id === "posting" ? location.pathname.split("/").pop() + location.search : `${id}.html`);

/** Icon of a page in the document tabs. */
const PAGE_ICONS = { dashboard: "home", folders: "folders", folder: "folder", users: "users", roles: "shield", audit: "history", chartsstd: "layers", chart: "layers", journals: "ledger", vat: "percent", inbox: "inbox", treasury: "wallet" };

/** Document tabs above the page (chosen design, option 3 of options-list.html). Every page with data-page has them; <body data-no-doctabs> leaves them out. */
function renderDocTabs(current, extra) {
  const open = openPageIds(current);
  const after = open.find((id) => id !== current);
  return `<nav class="doc-tabs" aria-label="Open pages">${open.map((id) => {
    const title = id === "folder" ? (extra || "Folder") : PAGE_TITLES[id];
    const on = id === current;
    const ico = PAGE_ICONS[id] || NAV.find((ar) => areaPages(ar).some((p) => p.id === navId(id)))?.icon || "doc";
    return `<a class="doc-tab ${on ? "on" : ""}" href="${openHref(id)}" ${on ? 'aria-current="page"' : ""}>${icon(ico)}<span>${title}</span>
      <button class="x" title="Close ${title}" aria-label="Close ${title}" data-close-tab="${on ? (after ? openHref(after) : "index.html") : ""}">${icon("x")}</button></a>`;
  }).join("")}</nav>`;
}

function renderSidebar(current) {
  const here = navId(current);
  return `
    <aside class="sidebar">
      <a class="brand" href="dashboard.html"><img src="assets/brand/svg/fiducompta-logo-dark.svg" alt="Fiducompta"></a>
      <nav class="areas" aria-label="Areas">
        <a class="home-link ${current === "dashboard" ? "active" : ""}" href="dashboard.html">${icon("home")}<span>Dashboard</span></a>
        ${NAV.map((a) => `
          <button class="area-btn ${areaPages(a).some((p) => p.id === here) ? "here" : ""}" data-area="${a.id}" data-panel-btn="${a.id}" aria-expanded="false">
            ${icon(a.icon)}<span>${a.area}</span>${icon("chevron", "chev")}
          </button>`).join("")}
      </nav>
      <div class="side-spacer"></div>
      ${renderSideTools()}
    </aside>`;
}

/** Bottom of the sidebar: four buttons, then the signed-in user. */
function renderSideTools() {
  const dark = document.documentElement.dataset.theme === "dark";
  return `
    <div class="side-tools" role="toolbar" aria-label="Messages, notifications, language and theme">
      <button class="tool-btn" id="msg-btn" data-panel-btn="messages" aria-expanded="false" title="Client messages: 5 unread">${icon("message")}<span class="count">5</span></button>
      <button class="tool-btn" id="notif-btn" data-panel-btn="notifications" aria-expanded="false" title="Notifications">${icon("bell")}<span class="dot"></span></button>
      <button class="tool-btn" id="lang-btn" title="${LANG === "fr" ? "Language: French" : "Language: English"}">${icon("globe")}<span class="tag" data-no-i18n>${LANG.toUpperCase()}</span></button>
      <button class="tool-btn" id="theme-btn" title="${dark ? "Switch to light theme" : "Switch to dark theme"}">${icon(dark ? "sun" : "moon")}</button>
    </div>
    <button class="side-user" id="user-btn" data-panel-btn="profile" aria-expanded="false" title="Your account">
      <span class="avatar">${DEMO.me.initials}</span>
      <span class="who"><b>${DEMO.me.first} ${DEMO.me.last}</b><span>${DEMO.firm.name}</span></span>
      ${icon("up", "chev")}
    </button>`;
}

// ---------------------------------------------------------------- side panel (opens beside the sidebar)
// One frame for the three area menus and for the messages, notifications and profile buttons at the
// bottom of the sidebar. The button that opened it is marked with aria-expanded; clicking it again closes it.

let openMega = null;
function closeMega() {
  if (!openMega) return;
  openMega.remove();
  openMega = null;
  document.querySelectorAll("[data-panel-btn]").forEach((b) => b.setAttribute("aria-expanded", "false"));
}

/** Opens the side panel. key matches the button's data-panel-btn. Returns the panel's root, or null when it was closed. */
function openSidePanel(key, { title, sub = "", actions = "", body, cls = "" }) {
  const wasOpen = openMega?.dataset.panel === key;
  closeMega();
  closeMenu();
  if (wasOpen) return null;
  const m = document.createElement("div");
  m.className = "mega-wrap";
  m.dataset.panel = key;
  m.innerHTML = `
    <div class="mega-backdrop"></div>
    <section class="mega ${cls}" aria-label="${title}">
      <header class="mega-head">
        <h2>${title}</h2>
        <span class="muted mega-sub-title">${sub}</span>
        <span class="mega-actions">${actions}<button class="icon-btn" data-mega-close title="Close">${icon("x")}</button></span>
      </header>
      <div class="mega-body">${body}</div>
    </section>`;
  m.querySelector(".mega-backdrop").onclick = closeMega;
  m.querySelector("[data-mega-close]").onclick = closeMega;
  document.querySelector(".app").appendChild(m);
  document.querySelector(`[data-panel-btn="${key}"]`)?.setAttribute("aria-expanded", "true");
  openMega = m;
  return m;
}

function megaLink(it, here) {
  const id = Array.isArray(it) ? it[0] : null;
  const label = Array.isArray(it) ? it[1] : it;
  return id
    ? `<a class="mega-link ${id === here ? "active" : ""}" href="${id}.html">${label}</a>`
    : `<span class="mega-link soon" title="Not designed yet">${label}</span>`;
}

function showMega(areaId) {
  const a = NAV.find((x) => x.id === areaId);
  const here = navId(document.body.dataset.page);
  const pages = areaPages(a);
  const designed = pages.filter((p) => p.id).length;
  openSidePanel(areaId, {
    title: a.area,
    sub: `${a.sections.length} sections · ${pages.length} pages${designed ? ` · ${designed} designed` : ""}`,
    body: `<div class="mega-cols">
      ${a.sections.map(([title, items]) => `
        <div class="mega-sec">
          <div class="mega-title">${title}</div>
          ${items.map((it) => (it.group
            ? `<div class="mega-group">${it.group}</div>${it.items.map((s) => `<div class="mega-sub">${megaLink(s, here)}</div>`).join("")}`
            : megaLink(it, here))).join("")}
        </div>`).join("")}
    </div>`,
  });
}

/** Messages and files that clients send from the mobile app. */
const DEMO_MESSAGES = [
  { code: "ATLAS", from: "Salma Idrissi", text: "Here are this week's invoices. The Scierie du Nord one came late, sorry.", files: ["FAC-SDN-1187.pdf", "IMG_20261216_1015.jpg", "Ticket-carburant-28-11.jpg"], time: "10:42", unread: true },
  { code: "NOVATEX", from: "Youssef Alaoui", text: "Bank statement for December, up to the 15th.", files: ["Releve-12-2026.pdf"], time: "09:15", unread: true },
  { code: "ZERKTOUNI", from: "Salma Idrissi", text: "Is the VAT return ready to sign? I would like to pay it this week.", files: [], time: "08:30", unread: true },
  { code: "TAZIBAT", from: "Hassan Tazi", text: "Payslips and CNSS declaration for November.", files: ["Bulletins-11-2026.pdf", "BDS-CNSS-11-2026.pdf"], time: "Yesterday", unread: true },
  { code: "DRALAMI", from: "Samir Alami", text: "Receipt for the new equipment (ultrasound probe).", files: ["Facture-materiel.pdf"], time: "Yesterday", unread: true },
  { code: "SOUKDIGITAL", from: "Leila Bennis", text: "Thank you, received.", files: [], time: "Mon", unread: false },
];

function messagesPanel() {
  const unread = () => DEMO_MESSAGES.filter((m) => m.unread).length;
  const withFiles = DEMO_MESSAGES.filter((m) => m.files.length).length;
  const p = openSidePanel("messages", {
    title: "Client messages",
    sub: `<span id="msgp-unread">${unread()} unread</span> · sent from the mobile app`,
    actions: `<button class="btn sm" data-demo="The messages page is not designed yet.">${icon("inbox")} All messages and documents</button>`,
    cls: "mega-split",
    body: `
      <div class="msgp">
        <div class="msgp-list">
          <div class="fp-chips msgp-filter" role="radiogroup" aria-label="Show">
            <label class="opt"><input type="radio" name="msgp-f" value="all" checked> All <span class="count">${DEMO_MESSAGES.length}</span></label>
            <label class="opt"><input type="radio" name="msgp-f" value="unread"> Unread <span class="count" id="msgp-c-unread">${unread()}</span></label>
            <label class="opt"><input type="radio" name="msgp-f" value="files"> With files <span class="count">${withFiles}</span></label>
          </div>
          <div class="msgp-items" id="msgp-items"></div>
        </div>
        <div class="msgp-read" id="msgp-read"></div>
      </div>`,
  });
  if (!p) return;
  let sel = 0;
  const list = p.querySelector("#msgp-items"), read = p.querySelector("#msgp-read");
  const filter = () => p.querySelector('input[name="msgp-f"]:checked').value;
  const drawList = () => {
    const f = filter();
    const rows = DEMO_MESSAGES.map((m, i) => [m, i]).filter(([m]) => f === "all" || (f === "unread" ? m.unread : m.files.length));
    list.innerHTML = rows.map(([m, i]) => `
      <button class="msgp-item ${m.unread ? "unread" : ""} ${i === sel ? "sel" : ""}" data-i="${i}">
        <span class="avatar">${m.code.slice(0, 2)}</span>
        <span class="body">
          <span class="top"><b>${m.code}</b> <span class="muted">${m.from}</span><span class="time">${m.time}</span></span>
          <span class="text">${m.text}</span>
          ${m.files.length ? `<span class="files">${icon("clip")} ${m.files.length} file${m.files.length > 1 ? "s" : ""}</span>` : ""}
        </span>
      </button>`).join("") || `<div class="empty-sm">No message here.</div>`;
    list.querySelectorAll(".msgp-item").forEach((b) => (b.onclick = () => select(+b.dataset.i)));
  };
  const drawRead = () => {
    const m = DEMO_MESSAGES[sel];
    const f = DEMO.folders.find((x) => x.code === m.code);
    read.innerHTML = `
      <div class="msgp-who">
        <span class="avatar lg">${m.code.slice(0, 2)}</span>
        <div><b>${m.from}</b><div class="muted">${m.code}${f ? ` · ${f.name}` : ""}</div></div>
        <span class="muted msgp-time">${m.time}</span>
      </div>
      <div class="msgp-bubble">${m.text}</div>
      ${m.files.length ? `
        <div class="mega-title" style="margin-top:18px">Files sent</div>
        <div class="msgp-files">${m.files.map((n) => `
          <div class="msgp-file">${icon(/\.jpg$/.test(n) ? "receipt" : "doc")}<span>${n}</span>
            <button class="btn sm" data-demo="The document viewer is not part of the demo.">${icon("eye")} View</button></div>`).join("")}
        </div>` : ""}
      <div class="msgp-actions">
        <a class="btn sm" href="folder.html?code=${m.code}">${icon("folder")} Open the folder</a>
        ${m.files.length ? `<a class="btn sm" href="inbox.html">${icon("inbox")} Incoming documents</a>` : ""}
      </div>
      <div class="msgp-reply">
        <textarea rows="3" placeholder="Reply to ${m.from}…"></textarea>
        <div class="msgp-reply-foot"><span class="hint">Your reply reaches the client's mobile app.</span>
          <button class="btn primary sm" data-demo="Replies are not sent in this demo.">${icon("send")} Send</button></div>
      </div>`;
  };
  const select = (i) => {
    sel = i;
    if (DEMO_MESSAGES[i].unread) {
      DEMO_MESSAGES[i].unread = false;
      const n = unread(), badge = document.querySelector("#msg-btn .count");
      p.querySelector("#msgp-unread").textContent = `${n} unread`;
      p.querySelector("#msgp-c-unread").textContent = n;
      if (badge) { badge.textContent = n; badge.hidden = !n; }
      document.getElementById("msg-btn").title = n ? `Client messages: ${n} unread` : "Client messages";
    }
    drawList();
    drawRead();
  };
  p.querySelectorAll('input[name="msgp-f"]').forEach((r) => (r.onchange = drawList));
  drawList();
  drawRead();
}

/** Deadlines, things that need someone, and recent activity in the firm. */
const DEMO_NOTIFS = [
  ["Deadlines", [
    { ico: "calendar", kind: "warn", title: "IS 4th instalment", sub: "11 folders · due 31 Dec 2026", time: "in 15 days", href: "folders.html", unread: true },
    { ico: "calendar", kind: "info", title: "CNSS declarations · December", sub: "24 folders · due 10 Jan 2027", time: "in 25 days", href: "folders.html" },
    { ico: "percent", kind: "info", title: "VAT returns · December", sub: "9 monthly folders · due 20 Jan 2027", time: "in 35 days", href: "vat.html" },
  ]],
  ["Needs attention", [
    { ico: "bank", kind: "bad", title: "Bank import failed · NOVATEX", sub: "Statement columns not recognised", time: "Today 10:05", href: "folder.html?code=NOVATEX", unread: true },
    { ico: "lock", kind: "bad", title: "Account locked · Omar Chraibi", sub: "5 wrong passwords in a row", time: "Today 09:12", href: "users.html", unread: true },
    { ico: "alert", kind: "warn", title: "Diagnostics · ATLAS", sub: "7 checks to fix before filing VAT", time: "Today 08:55", href: "diagnostics.html" },
    { ico: "inbox", kind: "info", title: "Client documents to process", sub: "7 files from 4 folders", time: "Today", href: "inbox.html" },
  ]],
  ["Activity", [
    { ico: "check", kind: "ok", title: "42 entries validated · TAZIBAT", sub: "Karim Tazi", time: "Today 09:40", href: "audit.html" },
    { ico: "refresh", kind: "ok", title: "2025 reclassification posted · ATLAS", sub: "Hind Amrani · closing in progress", time: "Yesterday", href: "cl-reclass.html" },
    { ico: "mobile", kind: "ok", title: "Client user created · ATL-7093", sub: "Rachid Idrissi · ATLAS", time: "Mon", href: "folder.html?code=ATLAS" },
  ]],
];

function notificationsPanel() {
  const count = () => DEMO_NOTIFS.flatMap(([, l]) => l).filter((n) => n.unread).length;
  const p = openSidePanel("notifications", {
    title: "Notifications",
    sub: `<span id="ntf-sub">${count() ? `${count()} new` : "Nothing new"}</span>`,
    actions: `<button class="btn sm" id="ntf-read" ${count() ? "" : "disabled"}>${icon("check")} Mark all as read</button>`,
    body: `
      <div class="mega-cols">
        ${DEMO_NOTIFS.map(([title, list]) => `
          <div class="mega-sec">
            <div class="mega-title">${title}</div>
            ${list.map((n) => `
              <a class="ntf ${n.unread ? "unread" : ""}" href="${n.href}">
                <span class="ntf-ico ${n.kind}">${icon(n.ico)}</span>
                <span class="ntf-body"><b>${n.title}</b><span>${n.sub}</span><span class="ntf-time">${n.time}</span></span>
              </a>`).join("")}
          </div>`).join("")}
      </div>
      <div class="mega-foot">${icon("message")} Messages and documents from clients are under the message button.
        <button class="link-btn" data-demo="Notification settings are not designed yet.">Choose what you are notified about</button></div>`,
  });
  if (!p) return;
  p.querySelector("#ntf-read").onclick = (e) => {
    DEMO_NOTIFS.forEach(([, l]) => l.forEach((n) => (n.unread = false)));
    p.querySelectorAll(".ntf.unread").forEach((x) => x.classList.remove("unread"));
    p.querySelector("#ntf-sub").textContent = "Nothing new";
    e.currentTarget.disabled = true;
    document.querySelector("#notif-btn .dot")?.remove();
  };
}

function profilePanel() {
  const me = DEMO.me, dark = document.documentElement.dataset.theme === "dark";
  const p = openSidePanel("profile", {
    title: "My account",
    sub: DEMO.firm.name,
    actions: `<a class="btn sm" href="login.html">${icon("logout")} Sign out</a>`,
    body: `
      <div class="mega-cols">
        <div class="mega-sec">
          <div class="mega-title">Account</div>
          <div class="pf-card">
            <span class="avatar lg">${me.initials}</span>
            <div><b>${me.first} ${me.last}</b><div class="muted">${me.email}</div>
              <span class="badge ok" style="margin-top:6px">${me.role}</span></div>
          </div>
          <div class="pf-facts">
            <div><span class="muted">Firm</span>${DEMO.firm.name}, ${DEMO.firm.city}</div>
            <div><span class="muted">Phone</span>${me.phone || "–"}</div>
            <div><span class="muted">Signed in</span>${me.lastSeen} · this computer</div>
          </div>
          <span class="mega-link soon">My profile</span>
          <button class="mega-link" data-demo="Not designed yet.">${icon("key")} Change password</button>
        </div>
        <div class="mega-sec">
          <div class="mega-title">Preferences</div>
          <div class="pf-pref"><span>Language</span>
            <div class="fp-chips"><label class="opt"><input type="radio" name="pf-lang" value="en" checked> English</label>
              <label class="opt"><input type="radio" name="pf-lang" value="fr"> Français</label></div></div>
          <div class="pf-pref"><span>Theme</span>
            <div class="fp-chips"><label class="opt"><input type="radio" name="pf-theme" value="light" ${dark ? "" : "checked"}> Light</label>
              <label class="opt"><input type="radio" name="pf-theme" value="dark" ${dark ? "checked" : ""}> Dark</label></div></div>
          <div class="hint">Saved for your account on this computer.</div>
        </div>
        <div class="mega-sec">
          <div class="mega-title">Firm</div>
          <a class="mega-link" href="users.html">${icon("users")} Users</a>
          <a class="mega-link" href="roles.html">${icon("shield")} Roles &amp; permissions</a>
          <a class="mega-link" href="audit.html">${icon("history")} Audit log</a>
        </div>
        <div class="mega-sec">
          <div class="mega-title">Help</div>
          <button class="mega-link" data-demo="The user guide is not written yet.">${icon("help")} Help and user guide</button>
          <button class="mega-link" data-demo="Not designed yet.">${icon("grip")} Keyboard shortcuts <kbd style="margin-left:auto">?</kbd></button>
          <a class="mega-link" href="index.html">${icon("layers")} All demo pages <span class="muted" style="margin-left:auto">v0.1</span></a>
        </div>
      </div>`,
  });
  if (!p) return;
  p.querySelectorAll('input[name="pf-theme"]').forEach((r) => (r.onchange = () => setTheme(r.value)));
  p.querySelectorAll('input[name="pf-lang"]').forEach((r) => (r.onchange = () => {
    if (r.value === "fr") {
      toast("Here the whole app would switch to French. Not applied in this demo.");
      p.querySelector('input[name="pf-lang"][value="en"]').checked = true;
    }
  }));
}

// ---------------------------------------------------------------- top bar

function renderTopbar() {
  const f = DEMO.currentFolder();
  return `
    <header class="topbar">
      <div class="island" role="toolbar" aria-label="Folder, fiscal year and search">
        <button class="isl-part" id="folder-picker" title="Change folder · ${f.code} · ${f.name}">
          <span class="isl-badge">${f.code.slice(0, 2)}</span><b>${f.code}</b>${icon("down", "chev")}
        </button>
        <span class="isl-sep"></span>
        <button class="isl-part" id="year-picker" title="Change fiscal year and period · 2026, Jan–Dec, period 12">
          <b>2026</b><span class="isl-muted">Dec</span>${icon("down", "chev")}
        </button>
        <span class="isl-sep"></span>
        ${document.getElementById("page-filters") ? `
        <button class="isl-part" id="filter-btn" aria-controls="fpanel" aria-expanded="false" title="Search and filter this page">
          ${icon("filter")}<span>Filters</span><span class="isl-count" id="filter-count" hidden></span>
        </button>` : ""}
        <button class="isl-part" id="search-btn" title="Search everywhere: folders, third parties, entries (Ctrl K)">
          ${icon("search")}<kbd>Ctrl K</kbd>
        </button>
      </div>
    </header>`;
}

// ---------------------------------------------------------------- filter panel
// A page that can be filtered puts <template id="page-filters" data-title="Filter …"> in its body, with
// <section class="fp-sec"> blocks. The shell adds a Filters button to the island and shows that content in
// a panel docked on the right. The page wires its own controls, then calls setFilterState() after each
// change: how many filters are in use, a line saying what is shown, and what "Clear all" does.

function renderFilterPanel(tpl) {
  return `
    <aside class="fpanel" id="fpanel" aria-label="${tpl.dataset.title}">
      <header class="fp-head">
        <div><h2>${tpl.dataset.title}</h2><div class="fp-sub">${tpl.dataset.sub || "Applies to this page only"}</div></div>
        <button class="icon-btn" id="fp-close" title="Close the filters">${icon("x")}</button>
      </header>
      <div class="fp-body"></div>
      <footer class="fp-foot"><span id="fp-shown"></span><button class="btn sm" id="fp-clear" disabled>Clear all</button></footer>
    </aside>`;
}

/** Opens or closes the filter panel (toggles when open is left out). Stays open from page to page. */
function toggleFilters(open, { focus = true } = {}) {
  const app = document.querySelector(".app"), btn = document.getElementById("filter-btn");
  if (!btn) return;
  open = open ?? !app.classList.contains("filters-open");
  app.classList.toggle("filters-open", open);
  btn.setAttribute("aria-expanded", String(open));
  sessionStorage.setItem("demo-filters-open", open ? "1" : "");
  if (open && focus) document.querySelector("#fpanel input, #fpanel select")?.focus({ preventScroll: true });
}

/** count: filters in use (shown on the Filters button). shown: e.g. "12 of 22 folders". onClear: resets the page's filters. */
function setFilterState({ count = 0, shown = "", onClear } = {}) {
  const badge = document.getElementById("filter-count"), clear = document.getElementById("fp-clear");
  if (!badge) return;
  badge.hidden = !count;
  badge.textContent = count;
  document.getElementById("filter-btn").title = count ? `Search and filter this page · ${count} in use` : "Search and filter this page";
  document.getElementById("fp-shown").textContent = shown;
  clear.disabled = !count;
  if (onClear) clear.onclick = onClear;
}

// ---------------------------------------------------------------- popup menus

let openMenu = null;
function closeMenu() { openMenu?.remove(); openMenu = null; }
document.addEventListener("click", (e) => { if (openMenu && !openMenu.contains(e.target)) closeMenu(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); closeDialog(); closeMega(); } });

/** Opens a menu below an anchor element. html is the menu's content. */
function showMenu(anchor, html, { align = "left", width, side = false } = {}) {
  closeMenu();
  const r = anchor.getBoundingClientRect();
  const m = document.createElement("div");
  m.className = "menu";
  m.innerHTML = html;
  if (width) m.style.width = width + "px";
  document.body.appendChild(m);
  if (side) {
    // From the bottom of the sidebar: opens to its right, its bottom level with the button.
    m.style.left = document.querySelector(".sidebar").getBoundingClientRect().right + 8 + "px";
    m.style.top = Math.max(8, r.bottom - m.offsetHeight) + "px";
  } else {
    m.style.top = r.bottom + 6 + "px";
    m.style.left = (align === "right" ? r.right - m.offsetWidth : r.left) + "px";
  }
  setTimeout(() => (openMenu = m));
  return m;
}

function languageMenu(anchor, { highlight = false } = {}) {
  const m = showMenu(anchor, `
    <div class="${highlight ? "highlight" : ""}">
      <div class="label">${icon("globe")} Language</div>
      <button class="item ${LANG === "en" ? "selected" : ""}" data-lang="en" data-no-i18n>English</button>
      <button class="item ${LANG === "fr" ? "selected" : ""}" data-lang="fr" data-no-i18n>Français</button>
    </div>
    <div class="hint" style="padding:6px 10px 4px">Applies to your account on this computer.</div>`, { width: 230, side: true });
  m.querySelectorAll("[data-lang]").forEach((b) => b.onclick = () => {
    closeMenu();
    if (b.dataset.lang === LANG) return;
    localStorage.setItem("demo-lang", b.dataset.lang);
    location.reload();
  });
}

function setTheme(t) {
  document.documentElement.dataset.theme = t === "dark" ? "dark" : "";
  localStorage.setItem("demo-theme", t);
  const b = document.getElementById("theme-btn");
  if (b) {
    b.innerHTML = icon(t === "dark" ? "sun" : "moon");
    b.title = t === "dark" ? "Switch to light theme" : "Switch to dark theme";
  }
}

function folderMenu(anchor) {
  const html = `
    <div style="padding:4px 4px 8px"><div class="search-sm toolbar" style="padding:0;border:0"><div class="search-sm" style="width:100%">${icon("search")}<input placeholder="Find a folder by code, name or ICE" id="fm-q"></div></div></div>
    <div class="label">Recent</div>
    <div class="list" id="fm-list"></div>
    <div class="sep"></div>
    <a class="item" href="folders.html">${icon("folders")} All folders <span class="right">Folders dashboard</span></a>`;
  const m = showMenu(anchor, html, { width: 380 });
  const list = m.querySelector("#fm-list");
  const draw = (q = "") => {
    const rows = DEMO.folders.filter((f) => f.active && (`${f.code} ${f.name} ${f.ice}`.toLowerCase().includes(q.toLowerCase()))).slice(0, 8);
    list.innerHTML = rows.map((f) => `<a class="item" href="folder.html?code=${f.code}"><b style="width:86px">${f.code}</b><span>${f.name}</span></a>`).join("")
      || `<div class="item muted">No folder found</div>`;
  };
  draw();
  const q = m.querySelector("#fm-q");
  q.oninput = () => draw(q.value);
  q.focus();
}

function yearMenu(anchor) {
  showMenu(anchor, `
    <div class="label">Fiscal years</div>
    <button class="item selected">2026 <span class="right">open · 2 periods open</span></button>
    <button class="item">2025 <span class="right">closing in progress</span></button>
    <button class="item">2024 ${icon("lock")} <span class="right">closed</span></button>
    <div class="sep"></div>
    <div class="label">Period</div>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:2px 6px 8px">
      ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) =>
        `<button class="btn sm" ${i < 10 ? 'disabled title="Closed"' : ""} style="${i === 11 ? "background:var(--primary-soft);border-color:var(--primary);font-weight:600" : ""}">${m}</button>`).join("")}
    </div>
    <div class="hint" style="padding:0 10px 8px">At most two periods are open at a time (CNC opinion no. 24).</div>`, { width: 330 });
}

/** Search across the firm: folders, third parties, entries and pages. Opened by the top-bar icon or Ctrl K. */
function searchDialog() {
  closeMenu();
  const o = showDialog(`
    <div class="search-box">${icon("search")}<input id="sq" placeholder="Search folders, third parties, entries, pages…" autocomplete="off"><kbd>Esc</kbd></div>
    <div class="search-results" id="sr"></div>
    <div class="search-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span class="muted" style="margin-left:auto">Third parties and entries: in the full app</span></div>`, "search-dialog");
  const q = o.querySelector("#sq"), out = o.querySelector("#sr");
  const pages = Object.entries(PAGE_TITLES).filter(([id]) => id !== "folder");
  const draw = () => {
    const t = q.value.trim().toLowerCase();
    const fs = DEMO.folders.filter((f) => `${f.code} ${f.name} ${f.ice}`.toLowerCase().includes(t)).slice(0, t ? 8 : 4);
    const ps = pages.filter(([, l]) => l.toLowerCase().includes(t));
    out.innerHTML = (fs.length ? `<div class="label">Folders</div>` + fs.map((f) =>
      `<a class="item" href="folder.html?code=${f.code}">${icon("folder")} <b>${f.code}</b> <span class="muted">${f.name}</span></a>`).join("") : "")
      + (ps.length ? `<div class="label">Pages</div>` + ps.map(([id, l]) => `<a class="item" href="${id}.html">${icon("doc")} ${l}</a>`).join("") : "")
      || `<div class="empty-sm">Nothing found for “${q.value}”.</div>`;
    out.querySelector(".item")?.classList.add("sel");
  };
  q.oninput = draw;
  q.onkeydown = (e) => {
    const items = [...out.querySelectorAll(".item")];
    let i = items.findIndex((x) => x.classList.contains("sel"));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items[i]?.classList.remove("sel");
      i = (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items[i]?.classList.add("sel");
      items[i]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && items[i]) location.href = items[i].href;
  };
  draw();
}
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && document.querySelector(".topbar")) { e.preventDefault(); searchDialog(); }
});

// ---------------------------------------------------------------- dialogs, drawers, toasts

let openOverlay = null;
function closeDialog() { openOverlay?.remove(); openOverlay = null; }

/** Shows a centred dialog. Returns its root, so the caller can wire its buttons. */
function showDialog(html, cls = "") {
  closeDialog();
  const o = document.createElement("div");
  o.className = "overlay";
  o.innerHTML = `<div class="dialog ${cls}">${html}</div>`;
  o.addEventListener("mousedown", (e) => { if (e.target === o) closeDialog(); });
  o.querySelectorAll("[data-close]").forEach((b) => (b.onclick = closeDialog));
  document.body.appendChild(o);
  openOverlay = o;
  o.querySelector("input,select")?.focus();
  return o;
}

function showDrawer(html) {
  closeDialog();
  const o = document.createElement("div");
  o.className = "drawer-wrap";
  o.innerHTML = `<div class="drawer">${html}</div>`;
  o.addEventListener("mousedown", (e) => { if (e.target === o) closeDialog(); });
  o.querySelectorAll("[data-close]").forEach((b) => (b.onclick = closeDialog));
  document.body.appendChild(o);
  openOverlay = o;
  return o;
}

let toastTimer;
function toast(text) {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = `${icon("info")} ${text}`;
  document.body.appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), 3200);
}

/** Wires tab buttons [data-tab] to panes [data-pane] inside a root. */
function wireTabs(root) {
  root.querySelectorAll("[data-tab]").forEach((t) => t.addEventListener("click", () => {
    root.querySelectorAll("[data-tab]").forEach((x) => x.classList.toggle("active", x === t));
    root.querySelectorAll("[data-pane]").forEach((p) => p.classList.toggle("active", p.dataset.pane === t.dataset.tab));
  }));
}

/** Any element with data-demo shows a "not in the demo" message when clicked. */
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-demo]");
  if (el) { e.preventDefault(); toast(el.dataset.demo || "Not part of the design demo."); }
});

// ---------------------------------------------------------------- frame

function mountShell() {
  const page = document.getElementById("page");
  const current = document.body.dataset.page;
  const app = document.createElement("div");
  app.className = "app";
  const filters = document.getElementById("page-filters");
  app.innerHTML = renderSidebar(current) + `<div class="main">${renderTopbar()}</div>`
    + (filters ? renderFilterPanel(filters) : "");
  app.querySelector(".main").appendChild(page);
  if (current && !document.body.hasAttribute("data-no-doctabs")) {
    // Every page has document tabs and sits in one card (chosen design). One frame holds the tabs and the card,
    // so a single shadow follows both outlines. A page that is already one card (.doc-card, .split) keeps it;
    // otherwise its content is moved into a new card, which takes the id "page" so scripts that draw the page
    // later (closing-op.js) write inside the card.
    const frame = document.createElement("div");
    frame.className = "doc-frame";
    frame.innerHTML = renderDocTabs(current, document.body.dataset.tabTitle);
    const kids = [...page.children];
    let card = kids.length === 1 && kids[0].matches(".doc-card, .split") ? kids[0] : null;
    if (!card) {
      card = document.createElement("div");
      card.className = "doc-card auto-card";
      // layout classes of the page (with-panel) now apply to the card
      [...page.classList].filter((c) => c !== "page").forEach((c) => { page.classList.remove(c); card.classList.add(c); });
      kids.forEach((k) => card.appendChild(k));
      page.id = "page-main";
      card.id = "page";
    }
    page.appendChild(frame);
    frame.appendChild(card);
    page.querySelectorAll("[data-close-tab]").forEach((b) => (b.onclick = (e) => {
      e.preventDefault(); e.stopPropagation();
      if (b.dataset.closeTab) location.href = b.dataset.closeTab;
      else b.closest(".doc-tab").remove();
    }));
  }
  if (filters) app.querySelector(".fp-body").appendChild(filters.content.cloneNode(true));
  document.body.prepend(app);
  document.title = `${document.body.dataset.tabTitle || PAGE_TITLES[current]} · Fiducompta`;

  app.querySelectorAll(".area-btn").forEach((b) => (b.onclick = () => showMega(b.dataset.area)));

  document.getElementById("user-btn").onclick = profilePanel;
  document.getElementById("folder-picker").onclick = (e) => { e.stopPropagation(); folderMenu(e.currentTarget); };
  document.getElementById("year-picker").onclick = (e) => { e.stopPropagation(); yearMenu(e.currentTarget); };
  document.getElementById("notif-btn").onclick = notificationsPanel;
  document.getElementById("msg-btn").onclick = messagesPanel;
  document.getElementById("lang-btn").onclick = (e) => { e.stopPropagation(); languageMenu(e.currentTarget); };
  document.getElementById("theme-btn").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  document.getElementById("search-btn").onclick = searchDialog;
  if (filters) {
    document.getElementById("filter-btn").onclick = () => toggleFilters();
    document.getElementById("fp-close").onclick = () => { toggleFilters(false); document.getElementById("filter-btn").focus(); };
    if (sessionStorage.getItem("demo-filters-open")) toggleFilters(true, { focus: false });
  }
}

/** A note explaining where the language setting lives, shown once per page until closed. */
function languageHint() {
  if (sessionStorage.getItem("demo-lang-hint")) return;
  const n = document.createElement("div");
  n.className = "demo-note";
  n.innerHTML = `<button class="icon-btn" title="Close">${icon("x")}</button>
    <b>Language:</b> the globe button at the bottom of the sidebar. Switch between English and French: every page of the demo is translated.
    <div style="margin-top:8px"><button class="btn sm" id="show-lang">Show me</button></div>`;
  document.body.appendChild(n);
  n.querySelector(".icon-btn").onclick = () => { n.remove(); sessionStorage.setItem("demo-lang-hint", "1"); };
  n.querySelector("#show-lang").onclick = (e) => {
    e.stopPropagation();
    const btn = document.getElementById("lang-btn");
    btn.classList.add("pulse");
    languageMenu(btn, { highlight: true });
  };
}
