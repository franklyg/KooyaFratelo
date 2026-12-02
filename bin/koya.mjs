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
  indexFromHtml,
  assembleSite,
  assembleEmails,
  filesForCodes
} from "../js/koya-core.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGES_DIR = path.join(ROOT, "pages");

function help() {
  console.log(`
KooyaFratelo builder

Terminal (this CLI) stays available. Non-tech path: open pages/00-builder.html
in the library and upload a .txt brief.

Website
  node bin/koya.mjs build --out ../my-site --style STY-03 \\
    --nav NAV-01 --footer FTR-01 \\
    --page "Home:HER-03,FEA-01,SOC-03,CTA-01" \\
    --page "About:CON-01,TEM-02" \\
    --page "Contact:FRM-01"

  node bin/koya.mjs build --out ../my-site --brief brief.txt

Email (Klaviyo or Mailchimp)
  node bin/koya.mjs email --out ../emails --platform klaviyo --brief email.txt
  node bin/koya.mjs email --out ../emails --platform mailchimp --page "Welcome:EML-01"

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
    if (a === "build" || a === "email" || a === "list" || a === "styles" || a === "help") args.cmd = a;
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
      platform: fromFile.platform || parsed.platform,
      type: fromFile.type || parsed.type
    };
  }
  return normalizeChrome(parsed);
}

function buildSite(args) {
  const parsed = loadBrief(args);
  if (!args.out) throw new Error("Missing --out folder.");
  if (!parsed.pages.length) throw new Error("Add at least one --page or a --brief file.");
  const style = resolveStyle(parsed.style);
  if (!style) throw new Error(`Unknown style "${parsed.style}". Try STY-01 … STY-05.`);

  const codes = [
    parsed.nav,
    parsed.footer,
    ...parsed.pages.flatMap((p) => p.codes)
  ].filter(Boolean);
  const library = indexLibrary(codes);
  const result = assembleSite({
    pages: parsed.pages,
    nav: parsed.nav,
    footer: parsed.footer,
    style: style.id,
    name: parsed.name,
    library,
    wire: args.wire
  });
  const out = ensureOutDir(args.out);
  writeFiles(out, result.files);
  copyAsset("css/app.css", path.join(out, "css/app.css"));
  copyAsset("js/icons.js", path.join(out, "js/icons.js"));
  copyAsset("cli/site.js", path.join(out, "js/site.js"));

  console.log(`Built ${result.name}`);
  console.log(`  Style   ${result.style.code} ${result.style.name}`);
  if (result.nav) console.log(`  Nav     ${result.nav}`);
  if (result.footer) console.log(`  Footer  ${result.footer}`);
  console.log(`  Output  ${out}`);
  result.pages.forEach((p) => console.log(`  ${p.file.padEnd(18)} ${p.codes.join(", ")}`));
}

function buildEmail(args) {
  const parsed = loadBrief({ ...args, cmd: "email" });
  if (!args.out) throw new Error("Missing --out folder.");
  if (!parsed.pages.length) throw new Error("Add at least one --page or a --brief file.");
  const platform = resolvePlatform(parsed.platform || args.platform);
  if (!platform) throw new Error("Email builds need --platform klaviyo or mailchimp.");
  if (detectKind(parsed) === "mixed") {
    throw new Error("This brief mixes website and email codes. Split them into two briefs.");
  }
  const codes = parsed.pages.flatMap((p) => p.codes);
  const library = indexLibrary(codes);
  const result = assembleEmails({
    pages: parsed.pages,
    platform: platform.id,
    name: parsed.name,
    library
  });
  const out = ensureOutDir(args.out);
  writeFiles(out, result.files);
  console.log(`Built ${result.name} for ${result.platform.name}`);
  console.log(`  Output  ${out}`);
  result.files.filter((f) => f.path.endsWith(".html")).forEach((f) => console.log(`  ${f.path}`));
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
  else help();
} catch (err) {
  console.error(err.message || err);
  process.exit(1);
}
