// A data grid for list pages, on <table class="data">: sortable columns, optional groups with
// subtotals, a selected row, double-click to open, and an optional totals row.
//
//   const g = makeGrid(tableEl, {
//     columns: [{ key, label, num, cls, render(row), sort(row), total(rows), title }],
//     key: (row) => row.id,            // identifies the selected row
//     sort: "code", dir: 1,            // starting sort
//     groupBy: (row) => "Bank",        // optional: rows grouped under a heading
//     groupOrder: ["Purchases", …],    // optional: order of the groups
//     rowClass: (row) => "inactive",   // optional
//     onSelect: (row) => …, onOpen: (row) => …,
//     empty: "No third party matches these filters.",
//     totals: true,                    // show a totals row for columns with total()
//   });
//   g.render(rows);   // draw (again) with these rows

function makeGrid(table, opts) {
  const st = { sort: opts.sort || null, dir: opts.dir || 1, selected: opts.selected ?? null, rows: [] };
  const val = (c, r) => { const v = c.sort ? c.sort(r) : r[c.key]; return v instanceof Date ? +v : v; };

  function sorted(rows) {
    const c = opts.columns.find((x) => x.key === st.sort);
    if (!c) return rows;
    return [...rows].sort((a, b) => {
      const x = val(c, a), y = val(c, b);
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), "fr", { numeric: true })) * st.dir;
    });
  }

  function render(rows = st.rows) {
    st.rows = rows;
    const cols = opts.columns.filter((c) => !c.hidden?.());
    const head = `<thead><tr>${cols.map((c) => `<th ${c.sortable === false ? 'style="cursor:default"' : `data-sort="${c.key}"`} class="${c.num ? "num" : ""} ${c.thCls || ""}" ${c.title ? `title="${c.title}"` : ""} ${c.w ? `style="width:${c.w}"` : ""}>${c.label}${st.sort === c.key ? `<span class="sort">${st.dir > 0 ? "▲" : "▼"}</span>` : ""}</th>`).join("")}</tr></thead>`;
    const tr = (r) => {
      const k = opts.key(r);
      return `<tr data-k="${k}" class="${opts.rowClass?.(r) || ""} ${st.selected === k ? "selected" : ""}">${cols.map((c) =>
        `<td class="${c.num ? "num mono" : ""} ${c.cls || ""}">${c.render ? c.render(r) : r[c.key] ?? ""}</td>`).join("")}</tr>`;
    };
    let body = "";
    const list = sorted(rows);
    if (opts.groupBy) {
      const groups = new Map();
      (opts.groupOrder || []).forEach((g) => groups.set(g, []));
      list.forEach((r) => { const g = opts.groupBy(r); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); });
      groups.forEach((rs, g) => {
        if (!rs.length) return;
        body += `<tr class="grp"><td colspan="${cols.length}">${g}<span class="grp-n">${rs.length}</span></td></tr>` + rs.map(tr).join("");
      });
    } else body = list.map(tr).join("");
    if (!list.length) body = `<tr><td colspan="${cols.length}" class="empty">${opts.empty || "Nothing matches these filters."}</td></tr>`;
    const foot = opts.totals && list.length ? `<tfoot><tr>${cols.map((c, i) => `<td class="${c.num ? "num mono" : ""}">${c.total ? c.total(list) : i === 0 ? "Total" : ""}</td>`).join("")}</tr></tfoot>` : "";
    table.innerHTML = head + `<tbody>${body}</tbody>` + foot;

    table.querySelectorAll("th[data-sort]").forEach((th) => (th.onclick = () => {
      st.dir = st.sort === th.dataset.sort ? -st.dir : 1;
      st.sort = th.dataset.sort;
      render();
    }));
    table.querySelectorAll("tbody tr[data-k]").forEach((row) => {
      const r = () => st.rows.find((x) => String(opts.key(x)) === row.dataset.k);
      row.onclick = (e) => {
        if (e.target.closest("button, a, input, select")) return;
        st.selected = row.dataset.k;
        table.querySelectorAll("tr.selected").forEach((x) => x.classList.remove("selected"));
        row.classList.add("selected");
        opts.onSelect?.(r());
      };
      if (opts.onOpen) row.ondblclick = () => opts.onOpen(r());
    });
    return list;
  }

  return { render, state: st, opts }; // opts can change between renders (e.g. opts.groupBy)
}

/** Header of a folder page: breadcrumb, title, the folder in use, and action buttons. */
function folderPageHead({ crumb, title, sub = "", actions = "" }) {
  const f = DEMO.currentFolder();
  return `<div class="page-head">
      <div style="min-width:0">
        <div class="breadcrumb">${crumb}</div>
        <h1>${title}</h1>
        <div class="sub"><span class="folder-chip">${f.code}</span> ${f.name}${sub ? ` · ${sub}` : ""}</div>
      </div>
      <div class="actions">${actions}</div>
    </div>`;
}

/** Reads a group of chip radios in the filter panel. */
const chipValue = (name) => document.querySelector(`[name="${name}"]:checked`)?.value ?? "";
/** Resets chip radios to their first option. */
const chipReset = (...names) => names.forEach((n) => { const r = document.querySelector(`[name="${n}"]`); if (r) r.checked = true; });
