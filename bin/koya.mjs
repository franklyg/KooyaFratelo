#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  STYLES,
  PAGE_FILES,
  parseBrief,
  parsePageString,
  normalizeChrome,
  resolveStyle,
  resolvePlatform,
  detectKind,
  splitBriefPages,
  prefixFiles,
  indexFromHtml,
  assembleSite,
  assembleEmails,
  filesForCodes
} from "../js/koya-core.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGES_DIR = path.join(ROOT, "pages");

function help() {
  console.log(`
Kutello Marketing Solutions (KMS) builder

Two libraries: Web (NAV, HER, …) and Email (EHD, EHR, EML, …).
Non-tech: Web → Build a site. Email → Build emails.

Website
  node bin/koya.mjs build --out ../my-site --style STY-03 \\
    --nav NAV-01 --footer FTR-01 \\
    --page "Home:HER-03,FEA-01,SOC-03,CTA-01" \\
    --page "About:CON-01,TEM-02" \\
    --page "Contact:FRM-01"

  node bin/koya.mjs build --out ../my-site --brief examples/site-brief.txt

Email (Klaviyo or Mailchimp)
  node bin/koya.mjs email --out ../emails --platform klaviyo --brief examples/email-brief.txt
  node bin/koya.mjs email --out ../emails --platform mailchimp --page "Welcome:EML-01"

Full kit (site + emails)
  node bin/koya.mjs kit --out ../acme-kit --platform klaviyo --brief examples/kit-brief.txt

  node bin/koya.mjs list
  node bin/koya.mjs styles

Flags
  -o, --out       Folder for the new project (required)
  -p, --page      Repeatable. "Name:CODE,CODE,CODE"
  -s, --style     STY-01 … STY-05
  -n, --name      Site or brand title
  -b, --brief     Text file (Nav/Footer are global, not per page)
  --nav           NAV-01 … NAV-10 (applied to every page)
  --footer        FTR-01 … FTR-08 (applied to every page)
  --platform      klaviyo | mailchimp  (email command)
  --wire          Rewrite nav links to generated pages (default)
  --no-wire       Leave demo nav links
`);
}

function parseArgs(argv) {
  const args = {
    cmd: "help",
    pages: [],
    style: "default",
    out: null,
    name: "Site",
    brief: null,
    wire: true,
    nav: null,
    footer: null,
    platform: null
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "build" || a === "email" || a === "kit" || a === "list" || a === "styles" || a === "help") args.cmd = a;
    else if (a === "--out" || a === "-o") args.out = argv[++i];
    else if (a === "--style" || a === "-s") args.style = argv[++i];
    else if (a === "--name" || a === "-n") args.name = argv[++i];
    else if (a === "--page" || a === "-p") args.pages.push(argv[++i]);
    else if (a === "--brief" || a === "-b") args.brief = argv[++i];
    else if (a === "--nav") args.nav = argv[++i];
    else if (a === "--footer") args.footer = argv[++i];
    else if (a === "--platform") args.platform = argv[++i];
    else if (a === "--wire") args.wire = true;
    else if (a === "--no-wire") args.wire = false;
    else if (a === "--help" || a === "-h") args.cmd = "help";
    else if (!a.startsWith("-") && args.cmd === "help") args.cmd = a;
  }
  return args;
}

function indexLibrary(codes) {
  const map = new Map();
  const files = codes && codes.length
    ? filesForCodes(codes)
    : Object.values(PAGE_FILES);
  const unique = [...new Set(files)];
  for (const rel of unique) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    indexFromHtml(fs.readFileSync(full, "utf8"), map);
  }
  return map;
}

function ensureOutDir(out) {
  const resolved = path.resolve(process.cwd(), out);
  const rootResolved = path.resolve(ROOT);
  if (resolved === rootResolved) {
    throw new Error("Refusing to write into the library folder. Pick a separate --out path.");
  }
  if (rootResolved.startsWith(resolved + path.sep)) {
    throw new Error("Refusing to write above the library in a way that would overwrite it.");
  }
  return resolved;
}

function writeFiles(out, files) {
  fs.mkdirSync(out, { recursive: true });
  for (const file of files) {
    const dest = path.join(out, file.path);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, file.contents);
  }
}

function copyAsset(fromRel, toAbs) {
  fs.mkdirSync(path.dirname(toAbs), { recursive: true });
  fs.copyFileSync(path.join(ROOT, fromRel), toAbs);
}

function loadBrief(args) {
  let pages = args.pages.map(parsePageString);
  let parsed = {
    pages,
    style: args.style,
    name: args.name,
    nav: args.nav,
    footer: args.footer,
    emailHeader: null,
    emailFooter: null,
    platform: args.platform,
    type: args.cmd === "email" ? "email" : null
  };
  if (args.brief) {
    const fromFile = parseBrief(fs.readFileSync(path.resolve(process.cwd(), args.brief), "utf8"));
    parsed = {
      pages: fromFile.pages.length ? fromFile.pages : pages,
      style: fromFile.style || parsed.style,
      name: fromFile.name || parsed.name,
      nav: fromFile.nav || parsed.nav,
      footer: fromFile.footer || parsed.footer,
      emailHeader: fromFile.emailHeader || parsed.emailHeader,
      emailFooter: fromFile.emailFooter || parsed.emailFooter,
      platform: fromFile.platform || parsed.platform,
      type: fromFile.type || parsed.type
    };
  }
  return normalizeChrome(parsed);
}

function writeSiteAssets(out) {
  copyAsset("css/app.css", path.join(out, "css/app.css"));
  copyAsset("js/icons.js", path.join(out, "js/icons.js"));
  copyAsset("cli/site.js", path.join(out, "js/site.js"));
}

function buildSiteFromParsed(parsed, args, { nest } = {}) {
  const style = resolveStyle(parsed.style);
  if (!style) throw new Error(`Unknown style "${parsed.style}". Try STY-01 … STY-05.`);
  const { sitePages } = splitBriefPages(parsed);
  if (!sitePages.length) throw new Error("Add at least one website page to the brief.");
  const codes = [parsed.nav, parsed.footer, ...sitePages.flatMap((p) => p.codes)].filter(Boolean);
  const library = indexLibrary(codes);
  const result = assembleSite({
    pages: sitePages,
    nav: parsed.nav,
    footer: parsed.footer,
    style: style.id,
    name: parsed.name,
    library,
    wire: args.wire
  });
  const files = nest ? prefixFiles(result.files, "site") : result.files;
  return { ...result, files };
}

function buildEmailFromParsed(parsed, args, { nest } = {}) {
  const { emailPages } = splitBriefPages(parsed);
  if (!emailPages.length) throw new Error("Add at least one email to the brief.");
  const platform = resolvePlatform(parsed.platform || args.platform);
  if (!platform) throw new Error("Email builds need --platform klaviyo or mailchimp.");
  const codes = [parsed.emailHeader, parsed.emailFooter, ...emailPages.flatMap((p) => p.codes)].filter(Boolean);
  const library = indexLibrary(codes);
  const result = assembleEmails({
    pages: emailPages,
    platform: platform.id,
    name: parsed.name,
    library,
    header: parsed.emailHeader,
    footer: parsed.emailFooter
  });
  const files = nest ? prefixFiles(result.files, "emails") : result.files;
  return { ...result, files };
}

function buildSite(args) {
  const parsed = loadBrief(args);
  if (!args.out) throw new Error("Missing --out folder.");
  if (!parsed.pages.length) throw new Error("Add at least one --page or a --brief file.");
  if (detectKind(parsed) === "mixed") return buildKit(args, parsed);
  if (detectKind(parsed) === "email") return buildEmail(args);

  const result = buildSiteFromParsed(parsed, args);
  const out = ensureOutDir(args.out);
  writeFiles(out, result.files);
  writeSiteAssets(out);
  console.log(`Built ${result.name}`);
  console.log(`  Style   ${result.style.code} ${result.style.name}`);
  if (result.nav) console.log(`  Nav     ${result.nav}`);
  if (result.footer) console.log(`  Footer  ${result.footer}`);
  console.log(`  Output  ${out}`);
  result.pages.forEach((p) => console.log(`  ${p.file.padEnd(18)} ${p.codes.join(", ")}`));
}

function buildEmail(args, already) {
  const parsed = already || loadBrief({ ...args, cmd: "email" });
  if (!args.out) throw new Error("Missing --out folder.");
  if (!parsed.pages.length) throw new Error("Add at least one --page or a --brief file.");
  if (detectKind(parsed) === "mixed") return buildKit(args, parsed);

  const result = buildEmailFromParsed(parsed, args);
  const out = ensureOutDir(args.out);
  writeFiles(out, result.files);
  console.log(`Built ${result.name} for ${result.platform.name}`);
  console.log(`  Output  ${out}`);
  result.files.filter((f) => f.path.endsWith(".html")).forEach((f) => console.log(`  ${f.path}`));
}

function buildKit(args, already) {
  const parsed = already || loadBrief(args);
  if (!args.out) throw new Error("Missing --out folder.");
  const { sitePages, emailPages } = splitBriefPages(parsed);
  if (!sitePages.length && !emailPages.length) {
    throw new Error("Add website pages and/or emails to the brief.");
  }
  const files = [];
  let siteResult = null;
  let emailResult = null;
  if (sitePages.length) {
    siteResult = buildSiteFromParsed(parsed, args, { nest: true });
    files.push(...siteResult.files);
  }
  if (emailPages.length) {
    emailResult = buildEmailFromParsed(parsed, args, { nest: true });
    files.push(...emailResult.files);
  }
  const out = ensureOutDir(args.out);
  writeFiles(out, files);
  if (siteResult) writeSiteAssets(path.join(out, "site"));
  console.log(`Built kit ${parsed.name || "KMS"}`);
  console.log(`  Output  ${out}`);
  if (siteResult) siteResult.pages.forEach((p) => console.log(`  site/${p.file.padEnd(14)} ${p.codes.join(", ")}`));
  if (emailResult) {
    console.log(`  Emails  ${emailResult.platform.name}`);
    emailResult.files.filter((f) => f.path.endsWith(".html")).forEach((f) => console.log(`  ${f.path}`));
  }
}

function list() {
  const library = indexLibrary(null);
  const codes = [...library.keys()].sort();
  console.log(`${codes.length} sections\n`);
  let prefix = "";
  for (const code of codes) {
    const next = code.split("-")[0];
    if (next !== prefix) {
      prefix = next;
      console.log(`\n${prefix}`);
    }
    console.log(`  ${code.padEnd(8)} ${library.get(code).name}`);
  }
}

function styles() {
  STYLES.forEach((s) => console.log(`${s.code.padEnd(8)} ${s.id.padEnd(10)} ${s.name}`));
}

try {
  const args = parseArgs(process.argv);
  if (args.cmd === "list") list();
  else if (args.cmd === "styles") styles();
  else if (args.cmd === "build") buildSite(args);
  else if (args.cmd === "email") buildEmail(args);
  else if (args.cmd === "kit") buildKit(args);
  else help();
} catch (err) {
  console.error(err.message || err);
  process.exit(1);
}
