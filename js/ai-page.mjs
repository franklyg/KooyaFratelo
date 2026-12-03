import { saveDraft, loadDraft } from "./koya-core.mjs";
import {
  LIBRARY_URL,
  catalogLines,
  buildAiPrompt,
  parseAiBrief,
  toAiJson
} from "./content.mjs?v=4";

const urlEl = document.querySelector("[data-ai-url]");
const nameEl = document.querySelector("[data-ai-name]");
const promptEl = document.querySelector("[data-ai-prompt]");
const copyBtn = document.querySelector("[data-ai-copy-prompt]");
const jsonEl = document.querySelector("[data-ai-json]");
const applyBtn = document.querySelector("[data-ai-apply]");
const applyStatus = document.querySelector("[data-ai-apply-status]");

function toast(msg) {
  if (window.KMS && typeof window.KMS.toast === "function") {
    window.KMS.toast(msg);
    return;
  }
  const fn = window.KOYA && window.KOYA.toast;
  if (typeof fn === "function") fn(msg);
}

function setStatus(el, text) {
  if (el) el.textContent = text || "";
}

function lib() {
  return window.KMS || window.KOYA || { SECTIONS: [], STYLES: [] };
}

function allowedCodes() {
  const data = lib();
  const styles = (data.STYLES || []).map((s) => s.code);
  const sections = (data.SECTIONS || []).map((s) => s.code);
  return [...styles, ...sections];
}

function webCatalog() {
  return (lib().SECTIONS || []).filter((s) => {
    const prefix = String(s.code || "").split("-")[0];
    return !["EHD", "EHR", "ECN", "EPR", "ESO", "ECT", "EFT", "ETX", "EML", "ICO"].includes(prefix);
  });
}

function libraryUrl() {
  try {
    if (/^https?:$/i.test(location.protocol) && !/localhost|127\.0\.0\.1/.test(location.hostname)) {
      return location.origin;
    }
  } catch (err) {}
  return LIBRARY_URL;
}

function refreshPrompt() {
  if (!promptEl) return;
  promptEl.value = buildAiPrompt({
    url: urlEl && urlEl.value.trim(),
    name: nameEl && nameEl.value.trim(),
    catalog: catalogLines(webCatalog()),
    libraryUrl: libraryUrl()
  });
}

refreshPrompt();

[urlEl, nameEl].filter(Boolean).forEach((el) => {
  el.addEventListener("input", refreshPrompt);
});

if (urlEl) {
  urlEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (copyBtn) copyBtn.click();
    }
  });
}

if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    refreshPrompt();
    const text = promptEl ? promptEl.value : "";
    try {
      await navigator.clipboard.writeText(text);
      toast("Prompt copied");
    } catch (err) {
      if (promptEl) {
        promptEl.focus();
        promptEl.select();
      }
      toast("Select the prompt and copy it");
    }
  });
}

if (applyBtn) {
  applyBtn.addEventListener("click", () => {
    try {
      const parsed = parseAiBrief(jsonEl && jsonEl.value, allowedCodes());
      const prev = loadDraft("web");
      saveDraft("web", Object.assign({}, prev, {
        name: parsed.name,
        style: parsed.style,
        nav: parsed.nav,
        footer: parsed.footer,
        pages: parsed.pages,
        content: parsed.content,
        heights: {},
        activePage: parsed.pages[0] ? parsed.pages[0].name : "Home",
        pinned: true,
        open: true
      }));
      setStatus(
        applyStatus,
        "Filled " + parsed.pages.length + " page" + (parsed.pages.length === 1 ? "" : "s") +
        " with KMS sections. Opening the builder…"
      );
      toast("Brief applied");
      location.href = "./00-builder.html";
    } catch (err) {
      setStatus(applyStatus, err.message || String(err));
      toast(err.message || String(err));
    }
  });
}

(function hydrateFromDraft() {
  if (!jsonEl || jsonEl.value.trim()) return;
  const draft = loadDraft("web");
  if (!(draft.pages || []).length) return;
  jsonEl.value = JSON.stringify(toAiJson(draft, draft.content), null, 2);
  if (nameEl && draft.name && !nameEl.value.trim()) nameEl.value = draft.name;
})();
