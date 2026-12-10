/* Kanbo — renders everything from window.KANBO_STATE and re-renders on change. */
(function () {
  "use strict";

  const S = window.KANBO_STATE;
  const root = document.documentElement;
  const body = document.body;
  const $ = (id) => document.querySelector(`[data-id="${id}"]`);

  const ui = { drawerCardId: null, modalOpen: false };
  let drag = null;        // { type: 'card'|'column', id, el, placeholder, dropped }
  let toastTimer = null;

  /* ---------- Icons (inline SVG, currentColor) ---------- */
  const svg = (inner, size = 16, vb = 16) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

  const ICON = {
    inbox: svg('<path d="M3 3.5h10l1.5 6V12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V9.5z"/><path d="M1.5 9.5h3.5l1 1.5h4l1-1.5h3.5"/>'),
    user: svg('<circle cx="8" cy="5.5" r="2.5"/><path d="M3 13.5c.8-2.3 2.7-3.5 5-3.5s4.2 1.2 5 3.5"/>'),
    hex: svg('<path d="M8 2l5.2 3v6L8 14l-5.2-3V5z" fill="currentColor" fill-opacity=".14"/>'),
    square: svg('<rect x="3" y="3" width="10" height="10" rx="2.5" fill="currentColor" fill-opacity=".14"/>'),
    circle: svg('<circle cx="8" cy="8" r="5.2" fill="currentColor" fill-opacity=".14"/>'),
    updown: svg('<path d="M5.5 6L8 3.5 10.5 6M5.5 10L8 12.5 10.5 10"/>', 14),
    collapse: svg('<path d="M8.5 4.5L5 8l3.5 3.5M12.5 4.5L9 8l3.5 3.5"/>'),
    calendar: svg('<rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M2.5 7h11M5.5 2v3M10.5 2v3"/>', 13),
    plus: svg('<path d="M8 3.5v9M3.5 8h9"/>', 14),
    close: svg('<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>'),
    grip: svg('<circle cx="6" cy="4" r=".6" fill="currentColor"/><circle cx="10" cy="4" r=".6" fill="currentColor"/><circle cx="6" cy="8" r=".6" fill="currentColor"/><circle cx="10" cy="8" r=".6" fill="currentColor"/><circle cx="6" cy="12" r=".6" fill="currentColor"/><circle cx="10" cy="12" r=".6" fill="currentColor"/>', 14),
    tag: svg('<path d="M2.5 2.5h5l6 6-5 5-6-6z"/><circle cx="5.3" cy="5.3" r=".8" fill="currentColor"/>', 13),
    check: svg('<path d="M2.6 5.3l1.7 1.7L7.6 3.6"/>', 10, 10),
    backlog: svg('<circle cx="8" cy="8" r="6" stroke-dasharray="2.2 2.2"/>'),
    progress: svg('<circle cx="8" cy="8" r="6"/><path d="M8 4a4 4 0 0 1 0 8z" fill="currentColor" stroke="none"/>'),
    review: svg('<circle cx="8" cy="8" r="6"/><path d="M8 8V4a4 4 0 1 1-4 4z" fill="currentColor" stroke="none"/>'),
    done: svg('<circle cx="8" cy="8" r="6.75" fill="currentColor" stroke="none"/><path d="M5.2 8.2l1.9 1.9 3.7-3.9" style="stroke:var(--bg-surface)"/>'),
  };

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* ---------- Helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (iso) => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };
  const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
  const colOf = (cardId) => S.columns.find((c) => c.cardIds.includes(cardId));
  const colById = (id) => S.columns.find((c) => c.id === id);
  const tokenMs = (name) => parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0;

  const avatar = (key, size = "", withId = "") => {
    const m = S.members[key];
    return `<span class="avatar ${size}" data-shade="${m.shade}" title="${esc(m.name)}"${withId ? ` data-id="${withId}"` : ""}>${esc(m.initials)}</span>`;
  };
  const tagChip = (tag) => `<span class="tag-chip" data-tag="${esc(tag)}">${esc(tag)}</span>`;

  /* ---------- Sidebar ---------- */
  function renderSidebar() {
    $("workspace-switcher").innerHTML =
      `<span class="ws-logo">${esc(S.workspace.initials)}</span>` +
      `<span class="ws-name sb-text">${esc(S.workspace.name)}</span>` +
      `<span class="ws-chevron sb-text">${ICON.updown}</span>`;

    $("sidebar-nav").innerHTML = S.nav.map((n) =>
      `<button class="sb-item" type="button" data-id="${n.id}" title="${esc(n.label)}">${ICON[n.icon]}` +
      `<span class="sb-text">${esc(n.label)}</span>` +
      (n.count ? `<span class="sb-count sb-text">${n.count}</span>` : "") +
      `</button>`).join("");

    $("sidebar-projects").innerHTML = S.projects.map((p) =>
      `<button class="sb-item${p.active ? " is-active" : ""}" type="button" data-id="${p.id}" title="${esc(p.name)}">${ICON[p.icon]}` +
      `<span class="sb-text">${esc(p.name)}</span></button>`).join("");

    $("sidebar-toggle").innerHTML = `${ICON.collapse}<span class="sb-text">Collapse</span>`;
  }

  function toggleSidebar(force) {
    const collapsed = body.classList.toggle("is-sidebar-collapsed", force);
    $("sidebar-toggle").setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
  }

  /* ---------- Header ---------- */
  function renderHeader() {
    const total = S.columns.reduce((n, c) => n + c.cardIds.length, 0);
    const filterIcon = { "filter-assignee": ICON.user, "filter-tag": ICON.tag, "filter-due": ICON.calendar };
    $("board-header").innerHTML =
      `<div class="bh-top">` +
        `<div class="bh-title-wrap"><span class="bh-crumb">${esc(S.board.breadcrumb)}</span><span class="bh-sep">/</span>` +
        `<h1 class="bh-title" data-id="board-title">${esc(S.board.title)}</h1></div>` +
        `<div class="bh-avatars" data-id="member-avatars">${Object.keys(S.members).map((k) => avatar(k, "", `avatar-${k}`)).join("")}</div>` +
        `<button class="btn btn-primary" type="button" data-id="btn-new-task">${ICON.plus}New task</button>` +
      `</div>` +
      `<div class="bh-filters" data-id="filters">` +
        S.filters.map((f) => `<button class="filter-chip" type="button" data-id="${f.id}">${filterIcon[f.id] || ""}${esc(f.label)} <b>${esc(f.value)}</b></button>`).join("") +
        `<span class="filter-count" data-id="task-count">${total} tasks</span>` +
      `</div>`;
  }

  /* ---------- Board ---------- */
  function cardHTML(id, col) {
    const c = S.cards[id];
    const variant = c.variant || col.cardVariant;
    return `<article class="card${variant ? ` card--${variant}` : ""}" data-id="${id}" data-card-id="${id}" draggable="true" tabindex="0">` +
      tagChip(c.tag) +
      `<div class="card-title">${esc(c.title)}</div>` +
      `<div class="card-foot"><span class="card-due">${ICON.calendar}${fmtDate(c.due)}</span>${avatar(c.assignee, "sm")}</div>` +
      `</article>`;
  }

  function renderBoard() {
    $("board").innerHTML = S.columns.map((col) =>
      `<div class="column" data-id="${col.id}" data-col-id="${col.id}">` +
        `<div class="col-header" data-id="${col.id}-header" draggable="true">` +
          `<span class="col-icon${col.icon === "done" ? " is-done" : ""}">${ICON[col.icon]}</span>` +
          `<span class="col-title">${esc(col.title)}</span>` +
          `<span class="col-count" data-id="${col.id}-count">${col.cardIds.length}</span>` +
          `<span class="col-grip">${ICON.grip}</span>` +
        `</div>` +
        `<div class="col-list" data-id="${col.id}-list">${col.cardIds.map((id) => cardHTML(id, col)).join("")}</div>` +
      `</div>`).join("");
  }

  /* ---------- Drawer ---------- */
  function renderDrawer() {
    const id = ui.drawerCardId;
    if (!id || !S.cards[id]) return;
    const c = S.cards[id];
    const col = colOf(id);
    const m = S.members[c.assignee];
    const doneCount = c.checklist.filter((i) => i.done).length;
    const pct = c.checklist.length ? Math.round((doneCount / c.checklist.length) * 100) : 0;

    $("drawer-status").innerHTML = `${esc(S.board.title)}<span class="bh-sep">/</span>${esc(col.title)}`;
    $("drawer-body").innerHTML =
      `<h2 class="drawer-title" data-id="drawer-title">${esc(c.title)}</h2>` +
      `<dl class="meta" data-id="drawer-meta">` +
        `<dt>Status</dt><dd><span class="col-icon${col.icon === "done" ? " is-done" : ""}">${ICON[col.icon]}</span>${esc(col.title)}</dd>` +
        `<dt>Assignee</dt><dd>${avatar(c.assignee, "sm")}${esc(m.name)}</dd>` +
        `<dt>Tag</dt><dd>${tagChip(c.tag)}</dd>` +
        `<dt>Due</dt><dd>${ICON.calendar}${fmtDate(c.due)}</dd>` +
      `</dl>` +
      `<section data-id="drawer-description"><h3 class="section-label">Description</h3><p class="desc">${esc(c.description)}</p></section>` +
      `<section data-id="drawer-checklist"><h3 class="section-label"><span>Checklist</span><span data-id="checklist-progress">${doneCount}/${c.checklist.length}</span></h3>` +
        `<div class="progress"><span style="width:${pct}%"></span></div>` +
        `<ul class="checklist">${c.checklist.map((item, i) =>
          `<li class="check-item${item.done ? " is-done" : ""}" data-id="checklist-item-${i + 1}" data-index="${i}" role="checkbox" aria-checked="${item.done}" tabindex="0">` +
          `<span class="check-box">${ICON.check}</span><span class="check-text">${esc(item.text)}</span></li>`).join("")}</ul>` +
      `</section>` +
      `<section data-id="drawer-comments"><h3 class="section-label">Comments</h3><div class="comments">${(c.comments || []).map((cm, i) =>
        `<div class="comment" data-id="comment-${i + 1}">${avatar(cm.author)}<div class="comment-body">` +
        `<div class="comment-head"><span class="comment-name">${esc(S.members[cm.author].name)}</span><span class="comment-time">${esc(cm.time)}</span></div>` +
        `<p class="comment-text">${esc(cm.text)}</p></div></div>`).join("")}</div></section>`;
  }

  function openDrawer(id) {
    if (!S.cards[id]) return;
    ui.drawerCardId = id;
    renderDrawer();
    body.classList.add("is-drawer-open");
    $("drawer").setAttribute("aria-hidden", "false");
  }
  function closeDrawer() {
    ui.drawerCardId = null;
    body.classList.remove("is-drawer-open");
    $("drawer").setAttribute("aria-hidden", "true");
  }

  /* ---------- Modal ---------- */
  function renderModalOptions() {
    $("modal-tag-select").innerHTML = S.tags.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join("");
    $("modal-assignee-select").innerHTML = Object.entries(S.members).map(([k, m]) => `<option value="${k}">${esc(m.name)}</option>`).join("");
  }
  function openModal() {
    ui.modalOpen = true;
    $("modal-new").reset();
    body.classList.add("is-modal-open");
    $("modal-title-input").focus({ preventScroll: true });
  }
  function closeModal() {
    ui.modalOpen = false;
    body.classList.remove("is-modal-open");
    $("modal-title-input").blur();
  }
  function submitModal(e) {
    e.preventDefault();
    const form = $("modal-new");
    const title = form.title.value.trim();
    if (!title) { form.title.focus(); return; }
    const next = Math.max(...Object.keys(S.cards).map((k) => Number(k.split("-")[1]))) + 1;
    const id = `card-${next}`;
    S.cards[id] = {
      title,
      tag: form.tag.value,
      assignee: form.assignee.value,
      due: S.copy.newTaskDue,
      description: S.copy.newTaskDescription,
      checklist: S.copy.newTaskChecklist.map((text) => ({ text, done: false })),
      comments: [],
    };
    const col = colById(S.copy.newTaskColumn);
    col.cardIds.unshift(id);
    closeModal();
    render();
    showToast(fill(S.copy.toastAdded, { column: col.title }));
  }

  /* ---------- Toast ---------- */
  function showToast(text) {
    const t = $("toast");
    $("toast-icon").innerHTML = ICON.check;
    $("toast-text").textContent = text;
    clearTimeout(toastTimer);
    t.classList.remove("is-visible");
    void t.offsetWidth; // restart the slide-up
    t.classList.add("is-visible");
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), tokenMs("--toast-hide-ms"));
  }

  /* ---------- State mutations ---------- */
  function moveCard(id, toColId, index) {
    const from = colOf(id);
    const to = colById(toColId);
    const fromIndex = from.cardIds.indexOf(id);
    from.cardIds.splice(fromIndex, 1);
    to.cardIds.splice(index, 0, id);
    const changed = from !== to || fromIndex !== index;
    if (changed) showToast(fill(from === to ? S.copy.toastReordered : S.copy.toastMoved, { column: to.title }));
  }
  function moveColumn(id, index) {
    const from = S.columns.findIndex((c) => c.id === id);
    const [col] = S.columns.splice(from, 1);
    S.columns.splice(index, 0, col);
  }

  /* ---------- Drag and drop ---------- */
  function setGhost(e, el, cls) {
    const r = el.getBoundingClientRect();
    const layer = document.createElement("div");
    layer.className = "drag-ghost-layer";
    const clone = el.cloneNode(true);
    clone.removeAttribute("data-id");
    clone.querySelectorAll("[data-id]").forEach((n) => n.removeAttribute("data-id"));
    clone.classList.add(cls);
    clone.style.width = `${r.width}px`;
    clone.style.height = `${r.height}px`;
    layer.appendChild(clone);
    body.appendChild(layer);
    e.dataTransfer.setDragImage(clone, e.clientX - r.left, e.clientY - r.top);
    setTimeout(() => layer.remove(), 0);
  }

  function onDragStart(e) {
    const card = e.target.closest && e.target.closest(".card");
    const header = e.target.closest && e.target.closest(".col-header");
    if (!card && !header) return;
    e.dataTransfer.effectAllowed = "move";

    if (card) {
      const ph = document.createElement("div");
      ph.className = "drop-placeholder";
      ph.dataset.id = "drop-placeholder";
      ph.style.height = `${card.offsetHeight}px`;
      drag = { type: "card", id: card.dataset.cardId, el: card, placeholder: ph, dropped: false };
      e.dataTransfer.setData("text/plain", drag.id);
      setGhost(e, card, "is-dragging");
      setTimeout(() => { card.after(ph); card.classList.add("is-drag-source"); }, 0);
    } else {
      const column = header.closest(".column");
      const ph = document.createElement("div");
      ph.className = "col-placeholder";
      ph.dataset.id = "col-placeholder";
      drag = { type: "column", id: column.dataset.colId, el: column, placeholder: ph, dropped: false };
      e.dataTransfer.setData("text/plain", drag.id);
      setGhost(e, column, "col-drag-ghost");
      setTimeout(() => { column.before(ph); column.classList.add("is-col-source"); }, 0);
    }
    body.classList.add("is-dragging");
  }

  function onDragOver(e) {
    if (!drag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const ph = drag.placeholder;

    if (drag.type === "card") {
      const column = e.target.closest && e.target.closest(".column");
      if (!column) return;
      const list = column.querySelector(".col-list");
      const cards = [...list.querySelectorAll(".card:not(.is-drag-source)")];
      const before = cards.find((c) => { const r = c.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
      if (before) { if (ph.nextElementSibling !== before) list.insertBefore(ph, before); }
      else if (list.lastElementChild !== ph) list.appendChild(ph);
    } else {
      const board = $("board");
      const cols = [...board.querySelectorAll(".column:not(.is-col-source)")];
      const before = cols.find((c) => { const r = c.getBoundingClientRect(); return e.clientX < r.left + r.width / 2; });
      if (before) { if (ph.nextElementSibling !== before) board.insertBefore(ph, before); }
      else if (board.lastElementChild !== ph) board.appendChild(ph);
    }
  }

  function onDrop(e) {
    if (!drag) return;
    e.preventDefault();
    const ph = drag.placeholder;
    if (!ph.parentElement) return;

    if (drag.type === "card") {
      const list = ph.parentElement;
      let index = 0;
      for (const n of list.children) {
        if (n === ph) break;
        if (n.classList.contains("card") && !n.classList.contains("is-drag-source")) index++;
      }
      moveCard(drag.id, list.closest(".column").dataset.colId, index);
    } else {
      let index = 0;
      for (const n of $("board").children) {
        if (n === ph) break;
        if (n.classList.contains("column") && !n.classList.contains("is-col-source")) index++;
      }
      moveColumn(drag.id, index);
    }
    drag.dropped = true;
  }

  function onDragEnd() {
    if (!drag) return;
    drag.placeholder.remove();
    drag = null;
    body.classList.remove("is-dragging");
    render();
  }

  /* ---------- Render ---------- */
  function render() {
    renderHeader();
    renderBoard();
    if (ui.drawerCardId) renderDrawer();
  }

  /* ---------- Events ---------- */
  function bind() {
    const board = $("board");
    board.addEventListener("dragstart", onDragStart);
    board.addEventListener("dragover", onDragOver);
    board.addEventListener("drop", onDrop);
    board.addEventListener("dragend", onDragEnd);

    board.addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      if (card) openDrawer(card.dataset.cardId);
    });
    board.addEventListener("keydown", (e) => {
      const card = e.target.closest(".card");
      if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDrawer(card.dataset.cardId); }
    });

    $("board-header").addEventListener("click", (e) => {
      if (e.target.closest('[data-id="btn-new-task"]')) openModal();
    });

    $("sidebar-toggle").addEventListener("click", () => toggleSidebar());

    $("drawer-close").innerHTML = ICON.close;
    $("drawer-close").addEventListener("click", closeDrawer);
    $("drawer-scrim").addEventListener("click", closeDrawer);
    $("drawer-body").addEventListener("click", (e) => {
      const item = e.target.closest(".check-item");
      if (!item) return;
      const entry = S.cards[ui.drawerCardId].checklist[Number(item.dataset.index)];
      entry.done = !entry.done;
      renderDrawer();
    });

    $("modal-close").innerHTML = ICON.close;
    $("modal-close").addEventListener("click", closeModal);
    $("modal-cancel").addEventListener("click", closeModal);
    $("modal-overlay").addEventListener("mousedown", (e) => { if (e.target === e.currentTarget) closeModal(); });
    $("modal-new").addEventListener("submit", submitModal);

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (ui.modalOpen) closeModal();
      else if (ui.drawerCardId) closeDrawer();
    });
  }

  /* ---------- URL states ---------- */
  function applyUrlState() {
    const p = new URLSearchParams(location.search);
    const state = p.get("state");
    if (state === "drawer-open") {
      const raw = p.get("card") || "";
      openDrawer(raw.startsWith("card-") ? raw : `card-${raw}`);
    } else if (state === "modal-open") {
      openModal();
    }
    if (p.get("sidebar") === "collapsed") toggleSidebar(true);
  }

  /* ---------- Boot ---------- */
  renderSidebar();
  renderModalOptions();
  render();
  bind();
  applyUrlState();
  // Allow transitions only after the initial (possibly URL-driven) state has painted.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("is-instant")));
})();
