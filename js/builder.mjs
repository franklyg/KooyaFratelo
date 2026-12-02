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
const styleEl = document.querySelector("[data-style]");
const navEl = document.querySelector("[data-nav]");
const footerEl = document.querySelector("[data-footer]");
const dropEl = document.querySelector("[data-drop]");
const fileEl = document.querySelector("[data-file]");
const examplesEl = document.querySelector("[data-examples]");
const platformWrap = document.querySelector("[data-platform-wrap]");
const tabsEl = document.querySelector("[data-preview-tabs]");
const frameEl = document.querySelector("[data-preview-frame]");
const previewStatus = document.querySelector("[data-preview-status]");
const stageEl = document.querySelector("[data-preview-stage]");
const fullBtn = document.querySelector("[data-preview-full]");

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
    activePage: parsed.pages && parsed.pages[0] ? parsed.pages[0].name : prev.activePage
  }));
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
    .replace('src="js/site.js"', 'src="cli/site.js"')
    .replace("</body>", navHook + "\n</body>");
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
          html: sitePreviewHtml(f.contents)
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
      : "Preview of the assembled site");
  } catch (err) {
    if (token !== previewToken) return;
    previewItems = [];
    if (frameEl) frameEl.srcdoc = "";
    if (tabsEl) tabsEl.innerHTML = "";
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
    schedulePreview();
    toast("Loaded your saved brief");
    return;
  }
  persistReady = false;
  loadText(MODE === "email" ? SAMPLE_EMAIL : SAMPLE_SITE);
  persistReady = true;
})();

[briefEl, nameEl, styleEl, navEl, footerEl].filter(Boolean).forEach((el) => {
  el.addEventListener("input", () => {
    renderExamples();
    persistDraft();
    schedulePreview();
  });
  el.addEventListener("change", () => {
    renderExamples();
    persistDraft();
    schedulePreview();
  });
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
  if (!e.data || !e.data.koyaPage || !previewItems.length) return;
  const i = previewItems.findIndex((item) => item.file === e.data.koyaPage);
  if (i >= 0) showPreviewItem(i);
});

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
  if (stageEl && stageEl.classList.contains("is-full")) setPreviewFull(false);
});

const previewBtn = document.querySelector("[data-refresh-preview]");
if (previewBtn) previewBtn.addEventListener("click", () => buildPreview());

const downloadBtn = document.querySelector("[data-download]");
if (downloadBtn) downloadBtn.addEventListener("click", download);
