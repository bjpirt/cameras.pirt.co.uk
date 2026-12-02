import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  parsePage,
  parseImageLine,
  formatImageLine,
  replaceLine,
  insertAfter,
  appendBlock,
  suggestName,
  nextPrefix,
  slugify,
  validateSidecar,
  safeResolve,
  ConflictError,
  ValidationError,
} from "./lib.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const topCover = "content/in-depth-guides/nikon-fe/04-disassembly-guides/01-remove-top-cover.md";

const sample = `---
title: "Sample page"
type: guide
---

# Sample page

## Wind lever

![The lever](images/01-lever.jpg "The lever, before")

<!-- TODO: Photo: the multi-exposure knob and its washer laid out in order. -->

\`\`\`
![not a photo](images/99-code.jpg)
\`\`\`

![No caption](images/02-no-caption.jpg)
`;

test("parsePage finds headings, photos and placeholders in order", () => {
  const { title, items } = parsePage(sample);
  assert.equal(title, "Sample page");
  assert.deepEqual(
    items.map((item) => [item.kind, item.line]),
    [
      ["heading", 6],
      ["heading", 8],
      ["photo", 10],
      ["placeholder", 12],
      ["photo", 18],
    ],
  );
  assert.equal(items[2].alt, "The lever");
  assert.equal(items[2].caption, "The lever, before");
  assert.equal(items[2].src, "images/01-lever.jpg");
  assert.equal(items[3].description, "the multi-exposure knob and its washer laid out in order.");
  assert.equal(items[4].caption, "");
});

test("parsePage reads the real remove-top-cover page", () => {
  const text = fs.readFileSync(path.join(repo, topCover), "utf8");
  const { title, items } = parsePage(text);
  assert.equal(title, "Remove the top cover");
  const photos = items.filter((item) => item.kind === "photo");
  assert.ok(photos.length >= 3, "at least the three wind-lever photos");
  assert.ok(photos.some((photo) => photo.src === "images/01-wind-lever-leatherette.jpg"));
  assert.ok(items.some((item) => item.kind === "placeholder"));
});

test("image lines round-trip with escapes", () => {
  const line = formatImageLine('Lever [left] side', "images/03-x.jpg", 'Caption with "quotes"');
  assert.equal(line, '![Lever \\[left\\] side](images/03-x.jpg "Caption with \\"quotes\\"")');
  const parsed = parseImageLine(line);
  assert.equal(parsed.alt, "Lever [left] side");
  assert.equal(parsed.caption, 'Caption with "quotes"');
  assert.equal(formatImageLine("Alt", "images/04-y.jpg", ""), "![Alt](images/04-y.jpg)");
});

test("replaceLine and insertAfter check the expected line", () => {
  const text = "one\ntwo\nthree\n";
  assert.equal(replaceLine(text, 2, "two", "TWO"), "one\nTWO\nthree\n");
  assert.throws(() => replaceLine(text, 2, "changed", "TWO"), ConflictError);
  assert.throws(() => replaceLine(text, 9, "two", "TWO"), ConflictError);
  assert.equal(insertAfter(text, 1, "one", "NEW"), "one\n\nNEW\n\ntwo\nthree\n");
  assert.equal(insertAfter("one\n\ntwo", 1, "one", "NEW"), "one\n\nNEW\n\ntwo");
  assert.equal(appendBlock("text\n\n\n", "NEW"), "text\n\nNEW\n");
});

test("suggested names continue the folder's numbering", () => {
  const names = ["01-wind-lever-leatherette.jpg", "02-wind-lever-cap-off.jpg", "03-wind-lever-removed.jpg", "notes.txt"];
  assert.equal(nextPrefix(names), "04");
  assert.equal(nextPrefix([]), "01");
  assert.equal(suggestName(names, "The multi-exposure knob and its washer laid out in order."), "04-multi-exposure-knob-washer-laid");
  assert.equal(slugify("???"), "photo");
});

test("suggested name for the real images folder", () => {
  const dir = path.join(repo, path.dirname(topCover), "images");
  const names = fs.readdirSync(dir);
  const expected = nextPrefix(names);
  assert.ok(suggestName(names, "multi-exposure knob").startsWith(`${expected}-`));
});

test("validateSidecar cleans good data and rejects bad data", () => {
  const clean = validateSidecar({
    source: "raw-images/disassembly/DSC00001.JPG",
    width: 1800,
    height: 1200,
    extra: "dropped",
    annotations: [
      { type: "circle", x: 10.04, y: 20, r: 5, n: 1, style: "warning", label: "  Ring  ", junk: true },
      { type: "arrow", from: [0, 0], to: [10, 10], n: 2, badge: [3, 4] },
      { type: "rect", x: 1, y: 2, w: 3, h: 4, style: "default", label: "" },
    ],
  });
  assert.deepEqual(clean, {
    source: "raw-images/disassembly/DSC00001.JPG",
    width: 1800,
    height: 1200,
    annotations: [
      { type: "circle", x: 10, y: 20, r: 5, n: 1, style: "warning", label: "Ring" },
      { type: "arrow", from: [0, 0], to: [10, 10], n: 2, badge: [3, 4] },
      { type: "rect", x: 1, y: 2, w: 3, h: 4 },
    ],
  });
  const base = { width: 1800, height: 1200 };
  assert.throws(() => validateSidecar({ ...base, annotations: [{ type: "star" }] }), ValidationError);
  assert.throws(() => validateSidecar({ ...base, annotations: [{ type: "circle", x: 1, y: 1, r: 0 }] }), ValidationError);
  assert.throws(() => validateSidecar({ ...base, annotations: [{ type: "circle", x: "1", y: 1, r: 2 }] }), ValidationError);
  assert.throws(() => validateSidecar({ ...base, annotations: [{ type: "arrow", from: [1], to: [1, 2] }] }), ValidationError);
  assert.throws(() => validateSidecar({ ...base, annotations: [{ type: "rect", x: 1, y: 1, w: 2, h: 2, n: 1.5 }] }), ValidationError);
  assert.throws(() => validateSidecar({ ...base, annotations: [{ type: "rect", x: 1, y: 1, w: 2, h: 2, style: "loud" }] }), ValidationError);
  assert.throws(() => validateSidecar({ width: 0, height: 10, annotations: [] }), ValidationError);
  assert.throws(() => validateSidecar({ width: 10, height: 10 }), ValidationError);
});

test("safeResolve keeps paths inside content/ and raw-images/", () => {
  const root = "/tmp/site";
  assert.equal(safeResolve(root, "content/a/images/x.jpg"), "/tmp/site/content/a/images/x.jpg");
  assert.equal(safeResolve(root, "raw-images/disassembly/DSC00001.JPG"), "/tmp/site/raw-images/disassembly/DSC00001.JPG");
  assert.throws(() => safeResolve(root, "../etc/passwd"), ValidationError);
  assert.throws(() => safeResolve(root, "content/../package.json"), ValidationError);
  assert.throws(() => safeResolve(root, "/etc/passwd"), ValidationError);
  assert.throws(() => safeResolve(root, "contentx/file"), ValidationError);
  assert.throws(() => safeResolve(root, ""), ValidationError);
});
