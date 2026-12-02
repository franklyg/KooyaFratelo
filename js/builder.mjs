import {
  parseBrief,
  normalizeChrome,
  detectKind,
  indexFromHtml,
  filesForCodes,
  assembleSite,
  assembleEmails,
  resolveStyle
} from "./koya-core.mjs";

const ROOT = "../";
const SAMPLE_SITE = `Name: Acme
Style: STY-03
Nav: NAV-01
Footer: FTR-01
Home: HER-03, FEA-01, SOC-03, CTA-01
About: CON-01, TEM-02
Contact: FRM-01
`;
const SAMPLE_EMAIL = `Name: Acme
Type: email
Welcome: EML-01
Newsletter: EML-02
Promo: EML-03
`;

const briefEl = document.querySelector("[data-brief]");
const nameEl = document.querySelector("[data-name]");
const styleEl = document.querySelector("[data-style]");
const navEl = document.querySelector("[data-nav]");
const footerEl = document.querySelector("[data-footer]");
const previewEl = document.querySelector("[data-preview]");
const dropEl = document.querySelector("[data-drop]");
const fileEl = document.querySelector("[data-file]");
const modalEl = document.querySelector("[data-modal]");
const kindButtons = document.querySelectorAll("[data-kind]");
const siteOnly = document.querySelectorAll("[data-site-only]");

let kind = "site";
let pendingZip = null;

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

function setKind(next) {
  kind = next;
  kindButtons.forEach((btn) => btn.classList.toggle("is-on", btn.getAttribute("data-kind") === next));
  siteOnly.forEach((el) => { el.hidden = next === "email"; });
  refreshPreview();
}

function currentBriefText() {
  return briefEl.value || "";
}

function parsedFromUi() {
  const parsed = normalizeChrome(parseBrief(currentBriefText()));
  if (nameEl.value.trim()) parsed.name = nameEl.value.trim();
  if (styleEl.value) parsed.style = styleEl.value;
  if (kind === "site") {
    parsed.nav = navEl.value || parsed.nav;
    parsed.footer = footerEl.value || parsed.footer;
    parsed.type = "site";
  } else {
    parsed.type = "email";
  }
  return parsed;
}

function refreshPreview() {
  try {
    const parsed = parsedFromUi();
    const lines = [];
    lines.push(parsed.name || "Untitled");
    if (kind === "site") {
      const style = resolveStyle(parsed.style);
      lines.push("Style: " + (style ? style.code + " " + style.name : parsed.style || "STY-01"));
      lines.push("Nav: " + (parsed.nav || "—"));
      lines.push("Footer: " + (parsed.footer || "—"));
    } else {
      lines.push("Type: email");
      lines.push("Platform: asked at download");
    }
    parsed.pages.forEach((p) => lines.push(p.name + ": " + p.codes.join(", ")));
    if (!parsed.pages.length) lines.push("(no pages yet)");
    previewEl.textContent = lines.join("\n");
  } catch (err) {
    previewEl.textContent = err.message;
  }
}

function applyParsedToFields(parsed) {
  if (parsed.name) nameEl.value = parsed.name;
  if (parsed.style) {
    const style = resolveStyle(parsed.style);
    if (style) styleEl.value = style.code;
  }
  if (parsed.nav && navEl.querySelector(`[value="${parsed.nav}"]`)) navEl.value = parsed.nav;
  if (parsed.footer && footerEl.querySelector(`[value="${parsed.footer}"]`)) footerEl.value = parsed.footer;
}

function loadText(text, nextKind) {
  briefEl.value = text.trim() + "\n";
  const parsed = normalizeChrome(parseBrief(text));
  applyParsedToFields(parsed);
  const detected = detectKind(parsed);
  if (nextKind) setKind(nextKind);
  else if (detected === "email") setKind("email");
  else setKind("site");
  refreshPreview();
}

async function fetchText(rel) {
  const res = await fetch(ROOT + rel);
  if (!res.ok) throw new Error("Could not load " + rel);
  return res.text();
}

async function loadLibrary(codes) {
  const map = new Map();
  const files = filesForCodes(codes);
  await Promise.all(files.map(async (file) => {
    const html = await fetchText(file);
    indexFromHtml(html, map);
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

async function zipAndDownload(folderName, files) {
  const JSZip = await loadScript("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js");
  const zip = new JSZip();
  const root = zip.folder(folderName);
  files.forEach((file) => root.file(file.path, file.contents));
  const blob = await zip.generateAsync({ type: "blob" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = folderName + ".zip";
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast("Downloaded " + folderName + ".zip");
}

function folderName(name) {
  return String(name || "koya-site").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "koya-site";
}

async function buildSiteZip(parsed) {
  if (!parsed.pages.length) throw new Error("Add at least one page to the brief.");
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
  const appCss = await fetchText("css/app.css");
  const icons = await fetchText("js/icons.js");
  const siteJs = await fetchText("cli/site.js");
  result.files.push({ path: "css/app.css", contents: appCss });
  result.files.push({ path: "js/icons.js", contents: icons });
  result.files.push({ path: "js/site.js", contents: siteJs });
  await zipAndDownload(folderName(result.name), result.files);
}

async function buildEmailZip(parsed, platform) {
  if (!parsed.pages.length) throw new Error("Add at least one email to the brief.");
  const codes = parsed.pages.flatMap((p) => p.codes);
  const library = await loadLibrary(codes);
  const result = assembleEmails({
    pages: parsed.pages,
    platform,
    name: parsed.name,
    library
  });
  await zipAndDownload(folderName(result.name) + "-" + platform, result.files);
}

async function download() {
  const parsed = parsedFromUi();
  const detected = detectKind(parsed);
  if (kind === "email" || detected === "email") {
    pendingZip = parsed;
    modalEl.hidden = false;
    return;
  }
  try {
    await buildSiteZip(parsed);
  } catch (err) {
    toast(err.message || String(err));
  }
}

briefEl.value = SAMPLE_SITE;
nameEl.value = "Acme";
refreshPreview();

kindButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = btn.getAttribute("data-kind");
    if (next === "email" && !currentBriefText().includes("EML-")) loadText(SAMPLE_EMAIL, "email");
    else if (next === "site" && currentBriefText().includes("EML-")) loadText(SAMPLE_SITE, "site");
    else setKind(next);
  });
});

["input", "change"].forEach((evt) => {
  [briefEl, nameEl, styleEl, navEl, footerEl].forEach((el) => {
    el.addEventListener(evt, refreshPreview);
  });
});

dropEl.addEventListener("click", () => fileEl.click());
dropEl.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropEl.classList.add("is-over");
});
dropEl.addEventListener("dragleave", () => dropEl.classList.remove("is-over"));
dropEl.addEventListener("drop", (e) => {
  e.preventDefault();
  dropEl.classList.remove("is-over");
  const file = e.dataTransfer.files[0];
  if (file) readFile(file);
});
fileEl.addEventListener("change", () => {
  if (fileEl.files[0]) readFile(fileEl.files[0]);
});

function readFile(file) {
  const reader = new FileReader();
  reader.onload = () => loadText(String(reader.result || ""));
  reader.readAsText(file);
}

document.querySelector("[data-sample-site]").addEventListener("click", () => loadText(SAMPLE_SITE, "site"));
document.querySelector("[data-sample-email]").addEventListener("click", () => loadText(SAMPLE_EMAIL, "email"));
document.querySelector("[data-download]").addEventListener("click", download);
document.querySelector("[data-cancel]").addEventListener("click", () => {
  modalEl.hidden = true;
  pendingZip = null;
});
modalEl.querySelectorAll("[data-pick]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const platform = btn.getAttribute("data-pick");
    modalEl.hidden = true;
    const parsed = pendingZip || parsedFromUi();
    pendingZip = null;
    try {
      await buildEmailZip(parsed, platform);
    } catch (err) {
      toast(err.message || String(err));
    }
  });
});
