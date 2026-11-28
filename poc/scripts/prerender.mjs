// Writes one prerendered static HTML file per route into dist/ so every page has real,
// crawlable content and its own <head> without executing JS. Runs after `vite build`
// (client) and `vite build --ssr src/entry-server.tsx` (server bundle in dist-ssr/).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

const { render, PAGE_META } = await import(
  pathToFileURL(resolve(root, "dist-ssr/entry-server.js")).href
);

// Read the template once: it is the client build's index.html and is never overwritten
// before every page has been rendered from it.
const template = readFileSync(resolve(root, "dist/index.html"), "utf8");

const marker = '<div id="root"></div>';
if (!template.includes(marker)) {
  throw new Error(`prerender: could not find '${marker}' in dist/index.html`);
}

const escapeAttr = (s) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeText = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Replace one tag's attribute value; throw if the tag is missing so a template change
// can't silently ship a page with another page's metadata.
function setAttr(html, tagPattern, attr, value) {
  const re = new RegExp(`(<${tagPattern}[^>]*?\\s${attr}=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`prerender: no match for <${tagPattern}> ${attr}`);
  return html.replace(re, (_, pre, post) => `${pre}${escapeAttr(value)}${post}`);
}

function applyMeta(html, meta) {
  const ogTitle = meta.ogTitle ?? meta.title;
  const ogDescription = meta.ogDescription ?? meta.description;
  const title = /<title>[^<]*<\/title>/;
  if (!title.test(html)) throw new Error("prerender: no match for <title>");
  let out = html.replace(title, () => `<title>${escapeText(meta.title)}</title>`);
  out = setAttr(out, 'meta\\s+name="description"', "content", meta.description);
  out = setAttr(out, 'meta\\s+property="og:title"', "content", ogTitle);
  out = setAttr(out, 'meta\\s+property="og:description"', "content", ogDescription);
  out = setAttr(out, 'meta\\s+property="og:url"', "content", meta.canonical);
  out = setAttr(out, 'meta\\s+name="twitter:title"', "content", ogTitle);
  out = setAttr(out, 'meta\\s+name="twitter:description"', "content", ogDescription);
  out = setAttr(out, 'link\\s+rel="canonical"', "href", meta.canonical);
  if (meta.jsonLd) {
    // "<" is escaped so the JSON can never close the script element.
    const json = JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c");
    out = out.replace("</head>", () => `<script type="application/ld+json">${json}</script>\n  </head>`);
  }
  return out;
}

for (const [path, meta] of Object.entries(PAGE_META)) {
  const html = applyMeta(template, meta).replace(
    marker,
    () => `<div id="root">${render(path)}</div>`
  );
  const file = path === "/" ? resolve(root, "dist/index.html") : resolve(root, `dist${path}/index.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log(`✓ Prerendered ${path === "/" ? "dist/index.html" : `dist${path}/index.html`}`);
}
