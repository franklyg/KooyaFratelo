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
  EML: "pages/17-email.html"
};

export const SITE_CSS = `body.site { background: var(--paper); }
body.site .lib-bar,
body.site .lib-side,
body.site .lib-styles { display: none !important; }
body.site [data-code] { display: block; }
body.site .device-bar { display: none; }
body.site .nav { position: sticky; top: 0; z-index: 40; background: var(--surface); }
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
  const parsed = { pages, style: null, name: null, nav: null, footer: null, platform: null, type: null };
  for (const line of String(text || "").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const kv = trimmed.match(/^([A-Za-z][A-Za-z ]*)\s*[:：=]\s*(.+)$/);
    if (!kv) continue;
    const key = kv[1].trim().toLowerCase().replace(/\s+/g, "");
    const value = kv[2].trim();
    const meta = META_KEYS[key];
    if (meta === "style") parsed.style = value;
    else if (meta === "name") parsed.name = value;
    else if (meta === "nav") parsed.nav = codesFromValue(value)[0] || value.toUpperCase();
    else if (meta === "footer") parsed.footer = codesFromValue(value)[0] || value.toUpperCase();
    else if (meta === "platform") parsed.platform = value;
    else if (meta === "type") parsed.type = value.toLowerCase();
    else if (/[A-Z]{2,3}-\d{2}/i.test(value)) pages.push(parsePageString(trimmed));
  }
  return parsed;
}

export function normalizeChrome(parsed) {
  let nav = parsed.nav && String(parsed.nav).toUpperCase();
  let footer = parsed.footer && String(parsed.footer).toUpperCase();
  const pages = (parsed.pages || []).map((page) => {
    const navs = page.codes.filter((c) => c.startsWith("NAV-"));
    const ftrs = page.codes.filter((c) => c.startsWith("FTR-"));
    if (!nav && navs[0]) nav = navs[0];
    if (!footer && ftrs[0]) footer = ftrs[0];
    return {
      ...page,
      codes: page.codes.filter((c) => !c.startsWith("NAV-") && !c.startsWith("FTR-"))
    };
  });
  return { ...parsed, nav: nav || null, footer: footer || null, pages };
}

export function isEmailBrief(parsed) {
  const type = String(parsed.type || "").toLowerCase();
  if (type === "email" || type === "emails" || type === "klaviyo" || type === "mailchimp") return true;
  if (parsed.platform) return true;
  const codes = (parsed.pages || []).flatMap((p) => p.codes);
  return codes.length > 0 && codes.every((c) => c.startsWith("EML-"));
}

export function detectKind(parsed) {
  const codes = (parsed.pages || []).flatMap((p) => p.codes);
  const hasEmail = codes.some((c) => c.startsWith("EML-"));
  const hasSite = codes.some((c) => !c.startsWith("EML-"));
  if (isEmailBrief(parsed) && !hasSite) return "email";
  if (hasEmail && hasSite) return "mixed";
  return "site";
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

export function wireLinks(html, pages) {
  const links = pages.map((p) => `<a href="${p.file}">${esc(p.name)}</a>`).join("");
  let out = html.replace(/<div class="nav-links"[^>]*>[\s\S]*?<\/div>/g, `<div class="nav-links">${links}</div>`);
  out = out.replace(/<div class="nav-links-mobile"[^>]*>[\s\S]*?<\/div>/g, `<div class="nav-links-mobile" hidden>${links}</div>`);
  out = out.replace(/<div class="f-links"[^>]*>[\s\S]*?<\/div>/g, `<div class="f-links">${links}</div>`);
  return out;
}

export function pageTemplate({ title, styleId, body }) {
  return `<!DOCTYPE html>
<html lang="en" data-style="${styleId}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="css/app.css" />
  <link rel="stylesheet" href="css/site.css" />
</head>
<body class="site">
${body}
  <script src="js/icons.js"></script>
  <script src="js/site.js"></script>
</body>
</html>
`;
}

function sectionHtml(library, code, pages, wire) {
  const item = library.get(code);
  if (!item) throw new Error(`Unknown section code: ${code}`);
  let html = stripDevice(item.html);
  if (wire) html = wireLinks(html, pages);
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
  for (const page of list) {
    const codes = [...(nav ? [nav] : []), ...page.codes, ...(footer ? [footer] : [])];
    const parts = codes.map((code) => sectionHtml(library, code, list, wire));
    files.push({
      path: page.file,
      contents: pageTemplate({
        title: `${page.name} · ${siteName}`,
        styleId: stylePack.id,
        body: parts.join("\n")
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

Generated from KooyaFratelo Library.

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

export function assembleEmails({ pages, platform, name, library }) {
  const pack = resolvePlatform(platform);
  if (!pack) throw new Error("Pick a platform: klaviyo or mailchimp.");
  const siteName = name || "Emails";
  const files = [];
  const missing = [];
  for (const page of pages) {
    for (const code of page.codes) {
      if (!library.has(code)) missing.push(code);
    }
  }
  if (missing.length) throw new Error(`Unknown section code(s): ${[...new Set(missing)].join(", ")}`);

  for (const page of pages) {
    page.codes.forEach((code, i) => {
      const item = library.get(code);
      const title = page.codes.length === 1 ? page.name : `${page.name} ${i + 1}`;
      const file = slug(title);
      files.push({
        path: file,
        contents: emailDocument({
          title: `${title} · ${siteName}`,
          preheader: item.preheader || title,
          inner: item.html,
          platform: pack
        })
      });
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
