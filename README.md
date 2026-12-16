# Fiducompta: desktop app design demo

The pages of the accountants' desktop app, drawn in HTML, CSS and JavaScript, so the team can review the design and content of each page before it is built in WPF. **Design only:** nothing is saved and no server is called.

The product itself (features, specs, decisions) is defined in the [product](https://github.com/comptablesaas/product) repository.

## Open it

Open `index.html` in a browser. It lists every page. No build step and no server are needed.

## Pages

| Page | File | Feature |
|---|---|---|
| Sign in | `login.html` | ACC-01 |
| Dashboard (home page, placeholder content) | `dashboard.html` | GEN-04 |
| Folders dashboard | `folders.html` | FOL-01, FOL-02 |
| New folder, and an existing one | `folder.html?new=1`, `folder.html?code=ATLAS` | FOL-01, DOC-01 |
| Users | `users.html` | ACC-02, ACC-03 |
| Roles and permissions | `roles.html` | ACC-03 |
| Audit log | `audit.html` | ACC-04 |

Menu entries marked "soon" are pages not designed yet.

## Language and theme

English is the demo's language. The language choice lives in the **globe button** at the bottom of the sidebar (once signed in) and at the top of the sign-in page. Switching to French isn't applied in the demo. The dark and light themes do work, from the theme button beside it.

## Layout

```text
.
├── index.html            List of the pages
├── login.html, dashboard.html, folders.html, folder.html, users.html, roles.html, audit.html
└── assets/
    ├── css/app.css       Every style, with light and dark colours
    ├── js/shell.js       The app frame: sidebar with area menus and open pages, the island (folder, year, search), menus, dialogs
    ├── js/data.js        Sample data (all made up)
    └── fonts/            Inter and Space Grotesk, as in the mobile app (SIL Open Font License)
```

## Rules

- All sample data is made up. Never put real client data here, and never copy the Horus screenshots into this repository.
- The colours and typefaces are the mobile app's, so both apps look like one product.
