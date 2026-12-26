#!/usr/bin/env node
// Copies Akts Studio UI components (shadcn registry format) into this site.
//
//   node scripts/akts-ui.mjs <path-to-Akts-Studio/ui checkout> button card command ...
//
// What it does
//  - resolves each component's @akts/* registry dependencies (lib, dialog, ...)
//  - copies their files to src/registry/akts/<name>/..., so the components'
//    own imports (@/registry/akts/...) work unchanged with the "@" -> src alias
//  - writes src/registry/akts/akts.css: the token sheet (packages/tokens/dist/akts.css)
//    trimmed to the .akts-* rules the copied components can actually use
//  - writes src/registry/akts/SOURCE.json: the ui commit and the component list,
//    so the next sync knows what to refresh
//
// Run it again with no component names to refresh what SOURCE.json lists.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const [uiArg, ...asked] = process.argv.slice(2);
if (!uiArg) { console.error("usage: akts-ui.mjs <ui checkout> [component ...]"); process.exit(1); }
const ui = resolve(uiArg);
const site = process.cwd();
const outDir = join(site, "src/registry/akts");
const sourceFile = join(outDir, "SOURCE.json");
const prev = existsSync(sourceFile) ? JSON.parse(readFileSync(sourceFile, "utf8")) : { components: [] };
const wanted = asked.length ? [...new Set([...prev.components, ...asked])] : prev.components;

const registry = JSON.parse(readFileSync(join(ui, "registry.json"), "utf8"));
const byName = Object.fromEntries(registry.items.map((i) => [i.name, i]));
const npm = new Set();
const all = new Set();
const visit = (name) => {
  if (all.has(name)) return;
  const item = byName[name];
  if (!item) throw new Error(`not in registry: ${name}`);
  all.add(name);
  (item.dependencies || []).forEach((d) => npm.add(d));
  for (const dep of item.registryDependencies || []) {
    const m = String(dep).match(/^@akts\/(.+)$/) || String(dep).match(/\/r\/([^/]+)\.json$/);
    if (m) visit(m[1]);
  }
};
wanted.forEach(visit);

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
for (const name of all) {
  for (const f of byName[name].files) {
    if (!f.path.startsWith("registry/akts/")) continue; // tokens css handled below
    const to = join(outDir, f.path.slice("registry/akts/".length));
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, readFileSync(join(ui, f.path)));
  }
}

// ---- trim the token sheet to what the copied code can reach ----
const srcText = [];
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : /\.(tsx?|jsx?|css)$/.test(n) && srcText.push(readFileSync(p, "utf8")); } };
walk(join(site, "src"));
const text = srcText.join("\n");
const used = new Set(text.match(/akts-[a-z0-9-]+/g) || []);
// a class built at runtime (`akts-fx-${effect}`) leaves a prefix ending in "-": keep its whole family
const prefixes = [...text.matchAll(/(akts-[a-z0-9-]*-)\$\{/g)].map((m) => m[1]);
const classOk = (c) => used.has(c) || prefixes.some((p) => c.startsWith(p));
const selectorOk = (sel) => [...sel.matchAll(/\.(akts-[a-z0-9-]+)/g)].every((m) => classOk(m[1]));

// comments go first: a brace or comma inside one would confuse the walker below
const css = readFileSync(join(ui, "packages/tokens/dist/akts.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
// split a selector list on top-level commas only (not inside :is(), :where(), [attr="a,b"])
function splitSelectors(head) {
  const out = []; let depth = 0, quote = "", cur = "";
  for (const ch of head) {
    if (quote) { if (ch === quote) quote = ""; cur += ch; continue; }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    else if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
// minimal CSS block walker: keeps comments out, recurses into @media/@supports/@layer
function trim(input) {
  let out = "", i = 0;
  while (i < input.length) {
    if (input.startsWith("/*", i)) { const e = input.indexOf("*/", i + 2); i = e < 0 ? input.length : e + 2; continue; }
    const open = input.indexOf("{", i), semi = input.indexOf(";", i);
    if (open < 0) break;
    if (semi >= 0 && semi < open) { // @import / @charset style statement
      const stmt = input.slice(i, semi + 1).trim(); if (stmt) out += stmt + "\n"; i = semi + 1; continue;
    }
    const head = input.slice(i, open).trim();
    let depth = 1, j = open + 1;
    while (j < input.length && depth) { const ch = input[j]; if (input.startsWith("/*", j)) { j = input.indexOf("*/", j + 2) + 2; continue; } if (ch === "{") depth++; else if (ch === "}") depth--; j++; }
    const body = input.slice(open + 1, j - 1);
    i = j;
    if (!head) continue;
    if (/^@(media|supports|layer|container|starting-style)\b/.test(head)) {
      const inner = /^@layer\s+[\w-]+$/.test(head) && !body.includes("{") ? body : trim(body);
      if (inner.trim()) out += `${head}{${inner}}\n`;
      continue;
    }
    if (/^@(-webkit-)?keyframes\b/.test(head) || /^@property\b/.test(head) || /^@font-face\b/.test(head)) { out += `${head}{${body}}\n`; continue; }
    const keep = splitSelectors(head).filter(selectorOk);
    if (keep.length) out += `${keep.join(",")}{${body.trim()}}\n`;
  }
  return out;
}
let trimmed = trim(css);
// drop keyframes / @property nobody references any more
for (let pass = 0; pass < 2; pass++) {
  trimmed = trimmed.replace(/@(-webkit-)?keyframes\s+([\w-]+)\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}\n/g, (all, _w, name) => {
    const rest = trimmed.replace(all, "");
    return rest.includes(name) || text.includes(name) ? all : "";
  });
  trimmed = trimmed.replace(/@property\s+(--[\w-]+)\{[^{}]*\}\n/g, (all, name) => (trimmed.replace(all, "").includes(name) || text.includes(name) ? all : ""));
}
const commit = (() => { try { return execFileSync("git", ["-C", ui, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch { return "unknown"; } })();
writeFileSync(join(outDir, "akts.css"), `/* Akts Studio UI tokens + component styles, trimmed for this site by scripts/akts-ui.mjs. ui@${commit.slice(0, 7)}. Do not edit; re-run the script. */\n${trimmed}`);
writeFileSync(sourceFile, JSON.stringify({ repo: "Akts-Studio/ui", commit, components: wanted, copied: [...all].sort(), npm: [...npm].sort() }, null, 2) + "\n");
console.log(`copied ${all.size} items from ui@${commit.slice(0, 7)}; akts.css ${(css.length / 1024) | 0}KB -> ${(trimmed.length / 1024) | 0}KB`);
if (npm.size) console.log("npm deps these components need:", [...npm].join(" "));
