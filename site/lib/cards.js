import fs from "node:fs";

// The picture that stands for a page on cards: `image` from the front
// matter, then the first image in the page. Returns null if it has none.
export function cardImage(item, resolveHref) {
  const chosen = item.data.image || firstImage(item.inputPath);
  return chosen ? resolveHref(chosen, item.inputPath) : null;
}

function firstImage(inputPath) {
  const source = fs.readFileSync(inputPath, "utf8").replace(/<!--.*?-->/gs, "");
  const match = source.match(/!\[[^\]]*\]\(\s*([^\s)]+)/);
  return match ? match[1] : null;
}

// Entries for one home page section. Everything is shown until there are more than
// `limit`; then entries with `featured: <number>` come first, in number order, and
// the rest fill any places left.
export function pickFeatured(items, limit) {
  if (items.length <= limit) return items;
  const rank = (item) => item.data.featured ?? Infinity;
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (rank(a.item) === rank(b.item) ? a.index - b.index : rank(a.item) - rank(b.item)))
    .slice(0, limit)
    .map(({ item }) => item);
}

// Cameras grouped under their maker, both in alphabetical order.
export function groupByMaker(items) {
  const groups = new Map();
  for (const item of items) {
    const maker = item.data.maker || "Other";
    if (!groups.has(maker)) groups.set(maker, []);
    groups.get(maker).push(item);
  }
  return [...groups]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([maker, cameras]) => ({ maker, id: maker.toLowerCase().replace(/[^a-z0-9]+/g, "-"), cameras }));
}

// Sections of a camera page, from its navigation tree: one for each folder, with
// single pages that sit next to each other gathered into an untitled section.
export function guideSections(tree) {
  const sections = [];
  for (const node of tree?.children ?? []) {
    if (node.children.length) {
      sections.push({ title: node.title || node.label, url: node.title && !node.stub ? node.url : null, pages: node.children });
    } else if (sections.at(-1)?.single) {
      sections.at(-1).pages.push(node);
    } else {
      sections.push({ single: true, pages: [node] });
    }
  }
  return sections;
}
