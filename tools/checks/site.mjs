// Checks the built site and its sources for problems that general tools miss:
// internal links, anchors and assets; front matter; and image files.
// Run `npm run build` first.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const CONTENT = "content";
const SITE = "_site";
const MAX_IMAGE_BYTES = 1024 * 1024;

const problems = [];
const report = (file, message) => problems.push(`${file}: ${message}`);
const filesIn = (dir, pattern) =>
  fs
    .readdirSync(dir, { recursive: true })
    .map((entry) => path.join(dir, entry))
    .filter((file) => pattern.test(file) && fs.statSync(file).isFile());

// Internal links, anchors and assets in the built pages.
const decode = (text) => text.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');
const pages = new Map(
  filesIn(SITE, /\.html$/).map((file) => {
    const html = fs.readFileSync(file, "utf8").replace(/<!--.*?-->/gs, "");
    return [file, { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))) }];
  }),
);

function targetFile(pathname) {
  const file = path.join(SITE, decodeURIComponent(pathname));
  return pathname.endsWith("/") ? path.join(file, "index.html") : file;
}

// Browsers match a fragment against ids as written, then percent-decoded.
const hasId = (ids, fragment) => ids.has(fragment) || ids.has(decodeURIComponent(fragment));

let linkCount = 0;
for (const [file, { html }] of pages) {
  const pageUrl = new URL(path.relative(SITE, file).replace(/index\.html$/, ""), "https://site.invalid/");
  const urls = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => decode(m[1]));
  for (const [, srcset] of html.matchAll(/\ssrcset="([^"]*)"/g)) {
    urls.push(...decode(srcset).split(",").map((part) => part.trim().split(/\s+/)[0]));
  }
  for (const [image] of html.matchAll(/<img\s[^>]*>/g)) {
    if (!/\salt="[^"]+"/.test(image)) report(file, `image has no description: ${image.match(/\ssrc="([^"]*)"/)?.[1]}`);
  }
  for (const href of new Set(urls)) {
    const url = new URL(href, pageUrl);
    if (url.origin !== pageUrl.origin) continue;
    linkCount += 1;
    const target = targetFile(url.pathname);
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
      report(file, `broken link to ${href}`);
    } else if (url.hash.length > 1 && pages.has(target) && !hasId(pages.get(target).ids, url.hash.slice(1))) {
      report(file, `link to ${href}, but that page has no such heading or id`);
    }
  }
}

// Front matter, as described in AGENTS.md.
const sources = filesIn(CONTENT, /\.md$/).filter((file) => !/(CLAUDE|AGENTS)\.md$/.test(file));
for (const file of sources) {
  const { data } = matter.read(file);
  if (!data.title) report(file, "front matter needs a title");
  if (typeof data.published !== "boolean") report(file, "front matter needs published: true or false");
  if (data.published && data.collection && !data.description) {
    report(file, "listed pages need a description in their front matter");
  }
}

// Images: nothing huge, and no photo metadata, which can include where a photo was taken.
const images = filesIn(CONTENT, /\.(png|jpe?g|gif|webp|avif|svg)$/i);
for (const file of images) {
  const { size } = fs.statSync(file);
  if (size > MAX_IMAGE_BYTES) report(file, `image is ${(size / 1024 / 1024).toFixed(1)} MB; the limit is 1 MB`);
  if (/\.jpe?g$/i.test(file) && fs.readFileSync(file).subarray(0, 65536).includes("Exif\0\0")) {
    report(file, "photo still contains Exif metadata; strip it before committing");
  }
}

console.log(`Checked ${linkCount} internal links on ${pages.size} pages, ${sources.length} sources and ${images.length} images.`);
if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):\n${problems.map((problem) => `  ${problem}`).join("\n")}`);
  process.exitCode = 1;
}
