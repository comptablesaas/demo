# Fiducompta desktop design demo

HTML, CSS and JavaScript mock-ups of the accountants' desktop app. Design and content only: no backend, nothing saved.

The product is defined in the **product** repository (`../product` in the workspace, https://github.com/comptablesaas/product). Each page matches a feature in `product/features.md` and a spec in `product/docs/`. When a design decision changes a spec, update the spec in the product repository too.

Rules:

- English is the main language of the demo. Show where the language choice is (globe button at the bottom of the sidebar, sign-in page), without applying it.
- Every page uses the shared frame: `<body data-page="...">`, content in `<main id="page">`, then `mountShell()`. Add new pages to `NAV` and `PAGE_TITLES` in `assets/js/shell.js` and to `index.html`.
- A page's search and filters go in a `<template id="page-filters" data-title="Filter …">` with `<section class="fp-sec">` blocks, not in a toolbar. Choices are chips (`<div class="fp-chips">` of `<label class="opt">` with a radio or checkbox inside), on/off settings are switches (`<label class="fp-switch">`), never bare radio lists. The shell adds the Filters button to the island and shows them in the panel on the right; the page calls `setFilterState({ count, shown, onClear })` after each change. Pages with nothing to filter (a form) leave the template out, and the button doesn't show.
- Everything that opens from the sidebar (the Accounting, Management and Settings menus, Messages, Notifications, the profile) uses one panel beside the sidebar: `openSidePanel(key, { title, sub, actions, body })` in `shell.js`, with `data-panel-btn="key"` on the button. Small pick-lists elsewhere (folder, year, language) stay popup menus.
- Every page uses the card design: `mountShell()` draws the document tabs (`renderDocTabs`; `<body data-tabs="a,b">` lists the other open pages, `data-no-doctabs` leaves them out, only on `options-list.html`) and puts the page in one card. A page that is already one `.doc-card` or `.split` keeps it; any other page has its content moved into `.doc-card.auto-card`, which takes the id `page` (scripts that draw the page later write inside it) and any layout class of `<main>` such as `with-panel`. A page that ends with a `.grid-card` fills the window and its table takes the room that is left. New pages need nothing extra.
- List pages in Settings use the chosen design (option 3 of `options-list.html`): document tabs and a split view (`.split`: `.split-list` with a search and a `.seg` type switch at the top of the list, `.split-detail` with `.sd-top` (title, chips, Duplicate, Edit and a … menu), `.sd-stats` (three figures), then `.sd-two` (for example folders using it and history)). That list search and switch are the exception to the filter-panel rule. Example: `chartsstd.html`.
- Styles go in `assets/css/app.css` and use the CSS variables, so the dark theme keeps working.
- Plain files only: no build step, no framework, no CDN. The pages must open straight from disk.
- Shared page scripts: `ledger-data.js` (the made-up 2026 entries of folder ATLAS, used by every accounting and treasury page), `consult.js`, `closing-op.js`, `tp-balance.js`, `open-items.js` (customer and supplier open items) and `gestion-data.js` (incoming documents, emails, library, reminders, payment files). Build new figures from `LEDGER` so the pages agree with each other.
- Sample data lives in `assets/js/data.js` and is made up. Never use real client data or the Horus screenshots (`horus screen/`). Horus is a concept reference: don't copy its name, logo or look.
- Moroccan context: ICE (15 digits), IF, RC with its court, taxe professionnelle, CNSS, RIB (24 digits), CGNC chart of accounts, MAD.
