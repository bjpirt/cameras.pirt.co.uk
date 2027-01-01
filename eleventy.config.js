import fs from "node:fs";
import path from "node:path";
import markdownItAnchor from "markdown-it-anchor";
import { cardImage, groupByMaker, guideSections, pickFeatured } from "./site/lib/cards.js";
import { stepsPlugin } from "./site/lib/steps.js";
import { svgSizePlugin } from "./site/lib/svg-size.js";

const INPUT_DIR = "content";
const ASSET_EXTENSIONS = "png,jpg,jpeg,gif,svg,webp,avif,pdf";

// Sources are written with relative links to other .md files and to images
// beside them (see AGENTS.md). Pages are published with clean URLs, so
// "techniques/cleaning.md" becomes "/techniques/cleaning/" and its relative
// links would otherwise break. Every relative link is therefore resolved
// against the source file and rewritten as a root-relative URL.

const isExternal = (href) => /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(href);

// Path of a source file relative to the input directory, e.g. "techniques/cleaning.md".
function sourcePath(inputPath) {
  return path.posix.relative(INPUT_DIR, path.posix.normalize(inputPath.replace(/\\/g, "/")));
}

function mdPathToUrl(mdPath) {
  const withoutExt = mdPath.replace(/\.md$/, "");
  if (withoutExt === "index") return "/";
  if (withoutExt.endsWith("/index")) return `/${withoutExt.slice(0, -"index".length)}`;
  return `/${withoutExt}/`;
}

const brokenLinks = new Map();
// Source path -> set of .md source paths it links to, checked against unpublished pages after the build.
const pageLinks = new Map();
const unpublished = new Set();

function addTo(map, key, value) {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(value);
}

function resolveHref(href, inputPath) {
  if (!href || !inputPath || isExternal(href)) return href;
  const match = href.match(/^([^?#]*)(.*)$/);
  const [, target, suffix] = match;
  if (!target) return href;

  const fromDir = path.posix.dirname(sourcePath(inputPath));
  const resolved = path.posix.normalize(path.posix.join(fromDir, decodeURI(target)));

  if (!fs.existsSync(path.join(INPUT_DIR, resolved))) {
    addTo(brokenLinks, sourcePath(inputPath), href);
  } else if (resolved.endsWith(".md")) {
    addTo(pageLinks, sourcePath(inputPath), resolved);
  }

  const url = resolved.endsWith(".md") ? mdPathToUrl(resolved) : `/${resolved}`;
  return encodeURI(url) + suffix;
}

// A page that still holds the placeholder line is a stub; links to it are marked.
function isStub(inputPath) {
  return fs.existsSync(inputPath) && /^_To be written\._\s*$/m.test(fs.readFileSync(inputPath, "utf8"));
}

function linksToStub(href, inputPath) {
  if (!href || isExternal(href)) return false;
  const target = decodeURI(href.replace(/[?#].*$/, ""));
  return target.endsWith(".md") && isStub(path.join(path.dirname(inputPath), target));
}

function rewriteLinksPlugin(md) {
  md.core.ruler.push("rewrite_relative_links", (state) => {
    const inputPath = state.env?.page?.inputPath;
    if (!inputPath) return;
    const walk = (tokens) => {
      for (const token of tokens) {
        if (token.type === "link_open") {
          if (linksToStub(token.attrGet("href"), inputPath)) token.attrJoin("class", "is-stub");
          token.attrSet("href", resolveHref(token.attrGet("href"), inputPath));
        } else if (token.type === "image") {
          token.attrSet("src", resolveHref(token.attrGet("src"), inputPath));
        }
        if (token.children) walk(token.children);
      }
    };
    walk(state.tokens);
  });

  const renderImage = md.renderer.rules.image;
  md.renderer.rules.image = (tokens, index, options, env, renderer) => {
    const token = tokens[index];
    const title = token.attrGet("title") || "";
    if (!title.startsWith("interactive:")) return renderImage(tokens, index, options, env, renderer);

    const src = token.attrGet("src");
    const fallback = resolveHref(title.slice("interactive:".length), env.page.inputPath);
    if (!src.startsWith("/") || !src.endsWith(".svg") || !fallback.startsWith("/") || !fallback.endsWith(".svg")) {
      throw new Error(`Interactive diagrams require local SVG files: ${env.page.inputPath}`);
    }
    const svg = fs.readFileSync(path.join(INPUT_DIR, decodeURI(src.slice(1))), "utf8");
    const viewBox = svg.match(/\bviewBox="[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)"/);
    if (!viewBox || Number(viewBox[1]) <= 0 || Number(viewBox[2]) <= 0) {
      throw new Error(`Interactive SVG requires a valid viewBox: ${src}`);
    }
    const alt = md.utils.escapeHtml(renderer.renderInlineAsText(token.children, options, env));
    return `<span class="interactive-diagram"><iframe src="${md.utils.escapeHtml(src)}" title="${alt}" sandbox="allow-scripts" width="${viewBox[1]}" height="${viewBox[2]}" style="aspect-ratio: ${viewBox[1]} / ${viewBox[2]}"></iframe><img class="interactive-diagram-print" src="${md.utils.escapeHtml(fallback)}" alt="${alt}"></span>`;
  };
}

// Each section's index comes before its children, then numbered pages sort by path.
function guideSortKey(item, guideDir) {
  const rel = path.posix.relative(guideDir, sourcePath(item.inputPath));
  return rel.replace(/(^|\/)index\.md$/, "$1");
}

function guideDirOf(item) {
  const src = sourcePath(item.inputPath);
  const match = src.match(/^(in-depth-guides\/[^/]+)\//);
  return match ? match[1] : null;
}

export default function (eleventyConfig) {
  eleventyConfig.amendLibrary("md", (md) => {
    md.set({ html: true, typographer: true });
    md.use(markdownItAnchor, {
      permalink: markdownItAnchor.permalink.headerLink({ safariReaderFix: true }),
      level: [2, 3, 4],
    });
    md.use(rewriteLinksPlugin);
    // Wide tables scroll sideways, so they need to be reachable by keyboard.
    md.renderer.rules.table_open = () => '<table tabindex="0">\n';
  });

  eleventyConfig.amendLibrary("md", (md) => {
    md.use(stepsPlugin);
    md.use(svgSizePlugin, { inputDir: INPUT_DIR });
  });

  // Agent briefs live beside the content but are not part of the site.
  eleventyConfig.ignores.add(`${INPUT_DIR}/**/CLAUDE.md`);
  eleventyConfig.ignores.add(`${INPUT_DIR}/**/AGENTS.md`);

  // Pages with `published: false` are left out of the build and every collection.
  eleventyConfig.addPreprocessor("unpublished", "md", (data) => {
    if (data.published === false) {
      unpublished.add(sourcePath(data.page.inputPath));
      return false;
    }
  });

  eleventyConfig.addPassthroughCopy(`${INPUT_DIR}/**/*.{${ASSET_EXTENSIONS}}`);
  eleventyConfig.addPassthroughCopy({ "site/assets": "assets" });
  eleventyConfig.addWatchTarget("site/assets/");
  eleventyConfig.addWatchTarget("site/lib/");

  eleventyConfig.addGlobalData("layout", "layouts/page.njk");

  eleventyConfig.addCollection("pages", (api) =>
    api.getAll().filter((item) => item.inputPath.endsWith(".md")),
  );

  eleventyConfig.addCollection("cameraGuides", (api) =>
    api
      .getAll()
      .filter((item) => /\/in-depth-guides\/[^/]+\/index\.md$/.test(item.inputPath))
      .sort((a, b) => a.url.localeCompare(b.url)),
  );

  // All pages of the guide that `url` belongs to, in reading order.
  eleventyConfig.addFilter("guidePages", (collection, url) => {
    const page = collection.find((item) => item.url === url);
    const guideDir = page && guideDirOf(page);
    if (!guideDir) return [];
    return collection
      .filter((item) => guideDirOf(item) === guideDir)
      .sort((a, b) => guideSortKey(a, guideDir).localeCompare(guideSortKey(b, guideDir)));
  });

  // Navigation tree for one top-level section, built from the folder structure.
  eleventyConfig.addFilter("sectionTree", (collection, sectionUrl) => {
    const nodes = new Map();
    const nodeFor = (url) => {
      if (!nodes.has(url)) {
        const slug = url.split("/").at(-2) || "";
        const label = slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " ");
        nodes.set(url, { url, title: null, label, sortKey: url.slice(1), children: [] });
      }
      return nodes.get(url);
    };
    for (const item of collection) {
      if (!item.url || !item.url.startsWith(sectionUrl)) continue;
      const node = nodeFor(item.url);
      node.title = item.data.nav_title || item.data.title;
      node.stub = isStub(item.inputPath);
      node.item = item;
      node.sortKey = sourcePath(item.inputPath).replace(/(^|\/)index\.md$/, "$1");
    }
    for (const node of nodes.values()) {
      if (node.url === sectionUrl) continue;
      const parentUrl = node.url.replace(/[^/]+\/$/, "");
      nodeFor(parentUrl).children.push(node);
    }
    for (const node of nodes.values()) {
      node.children.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
    }
    return nodes.get(sectionUrl) || null;
  });

  // The pages above this one, from the home page down.
  eleventyConfig.addFilter("breadcrumbs", (collection, url) => {
    const titles = new Map(collection.map((item) => [item.url, item.data.nav_title || item.data.title]));
    const crumbs = [];
    let current = url.replace(/[^/]+\/$/, "");
    while (current && current !== "/") {
      if (titles.has(current)) crumbs.unshift({ url: current, title: titles.get(current) });
      current = current.replace(/[^/]+\/$/, "");
    }
    crumbs.unshift({ url: "/", title: "Home" });
    return url === "/" ? [] : crumbs;
  });

  // Second-level headings of a rendered page, for its contents list.
  eleventyConfig.addFilter("headings", (html) =>
    [...String(html).matchAll(/<h2 id="([^"]+)"[^>]*>(.*?)<\/h2>/gs)].map(([, id, inner]) => ({
      id,
      title: inner.replace(/<[^>]+>/g, "").trim(),
    })),
  );

  eleventyConfig.addFilter("pageByUrl", (collection, url) => collection.find((item) => item.url === url));

  // Pages whose front matter has `collection: <name>`, sorted by title. Camera pages are
  // the "camera" collection without needing to say so.
  eleventyConfig.addFilter("inCollection", (collection, name) =>
    collection
      .filter((item) => item.data.collection === name || (name === "camera" && item.data.type === "camera"))
      .sort((a, b) => String(a.data.title).localeCompare(String(b.data.title))),
  );

  eleventyConfig.addFilter("cardImage", (item) => cardImage(item, resolveHref));
  eleventyConfig.addFilter("pickFeatured", pickFeatured);
  eleventyConfig.addFilter("groupByMaker", groupByMaker);
  eleventyConfig.addFilter("guideSections", guideSections);

  // The page whose tree is shown beside `url`: the camera for a guide page, or the
  // section for one that holds folders of pages. Null if the page needs no such list.
  eleventyConfig.addFilter("sidebarRoot", (collection, url) => {
    const camera = url.match(/^(\/in-depth-guides\/[^/]+\/)./);
    if (camera) return camera[1];
    const [section] = url.match(/^\/[^/]+\//) || [];
    if (!section || section === "/in-depth-guides/") return null;
    return collection.some((item) => item.url?.startsWith(section) && item.url.split("/").length > 4) ? section : null;
  });

  // Front-matter links (e.g. prerequisites) are written like body links.
  eleventyConfig.addFilter("resolveLink", (href, inputPath) => resolveHref(href, inputPath));

  eleventyConfig.addFilter("topSection", (url) => (url.match(/^\/[^/]+\//) || ["/"])[0]);

  eleventyConfig.addFilter("isoDate", (value) => {
    if (!value) return "";
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toISOString().slice(0, 10);
  });

  // One printable page per deep-dive guide: every chapter and appendix in order.
  eleventyConfig.addTemplate(
    "guide-print.njk",
    `{% set guidePages = collections.pages | guidePages(guide.url) %}
<header class="print-cover">
  <h1>{{ guide.data.title }}</h1>
  <p>Complete guide for printing. Generated {{ page.date | isoDate }}.</p>
</header>
{% for chapter in guidePages %}{% if chapter.url != guide.url %}
<section class="print-chapter" id="chapter-{{ loop.index }}">
  {{ chapter.content | safe }}
</section>
{% endif %}{% endfor %}`,
    {
      layout: "layouts/print.njk",
      pagination: { data: "collections.cameraGuides", size: 1, alias: "guide" },
      permalink: (data) => `${data.guide.url}print/`,
      eleventyComputed: { title: (data) => `${data.guide.data.title} (print)` },
      eleventyExcludeFromCollections: true,
    },
  );

  eleventyConfig.on("eleventy.before", () => {
    brokenLinks.clear();
    pageLinks.clear();
    unpublished.clear();
  });

  eleventyConfig.on("eleventy.after", () => {
    if (brokenLinks.size > 0) {
      console.warn("[cameras] Relative links pointing at missing files:");
      for (const [file, hrefs] of brokenLinks) {
        for (const href of hrefs) console.warn(`  ${file}: ${href}`);
      }
    }
    const toUnpublished = [];
    for (const [file, targets] of pageLinks) {
      if (unpublished.has(file)) continue;
      for (const target of targets) {
        if (unpublished.has(target)) toUnpublished.push(`  ${file}: ${target}`);
      }
    }
    if (toUnpublished.length > 0) {
      console.warn("[cameras] Links to unpublished pages (these will 404):");
      for (const line of toUnpublished) console.warn(line);
    }
    if (unpublished.size > 0) {
      console.log(`[cameras] Skipped ${unpublished.size} unpublished page(s).`);
    }
  });

  return {
    dir: {
      input: INPUT_DIR,
      includes: "../site/_includes",
      data: "../site/_data",
      output: "_site",
    },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
