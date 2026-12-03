const SKIP_EXT = /\.(pdf|zip|mp4|mp3|css|js|json|xml|woff2?|ico)(\?|$)/i;
const SKIP_PATH = /(logout|signout|cdn-cgi|wp-admin|wp-login|privacy|terms|cookie|legal)/i;
const SKIP_IMG = /(1x1|pixel|spacer|sprite|tracking|facebook\.com\/tr|google-analytics|doubleclick|gravatar|data:image\/svg)/i;
const CODE_RE = /^[A-Z]{2,3}-\d{2}$/;

export function normalizePublicUrl(input) {
  let raw = String(input || "").trim();
  if (!raw) throw new Error("Paste a public website URL.");
  if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
  const url = new URL(raw);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Use an http or https link.");
  }
  const host = url.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    /^(10\.|127\.|192\.168\.|169\.254\.|0\.)/.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
    host.includes(":")
  ) {
    throw new Error("Use a public website, not a local or private address.");
  }
  url.hash = "";
  return url.href;
}

export function safeHttpUrl(input, base) {
  try {
    const url = new URL(String(input || "").trim(), base);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    url.hash = "";
    return url.href;
  } catch (err) {
    return "";
  }
}

function decode(text) {
  return String(text || "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

function innerText(html) {
  return decode(
    String(html || "")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  );
}

function attr(tag, name) {
  const re = new RegExp(name + "\\s*=\\s*([\"'])([\\s\\S]*?)\\1", "i");
  const m = String(tag || "").match(re);
  return m ? decode(m[2]) : "";
}

function pickMeta(html, key) {
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`, "i")
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m) return decode(m[1]);
  }
  return "";
}

function unique(list, limit) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const key = String(item || "").trim();
    if (!key) continue;
    const id = key.toLowerCase();
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(key);
    if (limit && out.length >= limit) break;
  }
  return out;
}

function collectTags(html, tag) {
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const out = [];
  let match;
  while ((match = re.exec(html))) {
    const text = innerText(match[1]);
    if (text.length >= 2 && text.length <= 220) out.push(text);
  }
  return out;
}

function collectImages(html, base) {
  const found = [];
  const og = pickMeta(html, "og:image") || pickMeta(html, "twitter:image");
  if (og) found.push(safeHttpUrl(og, base));
  const imgRe = /<img\b([^>]*)>/gi;
  let match;
  while ((match = imgRe.exec(html))) {
    const src = attr(match[1], "src") || attr(match[1], "data-src") || "";
    const srcset = attr(match[1], "srcset");
    const firstSet = srcset.split(",")[0].trim().split(/\s+/)[0];
    found.push(safeHttpUrl(src, base), safeHttpUrl(firstSet, base));
  }
  const bgRe = /url\((['"]?)(https?:\/\/[^'")]+)\1\)/gi;
  while ((match = bgRe.exec(html))) found.push(match[2]);
  return unique(found.filter((href) => href && !SKIP_IMG.test(href) && !SKIP_EXT.test(href)), 24);
}

function collectLinks(html, base) {
  const origin = new URL(base).origin;
  const links = [];
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = re.exec(html))) {
    const href = safeHttpUrl(attr(match[1], "href"), base);
    if (!href) continue;
    const url = new URL(href);
    if (url.origin !== origin) continue;
    if (SKIP_EXT.test(url.pathname) || SKIP_PATH.test(url.pathname)) continue;
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (path === "/") continue;
    links.push({ href: url.origin + path, label: innerText(match[2]).slice(0, 40) });
  }
  return unique(links.map((l) => l.href), 8).map((href) => links.find((l) => l.href === href));
}

function brandName(html, host) {
  const site = pickMeta(html, "og:site_name") || pickMeta(html, "application-name");
  if (site) return site.slice(0, 48);
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "";
  const part = decode(title).split(/\s[|\-–—•·]\s/)[0];
  if (part && part.length < 48) return part;
  const name = String(host || "").replace(/^www\./, "").split(".")[0];
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : "Site";
}

async function defaultFetchPage(url) {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 9000) : null;
  try {
    const res = await fetch(url, {
      signal: ctrl ? ctrl.signal : undefined,
      headers: { Accept: "text/html,application/xhtml+xml" },
      redirect: "follow"
    });
    if (!res.ok) throw new Error("Could not read " + url);
    return await res.text();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function fetchHtmlProxied(url) {
  const attempts = [
    url,
    "https://api.allorigins.win/raw?url=" + encodeURIComponent(url),
    "https://corsproxy.io/?" + encodeURIComponent(url)
  ];
  let last = null;
  for (const href of attempts) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(href, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) {
        last = new Error("HTTP " + res.status);
        continue;
      }
      const text = await res.text();
      if (text && /<html|<!doctype html/i.test(text)) return text;
      last = new Error("Not HTML");
    } catch (err) {
      clearTimeout(timer);
      last = err;
    }
  }
  throw last || new Error("Could not read that site from the browser.");
}

function pagePack(html, pageUrl, label) {
  return {
    url: pageUrl,
    label: label || "Home",
    title: decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ""),
    headings: unique([...collectTags(html, "h1"), ...collectTags(html, "h2"), ...collectTags(html, "h3")], 16),
    paragraphs: unique(collectTags(html, "p").filter((t) => t.length >= 24), 18),
    images: collectImages(html, pageUrl)
  };
}

export async function extractSiteContent(url, options = {}) {
  const start = normalizePublicUrl(url);
  const fetchPage = options.fetchPage || defaultFetchPage;
  const maxPages = Math.max(1, Math.min(options.maxPages || 5, 6));
  const homeHtml = await fetchPage(start);
  const host = new URL(start).hostname;
  const pages = [pagePack(homeHtml, start, "Home")];
  const queue = collectLinks(homeHtml, start);
  for (const item of queue) {
    if (pages.length >= maxPages) break;
    try {
      const html = await fetchPage(item.href);
      pages.push(pagePack(html, item.href, item.label || "Page"));
    } catch (err) {
      continue;
    }
  }
  return {
    source: start,
    name: brandName(homeHtml, host),
    pages,
    headings: unique(pages.flatMap((p) => p.headings), 28),
    paragraphs: unique(pages.flatMap((p) => p.paragraphs), 36),
    images: unique(pages.flatMap((p) => p.images), 24)
  };
}

export const LIBRARY_URL = "https://kooyafratelo.vercel.app";

export function catalogLines(sections) {
  const skip = { ICO: true };
  return (sections || [])
    .filter((s) => s && s.code && !skip[String(s.code).split("-")[0]])
    .map((s) => s.code + " — " + s.name)
    .join("\n");
}

export function nameFromUrl(url) {
  try {
    const host = new URL(/^https?:\/\//i.test(url) ? url : "https://" + url).hostname.replace(/^www\./, "");
    const part = host.split(".")[0] || "";
    if (!part) return "";
    return part.charAt(0).toUpperCase() + part.slice(1);
  } catch (err) {
    return "";
  }
}

export function buildAiPrompt({ url, name, catalog, libraryUrl }) {
  const rawUrl = String(url || "").trim();
  const clientUrl = rawUrl || "(paste the client URL)";
  const brand = String(name || "").trim() || (rawUrl ? nameFromUrl(rawUrl) : "") || "(client name)";
  const library = String(libraryUrl || LIBRARY_URL).replace(/\/+$/, "");

  return `You are briefing a client mock for Kutello Marketing Solutions (KMS).

Open these two URLs:

1. CLIENT SITE (copy, images, sitemap, brand name)
   Name: ${brand}
   URL: ${clientUrl}

2. KMS SECTION LIBRARY (the only layouts you may use)
   ${library}
   Catalog: ${library}/index.html
   Build page: ${library}/pages/00-builder.html

Return a KMS brief for that client. Keep KMS type, color, and section HTML. Do not clone the client's CSS.

Rules:
- Use the client name "${brand}" in Name.
- Choose ONLY codes that exist in the KMS library (NAV, HER, FEA, CON, SOC, PRC, CTA, FRM, SLD, MED, TEM, BLG, SHP, FTR, STY).
- Pick one Style (STY-01 to STY-05), one Nav (NAV-*), one Footer (FTR-*).
- Build 3 to 6 pages. Home first. Add About, Work/Shop, Pricing, Journal, or Contact when the client site has them.
- Fill texts with the client's real words, tightened to each slot (eyebrow, heading, lede, buttons, cards, quotes).
- Fill images with real image URLs from the client site. Type-only sections get "images": [].
- Return ONLY JSON. No markdown. No commentary.

JSON shape:
{
  "name": "${brand}",
  "style": "STY-03",
  "nav": "NAV-01",
  "footer": "FTR-01",
  "pages": [
    {
      "name": "Home",
      "sections": [
        { "code": "HER-03", "texts": ["eyebrow", "headline", "lede", "Primary CTA", "Secondary CTA"], "images": ["https://…"] }
      ]
    }
  ]
}

KMS CATALOG:
${catalog || "(open " + library + ")"}
`;
}

function extractJson(text) {
  const raw = String(text || "").trim();
  if (!raw) return null;
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fence ? fence[1] : raw;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(body.slice(start, end + 1));
  } catch (err) {
    return null;
  }
}

function asCode(value) {
  const code = String(value || "").trim().toUpperCase();
  return CODE_RE.test(code) ? code : "";
}

export function normalizeAiBrief(raw, allowed) {
  const allow = allowed && allowed.length ? new Set(allowed.map((c) => String(c).toUpperCase())) : null;
  const ok = (code) => {
    const c = asCode(code);
    if (!c) return "";
    if (allow && !allow.has(c)) return "";
    return c;
  };
  const content = {};
  const pages = [];
  const list = Array.isArray(raw.pages) ? raw.pages : [];
  for (const page of list) {
    const name = String((page && page.name) || "Page").trim() || "Page";
    const sections = Array.isArray(page.sections)
      ? page.sections
      : (page.codes || []).map((code) => ({ code }));
    const codes = [];
    for (const section of sections) {
      const code = ok(section && (section.code || section));
      if (!code || code.startsWith("NAV-") || code.startsWith("FTR-") || code.startsWith("STY-")) continue;
      codes.push(code);
      const texts = Array.isArray(section.texts)
        ? section.texts.map((t) => String(t || "").trim()).filter(Boolean)
        : [];
      const images = Array.isArray(section.images)
        ? section.images.map((u) => safeHttpUrl(u)).filter(Boolean)
        : [];
      if (texts.length || images.length) content[code] = { texts, images };
    }
    if (codes.length) pages.push({ name, codes, file: name.toLowerCase() === "home" ? "index.html" : undefined });
  }
  let nav = ok(raw.nav);
  let footer = ok(raw.footer);
  let style = ok(raw.style);
  if (nav && !nav.startsWith("NAV-")) nav = "";
  if (footer && !footer.startsWith("FTR-")) footer = "";
  if (style && !style.startsWith("STY-")) style = "";
  return {
    name: String(raw.name || "").trim() || "Site",
    style: style || "STY-03",
    nav: nav || "NAV-01",
    footer: footer || "FTR-01",
    pages,
    content,
    type: "site"
  };
}

export function parseAiBrief(text, allowed) {
  const json = extractJson(text);
  if (!json || !Array.isArray(json.pages)) {
    throw new Error("Paste the JSON the AI returned (name, style, nav, footer, pages).");
  }
  const parsed = normalizeAiBrief(json, allowed);
  if (!parsed.pages.length) throw new Error("That JSON has no usable KMS section codes.");
  return parsed;
}

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function closeDiv(html, innerStart) {
  let i = innerStart;
  let depth = 1;
  while (i < html.length && depth > 0) {
    const open = html.indexOf("<div", i);
    const close = html.indexOf("</div>", i);
    if (close < 0) return html.length;
    if (open !== -1 && open < close) {
      depth += 1;
      i = open + 4;
    } else {
      depth -= 1;
      if (depth === 0) return close;
      i = close + 6;
    }
  }
  return html.length;
}

function setPhImage(openTag, url) {
  const href = esc(url);
  let tag = openTag;
  if (/\bclass="/i.test(tag)) {
    tag = tag.replace(/\bclass="([^"]*)"/i, (m, cls) => (
      /\bhas-photo\b/.test(cls) ? m : `class="${cls} has-photo"`
    ));
  } else {
    tag = tag.replace("<div", '<div class="has-photo"');
  }
  tag = tag.replace(/min-height:\s*[^;]+;?/gi, "");
  const bg = "background-image:url('" + String(url).replace(/'/g, "%27") + "')";
  if (/\bstyle="/i.test(tag)) {
    tag = tag.replace(/\bstyle="([^"]*)"/i, (m, style) => {
      const cleaned = String(style || "").replace(/;+$/, "").trim();
      return `style="${cleaned}${cleaned ? ";" : ""}${bg}"`;
    });
  } else {
    tag = tag.replace(/>$/, ` style="${bg}">`);
  }
  return tag + `<img class="ph-photo" alt="" src="${href}" />`;
}

function isCopyTag(tag, attrs) {
  const a = attrs || "";
  if (/nav-links|f-links|logo|data-nav-toggle|aria-label="Open menu"|type="search"/i.test(a)) return false;
  if (tag === "a" || tag === "button") return /\bbtn\b/.test(a);
  if (tag === "p" && /\btiny\b/.test(a)) return false;
  return true;
}

function replaceInner(inner, text) {
  const value = esc(text);
  if (!/<[a-z]/i.test(inner)) return value;
  if (/^\s*</.test(inner)) {
    const swapped = inner.replace(/>([^<]{2,})</, ">" + value + "<");
    if (swapped !== inner) return swapped;
  }
  return value;
}

function applyToSection(html, pack) {
  const texts = (pack && pack.texts) || [];
  const images = (pack && pack.images) || [];
  let t = 0;
  let i = 0;
  let out = html;
  out = out.replace(/<div\b([^>]*class="[^"]*\bph\b[^"]*"[^>]*)>/gi, (full) => {
    if (i >= images.length) return full;
    return setPhImage(full, images[i++]);
  });
  out = out.replace(/<img\b([^>]*)>/gi, (full, attrs) => {
    if (/\bph-photo\b/.test(attrs || "")) return full;
    if (i >= images.length) return full;
    const url = images[i++];
    if (/\bsrc=/i.test(attrs)) {
      return "<img" + attrs.replace(/\bsrc=(["'])[\s\S]*?\1/i, `src="${esc(url)}"`) + ">";
    }
    return `<img src="${esc(url)}"${attrs}>`;
  });
  out = out.replace(
    /<(h1|h2|h3|h4|p|blockquote|figcaption|a|button)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi,
    (full, tag, attrs, inner) => {
      if (t >= texts.length) return full;
      if (!isCopyTag(tag, attrs || "")) return full;
      if (/<svg|<use|<input/i.test(inner) && tag !== "p") return full;
      const next = texts[t++];
      return `<${tag}${attrs || ""}>${replaceInner(inner, next)}</${tag}>`;
    }
  );
  return out;
}

function applyBrand(html, name) {
  const brand = String(name || "").trim();
  if (!brand) return html;
  const letter = esc(brand.charAt(0).toUpperCase());
  return html.replace(/<span class="logo-mark">[\s\S]*?<\/span>/g, `<span class="logo-mark">${letter}</span>`);
}

export function applyContentToHtml(html, content, brand) {
  const pack = content || {};
  const hasPack = Object.keys(pack).length > 0;
  if (!hasPack) return applyBrand(html, brand);
  let out = "";
  const re = /<div\b([^>]*\bdata-code="([^"]+)"[^>]*)>/g;
  let last = 0;
  let match;
  while ((match = re.exec(html))) {
    out += html.slice(last, match.index);
    const open = match[0];
    const code = match[2];
    const innerStart = match.index + open.length;
    const innerEnd = closeDiv(html, innerStart);
    const inner = html.slice(innerStart, innerEnd);
    const next = pack[code] ? applyToSection(inner, pack[code]) : inner;
    out += open + next + "</div>";
    last = innerEnd + 6;
    re.lastIndex = last;
  }
  out += html.slice(last);
  return applyBrand(out, brand);
}

export const HERO_HEIGHTS = [
  { id: "compact", label: "Compact" },
  { id: "default", label: "Default" },
  { id: "tall", label: "Tall" },
  { id: "full", label: "Full screen" }
];

export function applyHeroHeights(html, heights) {
  const map = heights || {};
  return String(html || "").replace(/<div\b([^>]*\bdata-code="([^"]+)"[^>]*)>/g, (full, _attrs, code) => {
    const cleaned = full.replace(/\sdata-hero-h="[^"]*"/g, "");
    const size = map[code];
    if (!size || size === "default") return cleaned;
    return cleaned.replace(/\bdata-code="/, `data-hero-h="${size}" data-code="`);
  });
}

export function remapContentKey(map, from, to) {
  const next = Object.assign({}, map || {});
  const a = String(from || "").toUpperCase();
  const b = String(to || "").toUpperCase();
  if (!a || !b || a === b) return next;
  if (Object.prototype.hasOwnProperty.call(next, a)) {
    next[b] = next[a];
    delete next[a];
  }
  return next;
}

export function toAiJson(parsed, content) {
  const pack = content || (parsed && parsed.content) || {};
  return {
    name: (parsed && parsed.name) || "Site",
    style: (parsed && parsed.style) || "STY-03",
    nav: (parsed && parsed.nav) || "NAV-01",
    footer: (parsed && parsed.footer) || "FTR-01",
    pages: ((parsed && parsed.pages) || []).map((page) => ({
      name: page.name,
      sections: (page.codes || []).map((code) => {
        const item = pack[code] || {};
        return {
          code,
          texts: Array.isArray(item.texts) ? item.texts : [],
          images: Array.isArray(item.images) ? item.images : []
        };
      })
    }))
  };
}
