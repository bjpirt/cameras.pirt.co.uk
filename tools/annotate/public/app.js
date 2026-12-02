// Photo annotation editor: page outline, photo with the site's own overlay,
// mark inspector, undo, saving, and importing raw photos into a page.

import { renderOverlay, renderKey } from "/lib/overlay.js";
import { createCanvas } from "/canvas.js";

const $ = (selector) => document.querySelector(selector);
const esc = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fileUrl = (file) => `/files/${file.split("/").map(encodeURIComponent).join("/")}`;
const thumbUrl = (file) => `/api/thumb?file=${encodeURIComponent(file)}`;

// Whether new marks get a number badge; remembered between sessions.
function readNumbering() {
  try {
    return localStorage.getItem("annotate.numbering") !== "off";
  } catch {
    return true;
  }
}

const state = {
  pages: [],
  outline: null, // { path, title, items }
  photo: null, // the outline item for the open photo
  data: null, // the sidecar being edited
  selected: null,
  tool: "select",
  numbering: readNumbering(),
  preview: "fit",
  undo: [],
  redo: [],
  saved: "",
  before: null,
};

// --- API ------------------------------------------------------------------

async function api(url, options = {}) {
  const init = { ...options };
  if (options.body !== undefined) {
    init.body = JSON.stringify(options.body);
    init.headers = { "Content-Type": "application/json" };
  }
  const response = await fetch(url, init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || `${response.status} ${response.statusText}`);
    error.status = response.status;
    throw error;
  }
  return body;
}

let statusTimer;
function status(message, kind = "") {
  const node = $("#status");
  node.textContent = message;
  node.className = kind;
  clearTimeout(statusTimer);
  if (kind === "ok") statusTimer = setTimeout(() => (node.textContent = ""), 4000);
}

// --- Editing state --------------------------------------------------------

const snapshot = () => JSON.stringify(state.data);
const isDirty = () => state.data != null && snapshot() !== state.saved;

const store = {
  get data() {
    return state.data;
  },
  get selected() {
    return state.selected;
  },
  get tool() {
    return state.tool;
  },
  get numbering() {
    return state.numbering;
  },
  nextNumber() {
    return state.data.annotations.reduce((max, mark) => Math.max(max, mark.n || 0), 0) + 1;
  },
  select(index, { quiet = false } = {}) {
    state.selected = index;
    canvas.render();
    markRowSelection();
    if (!quiet && index != null) $(`.mark-row[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  },
  begin() {
    if (state.before == null) state.before = snapshot();
  },
  changed() {
    renderPhotoLayers();
    updateDirty();
  },
  end({ created } = {}) {
    if (state.before != null && state.before !== snapshot()) {
      state.undo.push(state.before);
      state.redo = [];
    }
    state.before = null;
    renderAll();
    // Select the new mark but leave focus on the photo, so tool keys keep working.
    if (created != null) store.select(created);
  },
  cancel() {
    if (state.before != null) state.data = JSON.parse(state.before);
    state.before = null;
    renderAll();
  },
};

const canvas = createCanvas($("#edit-layer"), store);

function undo() {
  if (!state.undo.length) return;
  state.redo.push(snapshot());
  state.data = JSON.parse(state.undo.pop());
  clampSelection();
  renderAll();
}

function redo() {
  if (!state.redo.length) return;
  state.undo.push(snapshot());
  state.data = JSON.parse(state.redo.pop());
  clampSelection();
  renderAll();
}

function clampSelection() {
  if (state.selected != null && state.selected >= state.data.annotations.length) state.selected = null;
}

// Wraps a change to the marks in one undo step.
function edit(fn) {
  store.begin();
  fn();
  store.end();
}

// --- Rendering ------------------------------------------------------------

function renderPhotoLayers() {
  if (!state.data) return;
  $("#overlay-host").innerHTML = renderOverlay(state.data);
  canvas.render();
  const caption = state.photo?.caption ? `<span class="photo-caption">${esc(state.photo.caption)}</span>` : "";
  $("#key-preview").innerHTML = caption + renderKey(state.data);
}

function updateDirty() {
  $("#dirty").hidden = !isDirty();
  $("#undo").disabled = !state.undo.length;
  $("#redo").disabled = !state.redo.length;
  $("#save").disabled = !state.data;
}

function renderAll() {
  renderPhotoLayers();
  renderMarks();
  updateDirty();
  for (const button of document.querySelectorAll("[data-tool]")) button.setAttribute("aria-pressed", String(button.dataset.tool === state.tool));
  for (const button of document.querySelectorAll("[data-preview]")) button.setAttribute("aria-pressed", String(button.dataset.preview === state.preview));
  $("#numbering").setAttribute("aria-pressed", String(state.numbering));
}

function renderMarks() {
  const list = $("#marks");
  const marks = state.data?.annotations || [];
  $("#marks-empty").hidden = marks.length > 0;
  list.innerHTML = marks
    .map(
      (mark, index) => `
    <li class="mark-row" data-index="${index}">
      <input class="n" type="number" min="1" step="1" value="${mark.n ?? ""}" placeholder="–" aria-label="Number" title="Leave empty for no number badge">
      <span class="type">${esc({ circle: "Circle", arrow: "Arrow", rect: "Box" }[mark.type])}</span>
      <label class="warn"><input type="checkbox" class="warning" ${mark.style === "warning" ? "checked" : ""}> Warning</label>
      <textarea rows="2" placeholder="${mark.n != null ? "Label for the key" : "Label (only shown in the key with a number)"}" aria-label="Label">${esc(mark.label || "")}</textarea>
      <div class="row-buttons">
        <button type="button" data-act="up" title="Move up" ${index === 0 ? "disabled" : ""}>↑</button>
        <button type="button" data-act="down" title="Move down" ${index === marks.length - 1 ? "disabled" : ""}>↓</button>
        <button type="button" data-act="delete" title="Delete mark">Delete</button>
      </div>
    </li>`,
    )
    .join("");
  markRowSelection();
}

function markRowSelection() {
  for (const row of document.querySelectorAll(".mark-row")) row.classList.toggle("selected", Number(row.dataset.index) === state.selected);
}

const marksList = $("#marks");
marksList.addEventListener("pointerdown", (event) => {
  const row = event.target.closest(".mark-row");
  if (row && Number(row.dataset.index) !== state.selected) store.select(Number(row.dataset.index), { quiet: true });
});
marksList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-act]");
  if (!button) return;
  const index = Number(button.closest(".mark-row").dataset.index);
  const marks = state.data.annotations;
  if (button.dataset.act === "delete") {
    edit(() => marks.splice(index, 1));
    state.selected = null;
    renderAll();
  } else {
    const to = button.dataset.act === "up" ? index - 1 : index + 1;
    edit(() => marks.splice(to, 0, ...marks.splice(index, 1)));
    store.select(to);
  }
});
marksList.addEventListener("change", (event) => {
  const row = event.target.closest(".mark-row");
  if (!row) return;
  const mark = state.data.annotations[Number(row.dataset.index)];
  if (event.target.matches(".n")) {
    const value = Number.parseInt(event.target.value, 10);
    edit(() => {
      if (value >= 1) mark.n = value;
      else delete mark.n;
    });
  } else if (event.target.matches(".warning")) {
    edit(() => {
      if (event.target.checked) mark.style = "warning";
      else delete mark.style;
    });
  } else if (event.target.matches("textarea")) {
    store.end();
  }
});
// Typing a label updates the key straight away; the undo step is recorded when the field loses focus.
marksList.addEventListener("focusin", (event) => {
  if (event.target.matches("textarea")) store.begin();
});
marksList.addEventListener("input", (event) => {
  if (!event.target.matches("textarea")) return;
  const mark = state.data.annotations[Number(event.target.closest(".mark-row").dataset.index)];
  mark.label = event.target.value;
  store.changed();
});
marksList.addEventListener("focusout", (event) => {
  if (event.target.matches("textarea") && state.before != null) {
    if (state.before !== snapshot()) {
      state.undo.push(state.before);
      state.redo = [];
    }
    state.before = null;
    updateDirty();
  }
});

$("#renumber").addEventListener("click", () => {
  if (!state.data) return;
  // Unnumbered marks stay unnumbered; the rest are numbered 1, 2, 3… in list order.
  let next = 1;
  edit(() => state.data.annotations.forEach((mark) => {
    if (mark.n != null) mark.n = next++;
  }));
});

// --- Pages and outline ----------------------------------------------------

async function loadPages() {
  state.pages = await api("/api/pages");
  renderPageSelect();
}

function renderPageSelect() {
  const filter = $("#page-filter").value.trim().toLowerCase();
  const select = $("#page-select");
  const pages = state.pages.filter((page) => !filter || `${page.title} ${page.path}`.toLowerCase().includes(filter));
  select.innerHTML =
    `<option value="">Choose a page…</option>` +
    pages
      .map((page) => {
        const counts = [page.photos && `${page.photos} photo${page.photos === 1 ? "" : "s"}`, page.placeholders && `${page.placeholders} to take`].filter(Boolean).join(", ");
        const label = `${page.path.replace(/^content\//, "").replace(/\.md$/, "")}${counts ? `  (${counts})` : ""}`;
        return `<option value="${esc(page.path)}" ${state.outline?.path === page.path ? "selected" : ""}>${esc(label)}</option>`;
      })
      .join("");
}

$("#page-filter").addEventListener("input", renderPageSelect);
$("#page-select").addEventListener("change", async (event) => {
  if (!event.target.value) return;
  if (!(await confirmDiscard())) {
    renderPageSelect();
    return;
  }
  closePhoto();
  await openPage(event.target.value);
});

async function openPage(pagePath) {
  state.outline = await api(`/api/page?path=${encodeURIComponent(pagePath)}`);
  localStorage.setItem("annotate.page", pagePath);
  history.replaceState(null, "", `?page=${encodeURIComponent(pagePath)}`);
  renderOutline();
  renderPageSelect();
}

async function reloadOutline() {
  if (!state.outline) return;
  state.outline = await api(`/api/page?path=${encodeURIComponent(state.outline.path)}`);
  if (state.photo) {
    // Line numbers may have moved; find the open photo again by its file.
    const again = state.outline.items.find((item) => item.kind === "photo" && item.file === state.photo.file);
    if (again) state.photo = again;
  }
  renderOutline();
  if (state.photo) fillPhotoFields();
}

function renderOutline() {
  const node = $("#outline");
  const outline = state.outline;
  if (!outline) {
    node.innerHTML = `<p class="empty">No page chosen.</p>`;
    return;
  }
  const parts = [`<h2 class="outline-title">${esc(outline.title)}</h2>`];
  outline.items.forEach((item, index) => {
    if (item.kind === "heading") {
      if (item.level > 1) parts.push(`<div class="outline-heading level-${item.level}">${esc(item.text)}</div>`);
    } else if (item.kind === "photo") {
      const current = state.photo?.file === item.file ? " current" : "";
      const missing = item.exists ? "" : ` <span class="outline-missing">(file missing)</span>`;
      parts.push(
        `<button type="button" class="outline-item outline-photo${current}" data-index="${index}" ${item.exists ? "" : "disabled"}>` +
          `${item.exists ? `<img src="${thumbUrl(item.file)}" alt="" loading="lazy">` : ""}` +
          `<span class="text">${esc(item.caption || item.alt)}${missing}</span>` +
          `<span class="count" title="Marks">${item.marks ? `${item.marks} ●` : "○"}</span></button>`,
      );
    } else {
      parts.push(
        `<button type="button" class="outline-item outline-placeholder" data-index="${index}" title="Import a photo for this placeholder">` +
          `<span class="tag">To take</span><span class="text">${esc(item.description)}</span></button>`,
      );
    }
  });
  parts.push(`<button type="button" class="secondary" id="add-at-end">Add a photo at the end…</button>`);
  node.innerHTML = parts.join("");
}

$("#outline").addEventListener("click", async (event) => {
  if (event.target.closest("#add-at-end")) {
    openImport({ mode: "end" });
    return;
  }
  const button = event.target.closest(".outline-item");
  if (!button) return;
  const item = state.outline.items[Number(button.dataset.index)];
  if (item.kind === "photo") await openPhoto(item);
  else openImport({ mode: "placeholder", item });
});

// --- Photo ----------------------------------------------------------------

async function confirmDiscard() {
  return !isDirty() || confirm("Discard the unsaved changes to this photo's marks?");
}

function closePhoto() {
  state.photo = null;
  state.data = null;
  state.selected = null;
  state.undo = [];
  state.redo = [];
  $("#frame").hidden = true;
  $("#empty").hidden = false;
  $("#inspector").hidden = true;
  $("#inspector-empty").hidden = false;
  $("#key-preview").innerHTML = "";
  $("#overlay-host").innerHTML = "";
  canvas.render();
  updateDirty();
}

async function openPhoto(item) {
  if (state.photo?.file !== item.file && !(await confirmDiscard())) return;
  const { data } = await api(`/api/annotations?photo=${encodeURIComponent(item.file)}`);
  state.photo = item;
  state.data = data;
  state.saved = snapshot();
  state.selected = null;
  state.undo = [];
  state.redo = [];
  const img = $("#photo");
  img.src = fileUrl(item.file);
  img.alt = item.alt;
  $("#frame").style.setProperty("--ratio", `${data.width / data.height}`);
  $("#frame").hidden = false;
  $("#empty").hidden = true;
  $("#inspector").hidden = false;
  $("#inspector-empty").hidden = true;
  fillPhotoFields();
  renderOutline();
  renderAll();
}

function fillPhotoFields() {
  $("#file-name").textContent = state.photo.file.replace(/^content\//, "");
  $("#alt").value = state.photo.alt;
  $("#caption").value = state.photo.caption;
}

async function save() {
  if (!state.data) return;
  try {
    const result = await api(`/api/annotations?photo=${encodeURIComponent(state.photo.file)}`, { method: "PUT", body: state.data });
    state.data = result.data;
    state.saved = snapshot();
    state.photo.marks = state.data.annotations.length;
    renderAll();
    renderOutline();
    status("Saved", "ok");
  } catch (error) {
    status(`Not saved: ${error.message}`, "error");
  }
}

// Alt text and caption live in the page's Markdown, so they save straight away.
async function saveImageText() {
  const alt = $("#alt").value.trim();
  const caption = $("#caption").value.trim();
  if (!state.photo || (alt === state.photo.alt && caption === state.photo.caption)) return;
  if (!alt) {
    status("Alt text can't be empty", "error");
    $("#alt").value = state.photo.alt;
    return;
  }
  try {
    const result = await api("/api/image-text", {
      method: "PUT",
      body: { page: state.outline.path, line: state.photo.line, expect: state.photo.raw, alt, caption },
    });
    Object.assign(state.photo, { alt, caption, raw: result.raw });
    renderOutline();
    renderPhotoLayers();
    status("Page updated", "ok");
  } catch (error) {
    if (error.status === 409) {
      status("The page changed in another editor; reloaded it. Try again.", "error");
      await reloadOutline();
    } else status(`Not saved: ${error.message}`, "error");
  }
}
$("#alt").addEventListener("change", saveImageText);
$("#caption").addEventListener("change", saveImageText);

$("#insert-after").addEventListener("click", () => {
  if (state.photo) openImport({ mode: "after", item: state.photo });
});

// --- Toolbar and keys -----------------------------------------------------

function setTool(tool) {
  state.tool = tool;
  renderAll();
}

function toggleNumbering() {
  state.numbering = !state.numbering;
  try {
    localStorage.setItem("annotate.numbering", state.numbering ? "on" : "off");
  } catch {}
  renderAll();
}
$("#numbering").addEventListener("click", toggleNumbering);

$("#tools").addEventListener("click", (event) => {
  const button = event.target.closest("[data-tool]");
  if (button) setTool(button.dataset.tool);
});
$("#preview").addEventListener("click", (event) => {
  const button = event.target.closest("[data-preview]");
  if (!button) return;
  state.preview = button.dataset.preview;
  $("#frame").dataset.preview = state.preview;
  renderAll();
});
$("#undo").addEventListener("click", undo);
$("#redo").addEventListener("click", redo);
$("#save").addEventListener("click", save);

function nudge(dx, dy) {
  const mark = state.data.annotations[state.selected];
  edit(() => {
    if (mark.type === "arrow") {
      mark.from = [mark.from[0] + dx, mark.from[1] + dy];
      mark.to = [mark.to[0] + dx, mark.to[1] + dy];
    } else {
      mark.x += dx;
      mark.y += dy;
    }
    if (mark.badge) mark.badge = [mark.badge[0] + dx, mark.badge[1] + dy];
  });
}

window.addEventListener("keydown", (event) => {
  const mod = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  if (mod && key === "s") {
    event.preventDefault();
    if (document.activeElement?.matches("#alt, #caption")) document.activeElement.blur();
    save();
    return;
  }
  if ($("#import-dialog").open) return;
  if (event.target.closest("input, textarea, select")) return;
  if (mod && key === "z") {
    event.preventDefault();
    if (event.shiftKey) redo();
    else undo();
    return;
  }
  if (mod && key === "y") {
    event.preventDefault();
    redo();
    return;
  }
  if (mod || event.altKey || !state.data) return;
  const tools = { v: "select", c: "circle", a: "arrow", b: "rect" };
  if (tools[key]) {
    setTool(tools[key]);
    return;
  }
  if (key === "n") {
    toggleNumbering();
    return;
  }
  if (key === "escape") {
    state.selected = null;
    setTool("select");
    return;
  }
  if (state.selected == null) return;
  if (key === "delete" || key === "backspace") {
    event.preventDefault();
    const index = state.selected;
    edit(() => state.data.annotations.splice(index, 1));
    state.selected = null;
    renderAll();
    return;
  }
  const step = event.shiftKey ? 10 : 1;
  const moves = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
  if (moves[key]) {
    event.preventDefault();
    nudge(...moves[key]);
  }
});

window.addEventListener("beforeunload", (event) => {
  if (isDirty()) event.preventDefault();
});

// --- Importing ------------------------------------------------------------

const dialog = $("#import-dialog");
let importContext = null;
let rawList = null;
let chosenRaw = null;

const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

async function openImport(context) {
  if (!state.outline) return;
  importContext = context;
  chosenRaw = null;
  const description = context.mode === "placeholder" ? context.item.description : "";
  $("#import-context").textContent =
    context.mode === "placeholder"
      ? `Replaces the placeholder: “${description}”`
      : context.mode === "after"
        ? "Inserted after the open photo."
        : "Added at the end of the page.";
  const text = description ? capitalise(description.replace(/\.$/, "")) : "";
  $("#import-alt").value = text ? `${text}.` : "";
  $("#import-caption").value = text;
  $("#raw-preview").hidden = true;
  const { name } = await api(`/api/suggest-name?page=${encodeURIComponent(state.outline.path)}&description=${encodeURIComponent(description)}`);
  $("#import-name").value = name;
  dialog.showModal();
  rawList = await api("/api/raw");
  renderRawGrid();
  // Start at the first unused photo, which is usually the next one in shooting order.
  const firstUnused = rawList.findIndex((raw) => !raw.used);
  if (firstUnused >= 0) $(`.raw[data-index="${firstUnused}"]`)?.scrollIntoView({ block: "center" });
}

function renderRawGrid() {
  let folder = null;
  const parts = [];
  rawList.forEach((raw, index) => {
    if (raw.folder !== folder) {
      folder = raw.folder;
      parts.push(`<div class="raw-folder">${esc(folder.replace(/^raw-images\/?/, "") || "raw-images")}</div>`);
    }
    parts.push(
      `<button type="button" class="raw${raw.used ? " used" : ""}" role="option" aria-selected="${chosenRaw === raw.file}" data-index="${index}" title="${raw.used ? "Already used on a page" : ""}">` +
        `<img src="${thumbUrl(raw.file)}" alt="" loading="lazy"><span>${esc(raw.name)}${raw.used ? " · used" : ""}</span></button>`,
    );
  });
  $("#raw-grid").innerHTML = parts.join("") || `<p class="empty">No photos in raw-images/.</p>`;
}

$("#raw-grid").addEventListener("click", (event) => {
  const button = event.target.closest(".raw");
  if (!button) return;
  chosenRaw = rawList[Number(button.dataset.index)].file;
  for (const node of document.querySelectorAll(".raw")) node.setAttribute("aria-selected", String(node === button));
  const preview = $("#raw-preview");
  preview.src = thumbUrl(chosenRaw);
  preview.hidden = false;
});

$("#import-close").addEventListener("click", () => dialog.close());

$("#import-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!chosenRaw) {
    status("Choose a raw photo first", "error");
    return;
  }
  const name = $("#import-name").value.trim();
  const body = {
    raw: chosenRaw,
    page: state.outline.path,
    name,
    alt: $("#import-alt").value.trim(),
    caption: $("#import-caption").value.trim(),
  };
  if (importContext.mode === "placeholder") Object.assign(body, { placeholderLine: importContext.item.line, expect: importContext.item.raw });
  if (importContext.mode === "after") Object.assign(body, { afterLine: importContext.item.line, expect: importContext.item.raw });
  $("#import-go").disabled = true;
  try {
    const result = await api("/api/import", { method: "POST", body });
    dialog.close();
    status(`Imported ${result.file.split("/").pop()} (${Math.round(result.size / 1024)} KB)`, "ok");
    await reloadOutline();
    const item = state.outline.items.find((entry) => entry.kind === "photo" && entry.file === result.file);
    if (item && (await confirmDiscard())) await openPhoto(item);
    loadPages();
  } catch (error) {
    if (error.status === 409 && /changed|no longer/.test(error.message)) {
      dialog.close();
      status("The page changed in another editor; reloaded it. Try again.", "error");
      await reloadOutline();
    } else status(`Not imported: ${error.message}`, "error");
  } finally {
    $("#import-go").disabled = false;
  }
});

// --- Start ----------------------------------------------------------------

(async () => {
  try {
    await loadPages();
    const wanted = new URLSearchParams(location.search).get("page") || localStorage.getItem("annotate.page");
    if (wanted && state.pages.some((page) => page.path === wanted)) await openPage(wanted);
    else renderOutline();
    renderAll();
  } catch (error) {
    status(`Couldn't load: ${error.message}`, "error");
  }
})();
