import {
  parseBrief,
  normalizeChrome,
  indexFromHtml,
  filesForCodes,
  assembleSite,
  assembleEmails,
  resolveStyle,
  resolvePlatform,
  splitBriefPages,
  mergePageIntoBrief,
  loadDraft,
  saveDraft,
  draftHasContent,
  SITE_CSS
} from "./koya-core.mjs";
import {
  applyContentToHtml,
  applyHeroHeights,
  remapContentKey,
  HERO_HEIGHTS
} from "./content.mjs";

const ROOT = "../";
const MODE = document.body.getAttribute("data-builder") || "site";

const SAMPLE_SITE = `Home: HER-03, FEA-01, SOC-03, CTA-01
About: CON-01, TEM-02
Contact: FRM-01
`;

const SAMPLE_EMAIL = `Welcome: EHR-01, ECN-01, ECT-01
Promo: EHR-03, EPR-02, ECT-02
Cart: EHR-08, EPR-04, ECT-01
`;

const EXAMPLES = {
  web: [
    { name: "Home", codes: ["HER-03", "FEA-01", "SOC-03", "CTA-01"], blurb: "Hero, features, proof, CTA" },
    { name: "About", codes: ["CON-01", "TEM-02"], blurb: "Story + team" },
    { name: "Pricing", codes: ["HER-12", "PRC-02", "PRC-06", "CTA-03"], blurb: "Plans, FAQ, card CTA" },
    { name: "Contact", codes: ["FRM-01"], blurb: "Two-column form" },
    { name: "Shop", codes: ["SHP-01", "SHP-06", "CTA-01"], blurb: "Grid, collection, band" }
  ],
  email: [
    { name: "Welcome", codes: ["EHR-01", "ECN-01", "ECT-01"], blurb: "Hero, note, button" },
    { name: "Promo", codes: ["EHR-03", "EPR-02", "ECT-02"], blurb: "Offer + two products" },
    { name: "Cart", codes: ["EHR-08", "EPR-04", "ECT-01"], blurb: "Abandoned cart rows" },
    { name: "Newsletter", codes: ["EML-02"], blurb: "Assembled letter" },
    { name: "Order", codes: ["EML-05"], blurb: "Order confirmation" }
  ]
};

const briefEl = document.querySelector("[data-brief]");
const nameEl = document.querySelector("[data-name]");
const styleEl = document.querySelector("[data-site-style], select[data-style]");
const navEl = document.querySelector("[data-nav]");
const footerEl = document.querySelector("[data-footer]");
const dropEl = document.querySelector("[data-drop]");
const fileEl = document.querySelector("[data-file]");
const examplesEl = document.querySelector("[data-examples]");
const platformWrap = document.querySelector("[data-platform-wrap]");
const tabsEl = document.querySelector("[data-preview-tabs]");
const editsEl = document.querySelector("[data-preview-edits]");
const frameEl = document.querySelector("[data-preview-frame]");
const previewStatus = document.querySelector("[data-preview-status]");
const stageEl = document.querySelector("[data-preview-stage]");
const fullBtn = document.querySelector("[data-preview-full]");
const editsOpenBtn = document.querySelector("[data-edits-open]");
const editsDrawer = document.querySelector("[data-edits-drawer]");
const editsPageEl = document.querySelector("[data-edits-page]");
let dragFrom = -1;

const KIND = MODE === "email" ? "email" : "web";
let selectedPlatform = MODE === "email" ? "klaviyo" : null;
let persistReady = false;
let previewItems = [];
let previewIndex = 0;
let previewTimer = 0;
let previewToken = 0;

function toast(msg) {
  var el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { el.classList.remove("show"); }, 1800);
}

function parsedFromUi() {
  const raw = normalizeChrome(parseBrief(briefEl.value || ""));
  const { sitePages, emailPages } = splitBriefPages(raw);
  if (nameEl && nameEl.value.trim()) raw.name = nameEl.value.trim();
  if (MODE === "site") {
    if (styleEl && styleEl.value) raw.style = styleEl.value;
    if (navEl && navEl.value) raw.nav = navEl.value;
    if (footerEl && footerEl.value) raw.footer = footerEl.value;
    raw.pages = sitePages;
    raw.emailHeader = null;
    raw.emailFooter = null;
    raw.platform = null;
    raw.type = "site";
    raw.content = loadDraft(KIND).content || {};
  } else {
    if (navEl && navEl.value) raw.emailHeader = navEl.value;
    if (footerEl && footerEl.value) raw.emailFooter = footerEl.value;
    raw.pages = emailPages;
    raw.nav = null;
    raw.footer = null;
    raw.type = "email";
    raw.platform = selectedPlatform || raw.platform || "klaviyo";
  }
  return raw;
}

function formatPagesBrief(parsed) {
  const pages = parsed.pages || [];
  if (!pages.length) return "";
  return pages.map((p) => p.name + ": " + p.codes.join(", ")).join("\n") + "\n";
}

function persistDraft() {
  if (!persistReady || !briefEl) return;
  const parsed = parsedFromUi();
  const prev = loadDraft(KIND);
  saveDraft(KIND, Object.assign({}, prev, {
    name: parsed.name,
    style: parsed.style || prev.style,
    nav: parsed.nav || "",
    footer: parsed.footer || "",
    emailHeader: parsed.emailHeader || "",
    emailFooter: parsed.emailFooter || "",
    platform: parsed.platform || selectedPlatform || prev.platform,
    pages: parsed.pages || [],
    content: parsed.content || prev.content || {},
    heights: prev.heights || {},
    activePage: parsed.pages && parsed.pages[0] ? parsed.pages[0].name : prev.activePage
  }));
}

function paintPreviewStyle(styleId) {
  const style = resolveStyle(styleId);
  if (!style) return;
  const stamp = `data-style="${style.id}"`;
  previewItems = previewItems.map((item) => ({
    ...item,
    html: String(item.html || "").replace(/data-style="[^"]*"/, stamp)
  }));
  try {
    const doc = frameEl && frameEl.contentDocument;
    if (doc && doc.documentElement) doc.documentElement.setAttribute("data-style", style.id);
  } catch (e) {}
}

function syncParentStyle(codeOrId) {
  if (MODE !== "site") return null;
  const style = resolveStyle(codeOrId);
  if (!style) return null;
  if (styleEl && styleEl.value !== style.code) styleEl.value = style.code;
  document.documentElement.setAttribute("data-style", style.id);
  document.querySelectorAll("[data-set-style]").forEach((btn) => {
    btn.classList.toggle("is-on", btn.getAttribute("data-set-style") === style.id);
  });
  try { localStorage.setItem("koya-style", style.id); } catch (e) {}
  return style;
}

function applySiteStyle(codeOrId) {
  const style = syncParentStyle(codeOrId);
  if (!style) return;
  paintPreviewStyle(style.id);
  persistDraft();
  schedulePreview();
}

function draftContent() {
  return loadDraft(KIND).content || {};
}

function htmlWithContent(html, parsed) {
  const withCopy = applyContentToHtml(html, draftContent(), parsed && parsed.name);
  return applyHeroHeights(withCopy, loadDraft(KIND).heights || {});
}

function familyOf(code) {
  return String(code || "").split("-")[0];
}

function catalogFamily(prefix) {
  const list = (window.KOYA && window.KOYA.SECTIONS) || [];
  return list.filter((s) => familyOf(s.code) === prefix);
}

function isHeroCode(code) {
  return familyOf(code) === "HER";
}

function currentPage(parsed) {
  return (parsed.pages || [])[previewIndex] || parsed.pages[0] || null;
}

function chromeAndPageSlots(parsed) {
  const page = currentPage(parsed);
  if (!page) return [];
  const list = [];
  if (MODE === "site" && parsed.nav) {
    list.push({ kind: "nav", code: parsed.nav, iframe: parsed.nav !== "NAV-05" });
  }
  if (MODE === "email" && parsed.emailHeader) {
    list.push({ kind: "header", code: parsed.emailHeader, iframe: false });
  }
  page.codes.forEach((code, i) => {
    list.push({ kind: "page", i, code, iframe: MODE === "site" });
  });
  if (MODE === "site" && parsed.footer) list.push({ kind: "footer", code: parsed.footer, iframe: true });
  if (MODE === "email" && parsed.emailFooter) {
    list.push({ kind: "footer", code: parsed.emailFooter, iframe: false });
  }
  return list;
}

function dataCodeSlots(parsed) {
  return chromeAndPageSlots(parsed).filter((s) => s.iframe);
}

function applySwapTarget(parsed, from, to, target) {
  if (!target) return false;
  if (target.kind === "nav" && parsed.nav === from) {
    parsed.nav = to;
    return true;
  }
  if (target.kind === "header" && parsed.emailHeader === from) {
    parsed.emailHeader = to;
    return true;
  }
  if (target.kind === "footer") {
    if (MODE === "site" && parsed.footer === from) {
      parsed.footer = to;
      return true;
    }
    if (MODE === "email" && parsed.emailFooter === from) {
      parsed.emailFooter = to;
      return true;
    }
  }
  if (target.kind === "page") {
    const page = currentPage(parsed);
    if (page && page.codes[target.i] === from) {
      page.codes[target.i] = to;
      return true;
    }
  }
  return false;
}

function extractPackFromRoot(root) {
  if (!root) return { texts: [], images: [] };
  const images = [];
  const seen = new Set();
  function addImg(url) {
    const href = String(url || "").trim();
    if (!href || seen.has(href) || href.indexOf("data:") === 0) return;
    if (!/^https?:\/\//i.test(href)) return;
    seen.add(href);
    images.push(href);
  }
  root.querySelectorAll("img").forEach((img) => addImg(img.getAttribute("src") || img.src));
  root.querySelectorAll(".ph, [style*='background']").forEach((node) => {
    const style = node.getAttribute("style") || "";
    const m = style.match(/url\((['"]?)(https?:\/\/[^"')]+)\1\)/i);
    if (m) addImg(m[2]);
  });
  const texts = [];
  root.querySelectorAll("h1,h2,h3,h4,p,blockquote,figcaption,a.btn,button.btn").forEach((el) => {
    if (el.closest("aside.kms-edit")) return;
    if (el.closest(".nav-links, .f-links, .logo, .nav-mega")) return;
    const t = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (t.length >= 2 && t.length <= 280) texts.push(t);
  });
  return { texts, images };
}

function packFromIframe(slot) {
  try {
    const doc = frameEl && frameEl.contentDocument;
    if (!doc) return null;
    const blocks = doc.querySelectorAll("[data-code]");
    const block = typeof slot === "number" ? blocks[slot] : null;
    if (!block) return null;
    return extractPackFromRoot(block);
  } catch (err) {
    return null;
  }
}

function persistContentAndHeights(content, heights) {
  const prev = loadDraft(KIND);
  saveDraft(KIND, Object.assign({}, prev, {
    content: content || prev.content || {},
    heights: heights || prev.heights || {}
  }));
}

function swapSection(from, to, meta) {
  const src = String(from || "").toUpperCase();
  const dest = String(to || "").toUpperCase();
  if (!src || !dest || src === dest) return;
  if (familyOf(src) !== familyOf(dest)) {
    toast("Pick a section in the same family");
    return;
  }
  const parsed = parsedFromUi();
  const info = meta || {};
  let target = null;
  if (info.kind) target = { kind: info.kind, i: Number(info.i) };
  else if (typeof info.slot === "number") target = dataCodeSlots(parsed)[info.slot];
  if (!applySwapTarget(parsed, src, dest, target)) {
    toast("Could not find that section");
    return;
  }
  const prev = loadDraft(KIND);
  let slot = typeof info.slot === "number" ? info.slot : -1;
  if (slot < 0 && target) {
    slot = dataCodeSlots(parsed).findIndex((s) => {
      if (s.kind !== target.kind) return false;
      if (target.kind === "page") return s.i === target.i;
      return true;
    });
  }
  const live = slot >= 0 ? packFromIframe(slot) : null;
  const stored = (prev.content || {})[src] || {};
  const pack = {
    texts: (live && live.texts.length) ? live.texts : (stored.texts || []),
    images: (live && live.images.length) ? live.images : (stored.images || [])
  };
  const content = remapContentKey(prev.content || {}, src, dest);
  if (pack.texts.length || pack.images.length) content[dest] = pack;
  const heights = remapContentKey(prev.heights || {}, src, dest);
  persistContentAndHeights(content, heights);
  writeBrief(parsed);
  toast(src + " → " + dest);
}

function setEditsDrawer(on) {
  if (!editsDrawer) return;
  editsDrawer.hidden = !on;
  document.body.classList.toggle("edits-open", on);
  if (editsOpenBtn) editsOpenBtn.setAttribute("aria-expanded", on ? "true" : "false");
}

function movePageSection(from, to) {
  const parsed = parsedFromUi();
  const page = currentPage(parsed);
  if (!page) return;
  const codes = page.codes || [];
  if (from === to || from < 0 || to < 0 || from >= codes.length || to >= codes.length) return;
  const next = codes.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  page.codes = next;
  writeBrief(parsed);
  toast("Section order updated");
}

function setHeroHeight(code, size) {
  const key = String(code || "").toUpperCase();
  if (!key) return;
  const prev = loadDraft(KIND);
  const heights = Object.assign({}, prev.heights || {});
  if (!size || size === "default") delete heights[key];
  else heights[key] = size;
  persistContentAndHeights(prev.content || {}, heights);
  try {
    const doc = frameEl && frameEl.contentDocument;
    if (doc) {
      doc.querySelectorAll('[data-code="' + key + '"]').forEach((block) => {
        if (!size || size === "default") block.removeAttribute("data-hero-h");
        else block.setAttribute("data-hero-h", size);
      });
    }
  } catch (err) {}
  previewItems = previewItems.map((item) => ({
    ...item,
    html: applyHeroHeights(item.html, heights)
  }));
  renderPreviewEdits();
}

function editRowHtml(s, idx, total, heights) {
  const fam = catalogFamily(familyOf(s.code));
  const opts = (fam.length ? fam : [{ code: s.code, name: s.code }]).map((x) => (
    `<option value="${x.code}"${x.code === s.code ? " selected" : ""}>${x.code} · ${x.name}</option>`
  )).join("");
  const heightSel = isHeroCode(s.code)
    ? `<select class="preview-edit-h" data-edit-h="${s.code}" aria-label="Hero height">` +
      HERO_HEIGHTS.map((h) => {
        const cur = heights[s.code] || "default";
        return `<option value="${h.id}"${h.id === cur ? " selected" : ""}>${h.label}</option>`;
      }).join("") +
      "</select>"
    : "";
  const canReorder = s.kind === "page";
  const handle = canReorder
    ? `<button class="edits-handle" type="button" draggable="true" aria-label="Drag to reorder"><span></span><span></span><span></span></button>`
    : "";
  const move = canReorder
    ? `<div class="edits-move">` +
      `<button type="button" data-edit-up aria-label="Move up"${idx === 0 ? " disabled" : ""}>▲</button>` +
      `<button type="button" data-edit-down aria-label="Move down"${idx === total - 1 ? " disabled" : ""}>▼</button>` +
      `</div>`
    : "";
  return (
    `<div class="preview-edit-row" data-edit-kind="${s.kind}" data-edit-i="${s.i == null ? "" : s.i}">` +
    handle +
    `<span class="edits-code">${s.kind === "page" ? familyOf(s.code) : s.kind}</span>` +
    `<select data-edit-swap data-edit-from="${s.code}" data-edit-kind="${s.kind}" data-edit-i="${s.i == null ? "" : s.i}">${opts}</select>` +
    heightSel +
    move +
    `</div>`
  );
}

function renderPreviewEdits() {
  if (!editsEl) return;
  const parsed = parsedFromUi();
  const slots = chromeAndPageSlots(parsed);
  const page = currentPage(parsed);
  if (editsOpenBtn) editsOpenBtn.hidden = !slots.length;
  if (editsPageEl) {
    editsPageEl.textContent = page
      ? page.name + " — swap, reorder, or set hero height."
      : "Swap, reorder, or set hero height.";
  }
  if (!slots.length) {
    editsEl.innerHTML = "";
    setEditsDrawer(false);
    return;
  }
  const heights = loadDraft(KIND).heights || {};
  const nav = slots.filter((s) => s.kind === "nav" || s.kind === "header");
  const body = slots.filter((s) => s.kind === "page");
  const foot = slots.filter((s) => s.kind === "footer");
  const groups = [];
  if (nav.length) {
    groups.push(
      `<div class="edits-group"><p class="edits-group-label">${nav[0].kind === "header" ? "Header" : "Nav"}</p>` +
      nav.map((s) => editRowHtml(s, 0, 1, heights)).join("") +
      `</div>`
    );
  }
  if (body.length) {
    groups.push(
      `<div class="edits-group">` +
      `<p class="edits-group-label">${page ? page.name : "Page"} · drag to reorder</p>` +
      body.map((s, i) => editRowHtml(s, i, body.length, heights)).join("") +
      `</div>`
    );
  }
  if (foot.length) {
    groups.push(
      `<div class="edits-group"><p class="edits-group-label">Footer</p>` +
      foot.map((s) => editRowHtml(s, 0, 1, heights)).join("") +
      `</div>`
    );
  }
  editsEl.innerHTML = groups.join("");
}

const PREVIEW_EDIT_CSS = `[data-code]{position:relative}
aside.kms-edit{
  position:absolute;top:10px;right:10px;z-index:80;
  display:flex;gap:6px;align-items:center;
  opacity:0;pointer-events:none;
  background:rgba(22,21,19,.94);color:#f7f4ee;
  border-radius:10px;padding:6px 8px;
  box-shadow:0 10px 28px rgba(0,0,0,.22);
  font:12px/1.2 ui-sans-serif,system-ui,sans-serif;
  transition:opacity .15s ease;
}
[data-code]:hover>aside.kms-edit,
[data-code]:focus-within>aside.kms-edit,
aside.kms-edit:hover,aside.kms-edit:focus-within{
  opacity:1;pointer-events:auto;
}
aside.kms-edit select{
  font:inherit;color:inherit;background:#2a2824;
  border:1px solid #4a4640;border-radius:7px;padding:4px 8px;max-width:240px;
}
body.site [data-code]:has(.nav--overlay)>aside.kms-edit{
  position:fixed;top:12px;right:12px;
}
body.site [data-code]:hover{box-shadow:inset 3px 0 0 var(--accent)}
body.site [data-code]:has(.nav--overlay):hover{box-shadow:none}`;

function editorHook() {
  const catalog = ((window.KOYA && window.KOYA.SECTIONS) || []).map((s) => ({
    code: s.code,
    name: s.name
  }));
  return `<style>${PREVIEW_EDIT_CSS}</style>
<script>
(function () {
  var CATALOG = ${JSON.stringify(catalog)};
  var HEIGHTS = ${JSON.stringify(HERO_HEIGHTS)};
  function family(code) { return String(code || "").split("-")[0]; }
  function send(msg) {
    if (window.parent && window.parent !== window) window.parent.postMessage(msg, "*");
  }
  document.querySelectorAll("[data-code]").forEach(function (block, slot) {
    var code = block.getAttribute("data-code") || "";
    var fam = CATALOG.filter(function (s) { return family(s.code) === family(code); });
    if (!fam.length) return;
    var bar = document.createElement("aside");
    bar.className = "kms-edit";
    bar.addEventListener("click", function (e) { e.stopPropagation(); });
    var sel = document.createElement("select");
    sel.setAttribute("aria-label", "Swap section");
    fam.forEach(function (s) {
      var o = document.createElement("option");
      o.value = s.code;
      o.textContent = s.code + " · " + s.name;
      if (s.code === code) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () {
      send({ koyaSwap: { from: code, to: sel.value, slot: slot } });
    });
    bar.appendChild(sel);
    if (family(code) === "HER") {
      var h = document.createElement("select");
      h.setAttribute("aria-label", "Hero height");
      var cur = block.getAttribute("data-hero-h") || "default";
      HEIGHTS.forEach(function (item) {
        var o = document.createElement("option");
        o.value = item.id;
        o.textContent = item.label;
        if (item.id === cur) o.selected = true;
        h.appendChild(o);
      });
      h.addEventListener("change", function () {
        send({ koyaHeight: { code: code, size: h.value, slot: slot } });
      });
      bar.appendChild(h);
    }
    block.insertBefore(bar, block.firstChild);
  });
})();
</script>`;
}

function writeBrief(parsed) {
  const next = parsedFromUi();
  next.name = parsed.name || next.name;
  next.style = parsed.style || next.style;
  next.nav = MODE === "site" ? (parsed.nav || next.nav) : null;
  next.footer = MODE === "site" ? (parsed.footer || next.footer) : null;
  next.emailHeader = MODE === "email" ? (parsed.emailHeader || next.emailHeader) : null;
  next.emailFooter = MODE === "email" ? (parsed.emailFooter || next.emailFooter) : null;
  next.pages = parsed.pages || next.pages;
  if (MODE === "email") next.platform = selectedPlatform;
  briefEl.value = formatPagesBrief(next);
  applyParsedToFields(next);
  renderExamples();
  syncPlatform();
  persistDraft();
  schedulePreview();
}

function applyParsedToFields(parsed) {
  if (parsed.name && nameEl) nameEl.value = parsed.name;
  if (parsed.style && styleEl) {
    const style = resolveStyle(parsed.style);
    if (style) styleEl.value = style.code;
  }
  if (MODE === "site") {
    if (parsed.nav && navEl && navEl.querySelector(`[value="${parsed.nav}"]`)) navEl.value = parsed.nav;
    if (parsed.footer && footerEl && footerEl.querySelector(`[value="${parsed.footer}"]`)) footerEl.value = parsed.footer;
  } else {
    if (parsed.emailHeader && navEl && navEl.querySelector(`[value="${parsed.emailHeader}"]`)) navEl.value = parsed.emailHeader;
    if (parsed.emailFooter && footerEl && footerEl.querySelector(`[value="${parsed.emailFooter}"]`)) footerEl.value = parsed.emailFooter;
    if (parsed.platform) selectedPlatform = String(parsed.platform).toLowerCase();
  }
}

function loadText(text) {
  const parsed = normalizeChrome(parseBrief(text));
  applyParsedToFields(parsed);
  const { sitePages, emailPages } = splitBriefPages(parsed);
  parsed.pages = MODE === "email" ? emailPages : sitePages;
  if (MODE === "email" && parsed.platform) selectedPlatform = String(parsed.platform).toLowerCase();
  briefEl.value = formatPagesBrief(parsed);
  renderExamples();
  syncPlatform();
  persistDraft();
  schedulePreview();
}

function exampleList() {
  return MODE === "email" ? EXAMPLES.email : EXAMPLES.web;
}

function renderExamples() {
  if (!examplesEl) return;
  const parsed = parsedFromUi();
  examplesEl.innerHTML = exampleList().map((ex) => {
    const page = parsed.pages.find((p) => p.name.toLowerCase() === ex.name.toLowerCase());
    const have = page ? ex.codes.filter((c) => page.codes.includes(c)).length : 0;
    const on = page && have === ex.codes.length;
    return (
      `<button class="example-chip${on ? " is-on" : ""}" type="button" data-example="${ex.name}">` +
      `<strong>${ex.name}</strong>` +
      `<span class="tiny">${ex.blurb}</span>` +
      `<code>${ex.codes.join(", ")}</code>` +
      `<span class="example-add">${on ? "Added" : page ? "Add missing" : "Add to brief"}</span>` +
      "</button>"
    );
  }).join("");
}

function applyExample(name) {
  const ex = exampleList().find((item) => item.name === name);
  if (!ex) return;
  const result = mergePageIntoBrief(parsedFromUi(), ex.name, ex.codes);
  writeBrief(result.parsed);
  if (result.created) toast("Added " + ex.name + " to the brief");
  else if (result.added) toast("Added " + result.added + " section" + (result.added === 1 ? "" : "s") + " to " + ex.name);
  else toast(ex.name + " is already in the brief");
}

function applyPlatformUI(id) {
  const pack = resolvePlatform(id) || resolvePlatform("klaviyo");
  selectedPlatform = pack.id;
  document.querySelectorAll("[data-platform]").forEach((input) => {
    input.checked = input.value === selectedPlatform;
    const card = input.closest(".builder-choice-card");
    if (card) card.classList.toggle("is-on", input.checked);
    const state = card && card.querySelector("[data-pick-state]");
    if (state) state.textContent = input.checked ? "Selected" : "Select";
  });
}

function setPlatform(id) {
  const pack = resolvePlatform(id);
  if (!pack) return;
  const changed = selectedPlatform !== pack.id;
  applyPlatformUI(pack.id);
  if (!changed) return;
  schedulePreview();
  toast(pack.name + " selected");
}

function syncPlatform() {
  if (MODE !== "email") return;
  applyPlatformUI(selectedPlatform || "klaviyo");
}

async function fetchText(rel) {
  const res = await fetch(ROOT + rel);
  if (!res.ok) throw new Error("Could not load " + rel);
  return res.text();
}

async function loadLibrary(codes) {
  const map = new Map();
  await Promise.all(filesForCodes(codes).map(async (file) => {
    indexFromHtml(await fetchText(file), map);
  }));
  return map;
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (window.JSZip) return resolve(window.JSZip);
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(window.JSZip);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

function folderName(name) {
  return String(name || "koya").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "koya";
}

function sitePreviewHtml(html) {
  const base = new URL("../", location.href).href;
  const navHook = `<script>
document.addEventListener("click", function (e) {
  var a = e.target.closest("a[href]");
  if (!a) return;
  var href = a.getAttribute("href") || "";
  if (!/\\.html(?:$|[?#])/.test(href)) return;
  e.preventDefault();
  var file = href.split("?")[0].split("#")[0].split("/").pop();
  if (window.parent && window.parent !== window) window.parent.postMessage({ koyaPage: file }, "*");
});
</script>`;
  return html
    .replace("<head>", `<head><base href="${base}">`)
    .replace(/<link rel="stylesheet" href="css\/site\.css"\s*\/>/, "")
    .replace("</head>", `<style>${SITE_CSS}</style></head>`)
    .replace(/src="js\/site\.js(?:\?[^"]*)?"/, 'src="cli/site.js?v=3"')
    .replace("</body>", navHook + editorHook() + "\n</body>");
}

function setStatus(text) {
  if (previewStatus) previewStatus.textContent = text;
}

function showPreviewItem(index) {
  if (!frameEl || !previewItems.length) return;
  previewIndex = Math.max(0, Math.min(index, previewItems.length - 1));
  const item = previewItems[previewIndex];
  frameEl.srcdoc = item.html;
  if (tabsEl) {
    tabsEl.querySelectorAll("button").forEach((btn, i) => {
      btn.classList.toggle("is-on", i === previewIndex);
    });
  }
  renderPreviewEdits();
}

function renderPreviewTabs() {
  if (!tabsEl) return;
  tabsEl.innerHTML = previewItems.map((item, i) => (
    `<button type="button" class="${i === previewIndex ? "is-on" : ""}" data-preview-i="${i}">${item.name}</button>`
  )).join("");
}

async function buildPreview() {
  const parsed = parsedFromUi();
  const token = ++previewToken;
  if (!parsed.pages.length) {
    previewItems = [];
    if (tabsEl) tabsEl.innerHTML = "";
    if (editsEl) editsEl.innerHTML = "";
    if (editsOpenBtn) editsOpenBtn.hidden = true;
    setEditsDrawer(false);
    if (frameEl) frameEl.srcdoc = "";
    setStatus("Add pages to the brief, then preview.");
    return;
  }
  setStatus("Building preview…");
  try {
    if (MODE === "site") {
      const codes = [parsed.nav, parsed.footer, ...parsed.pages.flatMap((p) => p.codes)].filter(Boolean);
      const library = await loadLibrary(codes);
      const result = assembleSite({
        pages: parsed.pages,
        nav: parsed.nav,
        footer: parsed.footer,
        style: parsed.style,
        name: parsed.name,
        library,
        wire: true
      });
      if (token !== previewToken) return;
      previewItems = result.files
        .filter((f) => f.path.endsWith(".html"))
        .map((f, i) => ({
          name: parsed.pages[i] ? parsed.pages[i].name : f.path.replace(".html", ""),
          file: f.path,
          html: sitePreviewHtml(htmlWithContent(f.contents, parsed))
        }));
    } else {
      const platform = resolvePlatform(selectedPlatform || parsed.platform || "klaviyo");
      const codes = [parsed.emailHeader, parsed.emailFooter, ...parsed.pages.flatMap((p) => p.codes)].filter(Boolean);
      const library = await loadLibrary(codes);
      const result = assembleEmails({
        pages: parsed.pages,
        platform: platform.id,
        name: parsed.name,
        library,
        header: parsed.emailHeader,
        footer: parsed.emailFooter
      });
      if (token !== previewToken) return;
      previewItems = result.files
        .filter((f) => f.path.endsWith(".html"))
        .map((f) => ({
          name: f.path.replace(".html", "").replace(/-/g, " "),
          html: f.contents
        }));
    }
    if (!previewItems.length) {
      setStatus("Nothing to preview yet.");
      return;
    }
    if (previewIndex >= previewItems.length) previewIndex = 0;
    renderPreviewTabs();
    showPreviewItem(previewIndex);
    setStatus(MODE === "email"
      ? "Preview · " + (resolvePlatform(selectedPlatform) || { name: "Klaviyo" }).name
      : "Edit sections to swap, reorder, or set hero height.");
  } catch (err) {
    if (token !== previewToken) return;
    previewItems = [];
    if (frameEl) frameEl.srcdoc = "";
    if (tabsEl) tabsEl.innerHTML = "";
    if (editsEl) editsEl.innerHTML = "";
    if (editsOpenBtn) editsOpenBtn.hidden = true;
    setEditsDrawer(false);
    setStatus(err.message || String(err));
  }
}

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(buildPreview, 350);
}

async function zipAndDownload(name, files) {
  const JSZip = await loadScript("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js");
  const zip = new JSZip();
  const root = zip.folder(name);
  files.forEach((file) => root.file(file.path, file.contents));
  const blob = await zip.generateAsync({ type: "blob" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name + ".zip";
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast("Downloaded " + name + ".zip");
}

async function download() {
  const parsed = parsedFromUi();
  if (!parsed.pages.length) {
    toast(MODE === "email" ? "Add at least one email to the brief." : "Add at least one page to the brief.");
    return;
  }
  try {
    if (MODE === "site") {
      const codes = [parsed.nav, parsed.footer, ...parsed.pages.flatMap((p) => p.codes)].filter(Boolean);
      const library = await loadLibrary(codes);
      const result = assembleSite({
        pages: parsed.pages,
        nav: parsed.nav,
        footer: parsed.footer,
        style: parsed.style,
        name: parsed.name,
        library,
        wire: true
      });
      result.files = result.files.map((file) => (
        file.path.endsWith(".html")
          ? { ...file, contents: htmlWithContent(file.contents, parsed) }
          : file
      ));
      result.files.push({ path: "css/app.css", contents: await fetchText("css/app.css") });
      result.files.push({ path: "js/icons.js", contents: await fetchText("js/icons.js") });
      result.files.push({ path: "js/site.js", contents: await fetchText("cli/site.js") });
      await zipAndDownload(folderName(result.name), result.files);
      return;
    }
    const platform = resolvePlatform(selectedPlatform || parsed.platform);
    if (!platform) {
      toast("Select Klaviyo or Mailchimp");
      return;
    }
    const codes = [parsed.emailHeader, parsed.emailFooter, ...parsed.pages.flatMap((p) => p.codes)].filter(Boolean);
    const library = await loadLibrary(codes);
    const result = assembleEmails({
      pages: parsed.pages,
      platform: platform.id,
      name: parsed.name,
      library,
      header: parsed.emailHeader,
      footer: parsed.emailFooter
    });
    await zipAndDownload(folderName(result.name) + "-" + platform.id, result.files);
  } catch (err) {
    toast(err.message || String(err));
  }
}

(function bootBuilder() {
  const stored = loadDraft(KIND);
  if (draftHasContent(stored)) {
    applyParsedToFields(stored);
    if (MODE === "site") {
      if (navEl) navEl.value = stored.nav && navEl.querySelector(`[value="${stored.nav}"]`) ? stored.nav : "";
      if (footerEl) footerEl.value = stored.footer && footerEl.querySelector(`[value="${stored.footer}"]`) ? stored.footer : "";
    } else {
      if (navEl) navEl.value = stored.emailHeader && navEl.querySelector(`[value="${stored.emailHeader}"]`) ? stored.emailHeader : "";
      if (footerEl) footerEl.value = stored.emailFooter && footerEl.querySelector(`[value="${stored.emailFooter}"]`) ? stored.emailFooter : "";
      if (stored.platform) selectedPlatform = String(stored.platform).toLowerCase();
    }
    if (nameEl && stored.name) nameEl.value = stored.name;
    briefEl.value = formatPagesBrief(stored);
    renderExamples();
    syncPlatform();
    persistReady = true;
    if (MODE === "site" && styleEl) syncParentStyle(styleEl.value);
    schedulePreview();
    toast("Loaded your saved brief");
    return;
  }
  persistReady = false;
  loadText(MODE === "email" ? SAMPLE_EMAIL : SAMPLE_SITE);
  persistReady = true;
  if (MODE === "site" && styleEl) syncParentStyle(styleEl.value);
})();

[briefEl, nameEl, styleEl, navEl, footerEl].filter(Boolean).forEach((el) => {
  const onChange = () => {
    if (el === styleEl && MODE === "site") {
      const style = syncParentStyle(styleEl.value);
      if (style) paintPreviewStyle(style.id);
    }
    renderExamples();
    persistDraft();
    schedulePreview();
  };
  el.addEventListener("input", onChange);
  el.addEventListener("change", onChange);
});

document.addEventListener("kms-style", (e) => {
  if (MODE !== "site") return;
  const next = e.detail && (e.detail.code || e.detail.id);
  if (!next) return;
  applySiteStyle(next);
});

if (briefEl) {
  briefEl.addEventListener("blur", () => {
    const next = String(briefEl.value || "")
      .split(/\r?\n/)
      .filter((line) => {
        const t = line.trim();
        if (!t || t.startsWith("#")) return false;
        return !/^(name|style|nav|navigation|header|footer|foot|emailheader|emailfooter|eheader|efooter|platform|type|kind|site|brand)\s*[:：=]/i.test(t.replace(/\s+/g, ""));
      })
      .join("\n");
    if (next !== briefEl.value) briefEl.value = next ? next + (next.endsWith("\n") ? "" : "\n") : "";
  });
}

if (dropEl && fileEl) {
  dropEl.addEventListener("click", () => fileEl.click());
  dropEl.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropEl.classList.add("is-over");
  });
  dropEl.addEventListener("dragleave", () => dropEl.classList.remove("is-over"));
  dropEl.addEventListener("drop", (e) => {
    e.preventDefault();
    dropEl.classList.remove("is-over");
    if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
  });
  fileEl.addEventListener("change", () => {
    if (fileEl.files[0]) readFile(fileEl.files[0]);
  });
}

function readFile(file) {
  const reader = new FileReader();
  reader.onload = () => loadText(String(reader.result || ""));
  reader.readAsText(file);
}

const sampleBtn = document.querySelector("[data-load]");
if (sampleBtn) {
  sampleBtn.addEventListener("click", () => {
    loadText(MODE === "email" ? SAMPLE_EMAIL : SAMPLE_SITE);
  });
}

if (examplesEl) {
  examplesEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-example]");
    if (btn) applyExample(btn.getAttribute("data-example"));
  });
}

if (platformWrap) {
  platformWrap.addEventListener("change", (e) => {
    const input = e.target.closest("[data-platform]");
    if (input) setPlatform(input.value);
  });
  platformWrap.addEventListener("click", (e) => {
    const card = e.target.closest(".builder-choice-card");
    if (!card || !platformWrap.contains(card)) return;
    const input = card.querySelector("[data-platform]");
    if (input) setPlatform(input.value);
  });
}

if (tabsEl) {
  tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-preview-i]");
    if (btn) showPreviewItem(Number(btn.getAttribute("data-preview-i")));
  });
}

window.addEventListener("message", (e) => {
  if (!e.data) return;
  if (e.data.koyaSwap) {
    swapSection(e.data.koyaSwap.from, e.data.koyaSwap.to, { slot: e.data.koyaSwap.slot });
    return;
  }
  if (e.data.koyaHeight) {
    setHeroHeight(e.data.koyaHeight.code, e.data.koyaHeight.size);
    return;
  }
  if (!e.data.koyaPage || !previewItems.length) return;
  const i = previewItems.findIndex((item) => item.file === e.data.koyaPage);
  if (i >= 0) showPreviewItem(i);
});

if (editsOpenBtn) {
  editsOpenBtn.addEventListener("click", () => setEditsDrawer(true));
}
document.querySelectorAll("[data-edits-close]").forEach((btn) => {
  btn.addEventListener("click", () => setEditsDrawer(false));
});

if (editsEl) {
  editsEl.addEventListener("change", (e) => {
    const swap = e.target.closest("[data-edit-swap]");
    if (swap) {
      const iRaw = swap.getAttribute("data-edit-i");
      swapSection(swap.getAttribute("data-edit-from"), swap.value, {
        kind: swap.getAttribute("data-edit-kind"),
        i: iRaw === "" ? undefined : Number(iRaw)
      });
      return;
    }
    const height = e.target.closest("[data-edit-h]");
    if (height) setHeroHeight(height.getAttribute("data-edit-h"), height.value);
  });
  editsEl.addEventListener("click", (e) => {
    const up = e.target.closest("[data-edit-up]");
    const down = e.target.closest("[data-edit-down]");
    const row = (up || down) && (up || down).closest("[data-edit-kind='page']");
    if (!row) return;
    const i = Number(row.getAttribute("data-edit-i"));
    if (up) movePageSection(i, i - 1);
    if (down) movePageSection(i, i + 1);
  });
  editsEl.addEventListener("dragstart", (e) => {
    const handle = e.target.closest(".edits-handle");
    if (!handle) {
      e.preventDefault();
      return;
    }
    const row = handle.closest("[data-edit-kind='page']");
    if (!row) return;
    dragFrom = Number(row.getAttribute("data-edit-i"));
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(dragFrom));
    row.classList.add("is-dragging");
  });
  editsEl.addEventListener("dragend", () => {
    editsEl.querySelectorAll(".is-dragging, .is-over").forEach((el) => {
      el.classList.remove("is-dragging", "is-over");
    });
    dragFrom = -1;
  });
  editsEl.addEventListener("dragover", (e) => {
    const row = e.target.closest("[data-edit-kind='page']");
    if (!row || dragFrom < 0) return;
    e.preventDefault();
    editsEl.querySelectorAll(".is-over").forEach((el) => el.classList.remove("is-over"));
    row.classList.add("is-over");
  });
  editsEl.addEventListener("drop", (e) => {
    const row = e.target.closest("[data-edit-kind='page']");
    if (!row || dragFrom < 0) return;
    e.preventDefault();
    movePageSection(dragFrom, Number(row.getAttribute("data-edit-i")));
    dragFrom = -1;
  });
}

function setPreviewFull(on) {
  if (!stageEl) return;
  stageEl.classList.toggle("is-full", on);
  document.body.classList.toggle("preview-full", on);
  if (fullBtn) {
    fullBtn.textContent = on ? "Close" : "Fullscreen";
    fullBtn.setAttribute("aria-pressed", on ? "true" : "false");
  }
}

if (fullBtn) {
  fullBtn.addEventListener("click", () => setPreviewFull(!stageEl.classList.contains("is-full")));
}

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (editsDrawer && !editsDrawer.hidden) {
    setEditsDrawer(false);
    return;
  }
  if (stageEl && stageEl.classList.contains("is-full")) setPreviewFull(false);
});

const previewBtn = document.querySelector("[data-refresh-preview]");
if (previewBtn) previewBtn.addEventListener("click", () => buildPreview());

const downloadBtn = document.querySelector("[data-download]");
if (downloadBtn) downloadBtn.addEventListener("click", download);
