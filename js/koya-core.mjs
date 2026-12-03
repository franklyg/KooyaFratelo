export const STYLES = [
  { id: "default", code: "STY-01", name: "Default" },
  { id: "minimal", code: "STY-02", name: "Minimalist" },
  { id: "rounded", code: "STY-03", name: "Rounded" },
  { id: "straight", code: "STY-04", name: "Straight" },
  { id: "playful", code: "STY-05", name: "Playful" }
];

export const PAGE_FILES = {
  NAV: "pages/01-navigation.html",
  HER: "pages/02-heroes.html",
  FEA: "pages/03-features.html",
  CON: "pages/04-content.html",
  SOC: "pages/05-social-proof.html",
  PRC: "pages/06-pricing.html",
  CTA: "pages/07-cta.html",
  FRM: "pages/08-forms.html",
  MED: "pages/09-media.html",
  TEM: "pages/10-team.html",
  BLG: "pages/11-blog.html",
  SHP: "pages/12-shop.html",
  FTR: "pages/13-footers.html",
  UTL: "pages/14-utility.html",
  ICO: "pages/15-icons.html",
  SLD: "pages/16-sliders.html",
  EML: "pages/17-email.html",
  EHD: "pages/20-email-headers.html",
  EHR: "pages/21-email-heroes.html",
  ECN: "pages/22-email-content.html",
  EPR: "pages/23-email-products.html",
  ESO: "pages/24-email-social.html",
  ECT: "pages/25-email-cta.html",
  EFT: "pages/26-email-footers.html",
  ETX: "pages/27-email-transactional.html"
};

export const EMAIL_PREFIXES = ["EHD", "EHR", "ECN", "EPR", "ESO", "ECT", "EFT", "ETX", "EML"];

export function isEmailCode(code) {
  return EMAIL_PREFIXES.indexOf(String(code || "").split("-")[0]) !== -1;
}

export const SITE_CSS = `html, body.site { min-height: 100%; }
body.site {
  background: var(--paper);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
body.site .lib-bar,
body.site .lib-side,
body.site .lib-styles { display: none !important; }
body.site [data-code] { display: block; width: 100%; }
body.site .device-bar { display: none; }
body.site .nav:not(.nav--overlay) { position: sticky; top: 0; z-index: 40; background: var(--surface); }
body.site .nav--overlay { position: absolute; background: transparent; }
body.site [data-code]:has(.nav--overlay) {
  position: relative;
  height: 0;
  overflow: visible;
  z-index: 30;
}
body.site [data-code]:has(.nav--overlay) > div {
  position: absolute !important;
  left: 0; right: 0; top: 0;
  min-height: 0 !important;
  height: auto !important;
}
body.site [data-code]:has(.nav--overlay) .ph { display: none !important; }
body.site [data-code]:has(.nav--overlay) + [data-code]:not(:has(.hero--bleed)):not(:has(.hero--slider)):not(:has(.hero--video)):not(:has(.hero--split)) {
  padding-top: 88px;
}
body.site .nav-mega { position: sticky; top: 0; z-index: 50; overflow: visible; }
body.site .nav-mega .nav { position: relative; }
body.site .nav-mega .mega {
  position: absolute; left: 0; right: 0; top: 100%; z-index: 51;
  background: var(--surface); box-shadow: var(--shadow);
}
body.site [data-code]:has(.nav-mega) { overflow: visible; }
body.site .nav-links { display: flex !important; flex-wrap: wrap; }
body.site .nav-links a.is-on { color: var(--ink); font-weight: 650; }
body.site .nav--overlay .nav-links a.is-on { color: #fff; }
body.site .hero .ph.has-photo,
body.site .k-swiper--hero .ph.has-photo { background-size: cover; background-position: center; }
body.site [data-code]:has(.footer) { margin-top: auto; }
body.site .site-shell--sidebar {
  flex: 1 1 auto;
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  align-items: stretch;
  min-height: 0;
}
body.site .site-shell--sidebar aside {
  background: var(--ink);
  color: #efeae1;
  padding: 22px;
  min-height: 100%;
  align-self: stretch;
}
body.site .site-shell--sidebar aside a {
  display: flex;
  gap: 10px;
  padding: 10px 8px;
  border-radius: 8px;
  color: #cfc8bc;
}
body.site .site-shell--sidebar aside a.is-on { background: #2a2824; color: #fff; }
body.site .site-main { min-width: 0; }
.hero--split { align-items: stretch; }
.hero--split .ph, .hero--edit .ph {
  align-self: stretch;
  min-height: 100%;
  background-size: cover;
  background-position: center;
}
[data-hero-h="compact"] .hero { padding-block: 48px calc(48px + 12px); }
[data-hero-h="compact"] .hero--bleed,
[data-hero-h="compact"] .hero--split,
[data-hero-h="compact"] .hero--edit { min-height: 380px; }
[data-hero-h="compact"] .hero--video { min-height: 360px; }
[data-hero-h="compact"] .hero--type { padding-block: 56px 48px; }
[data-hero-h="compact"] .hero--mesh,
[data-hero-h="compact"] .hero--search { padding-block: 56px; }
[data-hero-h="compact"] .hero--product .shot { height: 240px; }
[data-hero-h="compact"] .hero--slider,
[data-hero-h="compact"] .hero--slider .swiper,
[data-hero-h="compact"] .hero--slider.swiper,
[data-hero-h="compact"] .k-swiper--hero,
[data-hero-h="compact"] .k-swiper--hero .swiper-slide { min-height: 340px; height: 340px; }
[data-hero-h="tall"] .hero { padding-block: 112px calc(112px + 12px); }
[data-hero-h="tall"] .hero--bleed,
[data-hero-h="tall"] .hero--split,
[data-hero-h="tall"] .hero--edit { min-height: 760px; }
[data-hero-h="tall"] .hero--video { min-height: 680px; }
[data-hero-h="tall"] .hero--type { padding-block: 128px 112px; }
[data-hero-h="tall"] .hero--mesh { padding-block: 128px; }
[data-hero-h="tall"] .hero--search { padding-block: 112px; }
[data-hero-h="tall"] .hero--product .shot { height: 480px; }
[data-hero-h="tall"] .hero--slider,
[data-hero-h="tall"] .hero--slider .swiper,
[data-hero-h="tall"] .hero--slider.swiper,
[data-hero-h="tall"] .k-swiper--hero,
[data-hero-h="tall"] .k-swiper--hero .swiper-slide { min-height: 620px; height: 620px; }
[data-hero-h="full"] .hero--bleed,
[data-hero-h="full"] .hero--split,
[data-hero-h="full"] .hero--edit,
[data-hero-h="full"] .hero--video,
[data-hero-h="full"] .hero--mesh,
[data-hero-h="full"] .hero--type,
[data-hero-h="full"] .hero--search,
[data-hero-h="full"] .hero--app,
[data-hero-h="full"] .hero--min,
[data-hero-h="full"] .hero--product,
[data-hero-h="full"] .hero--stats { min-height: 100svh; }
[data-hero-h="full"] .hero--type,
[data-hero-h="full"] .hero--mesh,
[data-hero-h="full"] .hero--search,
[data-hero-h="full"] .hero--app,
[data-hero-h="full"] .hero--min { justify-content: center; }
[data-hero-h="full"] .hero--min { display: flex; flex-direction: column; }
[data-hero-h="full"] .hero--product,
[data-hero-h="full"] .hero--stats { align-content: center; }
[data-hero-h="full"] .hero--split .ph,
[data-hero-h="full"] .hero--edit .ph { min-height: 100%; height: 100%; }
@media (max-width: 980px) {
  [data-hero-h="full"] .hero--split { grid-template-rows: auto 1fr; }
  [data-hero-h="full"] .hero--split .ph,
  [data-hero-h="full"] .hero--edit .ph { min-height: 42svh; height: auto; }
}
[data-hero-h="full"] .hero--slider,
[data-hero-h="full"] .hero--slider .swiper,
[data-hero-h="full"] .hero--slider.swiper,
[data-hero-h="full"] .k-swiper--hero,
[data-hero-h="full"] .k-swiper--hero .swiper-slide { min-height: 100svh; height: 100svh; }
`;

export const VERCEL_JSON = `{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": null,
  "cleanUrls": true,
  "trailingSlash": false
}
`;

export const PLATFORMS = {
  klaviyo: {
    id: "klaviyo",
    name: "Klaviyo",
    fname: "{{ first_name|default:'there' }}",
    unsub: "{% unsubscribe_link %}",
    webview: "{% web_view %}",
    company: "{% organization_name %}",
    address: "{% organization_address %}",
    preview: "{{ event.extra_properties.preview_text|default:'' }}"
  },
  mailchimp: {
    id: "mailchimp",
    name: "Mailchimp",
    fname: "*|FNAME|*",
    unsub: "*|UNSUB|*",
    webview: "*|ARCHIVE|*",
    company: "*|LIST:COMPANY|*",
    address: "*|LIST:ADDRESS|*",
    preview: "*|MC_PREVIEW_TEXT|*"
  }
};

const META_KEYS = {
  style: "style",
  name: "name",
  site: "name",
  brand: "name",
  nav: "nav",
  navigation: "nav",
  header: "nav",
  footer: "footer",
  foot: "footer",
  emailheader: "emailHeader",
  emailfooter: "emailFooter",
  eheader: "emailHeader",
  efooter: "emailFooter",
  platform: "platform",
  type: "type",
  kind: "type"
};

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function slug(name) {
  const n = String(name || "").trim().toLowerCase();
  if (n === "home" || n === "index") return "index.html";
  return n.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") + ".html";
}

export function resolveStyle(input) {
  const q = String(input || "default").trim().toLowerCase();
  return STYLES.find((s) => s.id === q || s.code.toLowerCase() === q || s.name.toLowerCase() === q) || null;
}

export function resolvePlatform(input) {
  const q = String(input || "").trim().toLowerCase();
  if (q === "klaviyo" || q === "kl") return PLATFORMS.klaviyo;
  if (q === "mailchimp" || q === "mc") return PLATFORMS.mailchimp;
  return null;
}

export function parsePageString(raw) {
  const text = String(raw || "").trim();
  const split = text.split(/[:：=]/);
  if (split.length < 2) throw new Error(`Could not parse page "${raw}". Use Name:CODE,CODE`);
  const name = split[0].trim();
  const codes = split.slice(1).join(":").split(/[,\s]+/).map((c) => c.trim().toUpperCase()).filter(Boolean);
  if (!name || !codes.length) throw new Error(`Page "${raw}" needs a name and at least one section code.`);
  return { name, codes, file: slug(name) };
}

function codesFromValue(value) {
  return String(value || "").split(/[,\s]+/).map((c) => c.trim().toUpperCase()).filter((c) => /^[A-Z]{2,3}-\d{2}$/.test(c));
}

export function parseBrief(text) {
  const pages = [];
  const parsed = { pages, style: null, name: null, nav: null, footer: null, emailHeader: null, emailFooter: null, platform: null, type: null };
  for (const line of String(text || "").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const kv = trimmed.match(/^([A-Za-z][A-Za-z ]*)\s*[:：=]\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1].trim().toLowerCase().replace(/\s+/g, "");
    const value = kv[2].trim();
    const meta = META_KEYS[key];
    if (meta === "style") parsed.style = value;
    else if (meta === "name") parsed.name = value;
    else if (meta === "nav") {
      const code = codesFromValue(value)[0] || String(value).toUpperCase();
      if (String(code).startsWith("EHD-")) parsed.emailHeader = code;
      else parsed.nav = code;
    } else if (meta === "footer") {
      const code = codesFromValue(value)[0] || String(value).toUpperCase();
      if (String(code).startsWith("EFT-")) parsed.emailFooter = code;
      else parsed.footer = code;
    } else if (meta === "emailHeader") parsed.emailHeader = codesFromValue(value)[0] || String(value).toUpperCase();
    else if (meta === "emailFooter") parsed.emailFooter = codesFromValue(value)[0] || String(value).toUpperCase();
    else if (meta === "platform") parsed.platform = value;
    else if (meta === "type") parsed.type = value.toLowerCase();
    else if (!value) pages.push({ name: kv[1].trim(), codes: [], file: slug(kv[1].trim()) });
    else if (/[A-Z]{2,3}-\d{2}/i.test(value)) pages.push(parsePageString(trimmed));
  }
  return parsed;
}

export function normalizeChrome(parsed) {
  let nav = parsed.nav && String(parsed.nav).toUpperCase();
  let footer = parsed.footer && String(parsed.footer).toUpperCase();
  let emailHeader = parsed.emailHeader && String(parsed.emailHeader).toUpperCase();
  let emailFooter = parsed.emailFooter && String(parsed.emailFooter).toUpperCase();
  const pages = (parsed.pages || []).map((page) => {
    const navs = page.codes.filter((c) => c.startsWith("NAV-"));
    const ftrs = page.codes.filter((c) => c.startsWith("FTR-"));
    const ehds = page.codes.filter((c) => c.startsWith("EHD-"));
    const efts = page.codes.filter((c) => c.startsWith("EFT-"));
    if (!nav && navs[0]) nav = navs[0];
    if (!footer && ftrs[0]) footer = ftrs[0];
    if (!emailHeader && ehds[0]) emailHeader = ehds[0];
    if (!emailFooter && efts[0]) emailFooter = efts[0];
    return {
      ...page,
      codes: page.codes.filter((c) => !c.startsWith("NAV-") && !c.startsWith("FTR-") && !c.startsWith("EHD-") && !c.startsWith("EFT-"))
    };
  });
  if (nav && nav.startsWith("EHD-")) { emailHeader = emailHeader || nav; nav = null; }
  if (footer && footer.startsWith("EFT-")) { emailFooter = emailFooter || footer; footer = null; }
  return {
    ...parsed,
    nav: nav || null,
    footer: footer || null,
    emailHeader: emailHeader || null,
    emailFooter: emailFooter || null,
    pages
  };
}

export function isEmailBrief(parsed) {
  const type = String(parsed.type || "").toLowerCase();
  if (type === "email" || type === "emails" || type === "klaviyo" || type === "mailchimp") return true;
  if (parsed.platform || parsed.emailHeader || parsed.emailFooter) return true;
  const codes = [
    parsed.emailHeader,
    parsed.emailFooter,
    ...(parsed.pages || []).flatMap((p) => p.codes)
  ].filter(Boolean);
  return codes.length > 0 && codes.every(isEmailCode);
}

export function detectKind(parsed) {
  const codes = [
    parsed.nav,
    parsed.footer,
    parsed.emailHeader,
    parsed.emailFooter,
    ...(parsed.pages || []).flatMap((p) => p.codes)
  ].filter(Boolean);
  const hasEmail = codes.some(isEmailCode);
  const hasSite = codes.some((c) => !isEmailCode(c));
  if (hasEmail && hasSite) return "mixed";
  if (isEmailBrief(parsed) && !hasSite) return "email";
  return "site";
}

export function splitBriefPages(parsed) {
  const sitePages = [];
  const emailPages = [];
  for (const page of parsed.pages || []) {
    const emailCodes = page.codes.filter(isEmailCode);
    const siteCodes = page.codes.filter((c) => !isEmailCode(c));
    if (siteCodes.length) sitePages.push({ ...page, codes: siteCodes, file: slug(page.name) });
    if (emailCodes.length) emailPages.push({ ...page, codes: emailCodes, file: slug(page.name) });
  }
  return { sitePages, emailPages };
}

export function formatBrief(parsed) {
  const style = parsed.style ? resolveStyle(parsed.style) : null;
  const lines = [];
  if (parsed.name) lines.push("Name: " + parsed.name);
  if (style) lines.push("Style: " + style.code);
  else if (parsed.style) lines.push("Style: " + parsed.style);
  if (parsed.nav) lines.push("Nav: " + parsed.nav);
  if (parsed.footer) lines.push("Footer: " + parsed.footer);
  if (parsed.emailHeader) lines.push("Header: " + parsed.emailHeader);
  if (parsed.emailFooter) lines.push("Email footer: " + parsed.emailFooter);
  if (parsed.platform) lines.push("Platform: " + parsed.platform);
  const kind = detectKind(parsed);
  if (kind === "email" && !parsed.nav) lines.push("Type: email");
  (parsed.pages || []).forEach((p) => lines.push(p.name + ": " + p.codes.join(", ")));
  return lines.join("\n") + (lines.length ? "\n" : "");
}

export function prefixFiles(files, folder) {
  return files.map((file) => ({ ...file, path: folder.replace(/\/+$/, "") + "/" + file.path }));
}

function cloneBrief(parsed) {
  return {
    ...parsed,
    pages: (parsed.pages || []).map((page) => ({ ...page, codes: [...page.codes] }))
  };
}

export function addCodeToBrief(parsed, code, pageName) {
  const next = cloneBrief(parsed);
  const c = String(code || "").toUpperCase();
  if (!c) return { parsed: next, action: "none", added: false };
  if (c.startsWith("STY-")) {
    next.style = c;
    return { parsed: next, action: "style", added: true };
  }
  if (c.startsWith("NAV-")) {
    next.nav = c;
    return { parsed: next, action: "nav", added: true };
  }
  if (c.startsWith("FTR-")) {
    next.footer = c;
    return { parsed: next, action: "footer", added: true };
  }
  if (c.startsWith("EHD-")) {
    next.emailHeader = c;
    return { parsed: next, action: "header", added: true };
  }
  if (c.startsWith("EFT-")) {
    next.emailFooter = c;
    return { parsed: next, action: "email-footer", added: true };
  }
  const fallback = isEmailCode(c) ? "Welcome" : "Home";
  const name = String(pageName || (next.pages[0] && next.pages[0].name) || fallback).trim() || fallback;
  let page = next.pages.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (!page) {
    page = { name, codes: [], file: slug(name) };
    next.pages.push(page);
  }
  if (page.codes.includes(c)) {
    return { parsed: next, action: "page", added: false, page: page.name };
  }
  page.codes.push(c);
  return { parsed: next, action: "page", added: true, page: page.name };
}

export function removeCodeFromBrief(parsed, code, pageName) {
  const next = cloneBrief(parsed);
  const c = String(code || "").toUpperCase();
  if (!c) return { parsed: next, action: "none" };
  if (c.startsWith("STY-")) {
    if (next.style === c) next.style = null;
    return { parsed: next, action: "style" };
  }
  if (c.startsWith("NAV-")) {
    if (next.nav === c) next.nav = null;
    return { parsed: next, action: "nav" };
  }
  if (c.startsWith("FTR-")) {
    if (next.footer === c) next.footer = null;
    return { parsed: next, action: "footer" };
  }
  if (c.startsWith("EHD-")) {
    if (next.emailHeader === c) next.emailHeader = null;
    return { parsed: next, action: "header" };
  }
  if (c.startsWith("EFT-")) {
    if (next.emailFooter === c) next.emailFooter = null;
    return { parsed: next, action: "email-footer" };
  }
  const target = String(pageName || "").trim().toLowerCase();
  next.pages.forEach((page) => {
    if (target && page.name.toLowerCase() !== target) return;
    page.codes = page.codes.filter((item) => item !== c);
  });
  return { parsed: next, action: "page" };
}

export function removePageFromBrief(parsed, name) {
  const next = cloneBrief(parsed);
  const key = String(name || "").trim().toLowerCase();
  next.pages = next.pages.filter((page) => page.name.toLowerCase() !== key);
  return next;
}

export function emptyDraft(kind) {
  const email = kind === "email";
  return {
    v: 1,
    name: "Acme",
    style: "STY-03",
    nav: "",
    footer: "",
    emailHeader: "",
    emailFooter: "",
    platform: "klaviyo",
    pages: [],
    activePage: email ? "Welcome" : "Home",
    pinned: true,
    open: false,
    content: {},
    heights: {}
  };
}

export function draftHasContent(draft) {
  if (!draft) return false;
  if ((draft.pages || []).length) return true;
  return !!(draft.nav || draft.footer || draft.emailHeader || draft.emailFooter);
}

export function draftCount(draft) {
  if (!draft) return 0;
  const pages = (draft.pages || []).reduce((n, page) => n + (page.codes || []).length, 0);
  return pages + (draft.nav ? 1 : 0) + (draft.footer ? 1 : 0) + (draft.emailHeader ? 1 : 0) + (draft.emailFooter ? 1 : 0);
}

const DRAFT_KEYS = { web: "koya-draft-web", email: "koya-draft-email" };

export function loadDraft(kind) {
  const base = emptyDraft(kind);
  if (typeof localStorage === "undefined") return base;
  try {
    const raw = localStorage.getItem(kind === "email" ? DRAFT_KEYS.email : DRAFT_KEYS.web);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    const pages = Array.isArray(parsed.pages)
      ? parsed.pages.map((page) => ({
        name: String(page.name || "").trim() || (kind === "email" ? "Welcome" : "Home"),
        codes: Array.isArray(page.codes) ? page.codes.map((c) => String(c).toUpperCase()) : []
      }))
      : [];
    const content = parsed.content && typeof parsed.content === "object" ? parsed.content : {};
    const heights = parsed.heights && typeof parsed.heights === "object" ? parsed.heights : {};
    return Object.assign(base, parsed, { pages, content, heights });
  } catch (err) {
    return base;
  }
}

export function saveDraft(kind, draft) {
  if (typeof localStorage === "undefined") return;
  try {
    const next = Object.assign(emptyDraft(kind), draft || {});
    next.pages = Array.isArray(next.pages) ? next.pages : [];
    next.content = next.content && typeof next.content === "object" ? next.content : {};
    next.heights = next.heights && typeof next.heights === "object" ? next.heights : {};
    localStorage.setItem(kind === "email" ? DRAFT_KEYS.email : DRAFT_KEYS.web, JSON.stringify(next));
  } catch (err) {}
}

export function mergePageIntoBrief(parsed, name, codes) {
  const next = cloneBrief(parsed);
  const list = (codes || []).map((c) => String(c).toUpperCase()).filter(Boolean);
  let page = next.pages.find((p) => p.name.toLowerCase() === String(name).toLowerCase());
  if (!page) {
    page = { name, codes: [...list], file: slug(name) };
    next.pages.push(page);
    return { parsed: next, created: true, added: list.length, page: page.name };
  }
  const extra = list.filter((c) => !page.codes.includes(c));
  page.codes.push(...extra);
  return { parsed: next, created: false, added: extra.length, page: page.name };
}

function classListIncludes(tag, className) {
  const m = tag.match(/\bclass=["']([^"']+)["']/i);
  if (!m) return false;
  return m[1].split(/\s+/).includes(className);
}

export function innerByClass(html, className, fromIndex) {
  const slice = html.slice(fromIndex || 0);
  const re = /<div\b[^>]*>/gi;
  let match;
  while ((match = re.exec(slice))) {
    if (!classListIncludes(match[0], className)) continue;
    const tagEnd = (fromIndex || 0) + match.index + match[0].length;
    let i = tagEnd;
    let depth = 1;
    while (i < html.length && depth > 0) {
      const nextOpen = html.indexOf("<div", i);
      const nextClose = html.indexOf("</div>", i);
      if (nextClose < 0) return null;
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth += 1;
        i = nextOpen + 4;
      } else {
        depth -= 1;
        if (depth === 0) return { html: html.slice(tagEnd, nextClose).trim(), end: nextClose + 6 };
        i = nextClose + 6;
      }
    }
  }
  return null;
}

export function stripDevice(html) {
  const device = innerByClass(html, "device", 0);
  const source = device ? device.html : html;
  return source.replace(/<div class="device-bar">[\s\S]*?<\/div>\s*/g, "").trim();
}

export function indexFromHtml(html, map = new Map()) {
  const re = /<article[^>]*\sid=["']([A-Z]{2,3}-\d{2})["'][^>]*>/gi;
  let match;
  while ((match = re.exec(html))) {
    const code = match[1].toUpperCase();
    const canvas = innerByClass(html, "spec-canvas", match.index);
    const nameMatch = html.slice(match.index, match.index + 400).match(/class="spec-name">([^<]+)/);
    const preheaderMatch = html.slice(match.index, match.index + 800).match(/data-preheader="([^"]+)"/);
    if (canvas) {
      map.set(code, {
        code,
        name: nameMatch ? nameMatch[1].trim() : code,
        html: canvas.html,
        preheader: preheaderMatch ? preheaderMatch[1] : ""
      });
    }
  }
  return map;
}

export function filesForCodes(codes) {
  const files = new Set();
  for (const code of codes) {
    const prefix = String(code).split("-")[0];
    if (PAGE_FILES[prefix]) files.add(PAGE_FILES[prefix]);
  }
  return [...files];
}

function pageAnchor(page, currentFile) {
  const on = currentFile && page.file === currentFile ? " class=\"is-on\"" : "";
  return `<a href="${page.file}"${on}>${esc(page.name)}</a>`;
}

export function wireLinks(html, pages, currentFile) {
  const list = pages || [];
  const home = list[0] ? list[0].file : "index.html";
  const all = list.map((p) => pageAnchor(p, currentFile)).join("");
  const groups = html.match(/<div class="nav-links"[^>]*>/g) || [];
  let group = 0;
  let out = html.replace(/<div class="nav-links"[^>]*>[\s\S]*?<\/div>/g, (full) => {
    const open = full.match(/<div class="nav-links"[^>]*>/)[0];
    group += 1;
    if (groups.length === 2 && list.length > 1) {
      const mid = Math.ceil(list.length / 2);
      const slice = group === 1 ? list.slice(0, mid) : list.slice(mid);
      return open + slice.map((p) => pageAnchor(p, currentFile)).join("") + "</div>";
    }
    return open + all + "</div>";
  });
  out = out.replace(/<div class="nav-links-mobile"[^>]*>[\s\S]*?<\/div>/g, `<div class="nav-links-mobile" hidden>${all}</div>`);
  out = out.replace(/<div class="f-links"[^>]*>[\s\S]*?<\/div>/g, `<div class="f-links">${all}</div>`);
  out = out.replace(/(<a class="logo"[^>]*href=")[^"]*"/g, `$1${home}"`);
  return out;
}

function isSidebarNav(library, nav) {
  if (!nav) return false;
  const item = library.get(nav);
  return !!(item && /class="[^"]*side-nav/.test(item.html));
}

function wireSidebar(asideHtml, pages, currentFile) {
  const logo = (asideHtml.match(/<div class="logo"[^>]*>[\s\S]*?<\/div>/) || [])[0]
    || `<div class="logo" style="margin-bottom:22px"><span class="logo-mark">K</span></div>`;
  const links = (pages || []).map((p) => {
    const on = currentFile && p.file === currentFile ? " is-on" : "";
    return `<a${on ? ` class="${on.trim()}"` : ""} href="${p.file}">${esc(p.name)}</a>`;
  }).join("\n              ");
  return `<aside>\n              ${logo}\n              ${links}\n            </aside>`;
}

export function pageTemplate({ title, styleId, body }) {
  return `<!DOCTYPE html>
<html lang="en" data-style="${styleId}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="css/app.css?v=18" />
  <link rel="stylesheet" href="css/site.css" />
</head>
<body class="site">
${body}
  <script src="js/icons.js"></script>
  <script src="js/site.js?v=3"></script>
</body>
</html>
`;
}

function sectionHtml(library, code, pages, wire, currentFile) {
  const item = library.get(code);
  if (!item) throw new Error(`Unknown section code: ${code}`);
  let html = stripDevice(item.html);
  if (wire) html = wireLinks(html, pages, currentFile);
  return `  <div data-code="${code}">\n${html}\n  </div>`;
}

export function assembleSite({ pages, nav, footer, style, name, library, wire = true }) {
  const siteName = name || "Site";
  const stylePack = resolveStyle(style) || STYLES[0];
  const list = pages.map((p) => ({ ...p, file: p.file || slug(p.name) }));
  if (!list.some((p) => p.file === "index.html") && list[0]) list[0].file = "index.html";

  const missing = [];
  const chrome = [nav, footer].filter(Boolean);
  for (const page of list) {
    for (const code of [...chrome, ...page.codes]) {
      if (!library.has(code)) missing.push(code);
    }
  }
  if (missing.length) {
    throw new Error(`Unknown section code(s): ${[...new Set(missing)].join(", ")}`);
  }

  const files = [];
  const sidebar = isSidebarNav(library, nav);
  for (const page of list) {
    let body;
    if (sidebar) {
      const navRaw = stripDevice(library.get(nav).html);
      const asideMatch = navRaw.match(/<aside[\s\S]*?<\/aside>/i);
      const aside = wireSidebar(asideMatch ? asideMatch[0] : "<aside></aside>", list, page.file);
      const main = page.codes.map((code) => sectionHtml(library, code, list, wire, page.file)).join("\n");
      const foot = footer ? sectionHtml(library, footer, list, wire, page.file) : "";
      body = `  <div class="site-shell site-shell--sidebar">\n            ${aside}\n  <div class="site-main">\n${main}\n  </div>\n  </div>\n${foot}`;
    } else {
      const codes = [...(nav ? [nav] : []), ...page.codes, ...(footer ? [footer] : [])];
      body = codes.map((code) => sectionHtml(library, code, list, wire, page.file)).join("\n");
    }
    files.push({
      path: page.file,
      contents: pageTemplate({
        title: `${page.name} · ${siteName}`,
        styleId: stylePack.id,
        body
      })
    });
  }

  const briefLines = [
    siteName,
    `Style: ${stylePack.code} ${stylePack.name}`,
    nav ? `Nav: ${nav}` : null,
    footer ? `Footer: ${footer}` : null,
    ...list.map((p) => `${p.name}: ${p.codes.join(", ")}`)
  ].filter(Boolean);

  files.push({
    path: "README.md",
    contents: `# ${siteName}

Generated from Kutello Marketing Solutions (KMS).

\`\`\`
${briefLines.join("\n")}
\`\`\`

\`\`\`bash
python3 -m http.server 4173
\`\`\`
`
  });
  files.push({ path: "css/site.css", contents: SITE_CSS });
  files.push({ path: "vercel.json", contents: VERCEL_JSON });

  return { files, style: stylePack, pages: list, name: siteName, nav, footer };
}

export function applyMerges(html, platform) {
  const p = typeof platform === "string" ? resolvePlatform(platform) : platform;
  if (!p) return html;
  let out = html;
  out = out.replace(/<span[^>]*data-merge=["']fname["'][^>]*>[\s\S]*?<\/span>/gi, p.fname);
  out = out.replace(/<span[^>]*data-merge=["']company["'][^>]*>[\s\S]*?<\/span>/gi, p.company);
  out = out.replace(/<span[^>]*data-merge=["']address["'][^>]*>[\s\S]*?<\/span>/gi, p.address);
  out = out.replace(/href=["']#unsub["']/gi, `href="${p.unsub}"`);
  out = out.replace(/href=["']#webview["']/gi, `href="${p.webview}"`);
  return out;
}

export function emailDocument({ title, preheader, inner, platform }) {
  const p = typeof platform === "string" ? resolvePlatform(platform) : platform;
  const preview = p ? p.preview || preheader : preheader;
  const body = applyMerges(inner, p);
  const pre = esc(preheader || "");
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${esc(title)}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    html, body { margin: 0 !important; padding: 0 !important; height: 100% !important; width: 100% !important; }
    * { -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; display: block; }
    a { text-decoration: none; }
    @media only screen and (max-width: 620px) {
      .wrapper { width: 100% !important; }
      .stack { display: block !important; width: 100% !important; }
      .px { padding-left: 20px !important; padding-right: 20px !important; }
      .hero-copy { font-size: 28px !important; line-height: 1.15 !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#f1eee6;width:100%;">
  <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${preview || pre}&zwnj;&nbsp;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f1eee6;">
    <tr>
      <td align="center" style="padding:24px 12px;">
${body}
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

export function assembleEmails({ pages, platform, name, library, header, footer }) {
  const pack = resolvePlatform(platform);
  if (!pack) throw new Error("Pick a platform: klaviyo or mailchimp.");
  const siteName = name || "Emails";
  const files = [];
  const missing = [];
  const chrome = [header, footer].filter(Boolean);
  for (const page of pages) {
    for (const code of [...chrome, ...page.codes]) {
      if (!library.has(code)) missing.push(code);
    }
  }
  if (missing.length) throw new Error(`Unknown section code(s): ${[...new Set(missing)].join(", ")}`);

  for (const page of pages) {
    const assembled = page.codes.filter((c) => c.startsWith("EML-"));
    if (assembled.length) {
      assembled.forEach((code) => {
        const item = library.get(code);
        files.push({
          path: slug(page.codes.length === 1 ? page.name : item.name),
          contents: emailDocument({
            title: `${page.name} · ${siteName}`,
            preheader: item.preheader || page.name,
            inner: item.html,
            platform: pack
          })
        });
      });
      continue;
    }
    const codes = [...(header ? [header] : []), ...page.codes, ...(footer ? [footer] : [])];
    if (!codes.length) continue;
    const inner = codes.map((code) => library.get(code).html).join("\n");
    const first = library.get(codes[0]);
    files.push({
      path: slug(page.name),
      contents: emailDocument({
        title: `${page.name} · ${siteName}`,
        preheader: first.preheader || page.name,
        inner,
        platform: pack
      })
    });
  }

  files.push({
    path: "README.md",
    contents: `# ${siteName} · ${pack.name}

Paste each HTML file into ${pack.name} as a coded template.

## ${pack.name}
${pack.id === "klaviyo"
    ? `1. Emails → Templates → Create template → **Code your own**\n2. Paste the HTML and save.\n3. Use in a campaign or flow.`
    : `1. Campaigns → Email → **Code your own** (or Templates → Create → Paste)\n2. Paste the HTML and save.\n3. Send a test to check merge tags.`}

Merge tags in these files are already ${pack.name}.
`
  });

  return { files, platform: pack, name: siteName };
}
