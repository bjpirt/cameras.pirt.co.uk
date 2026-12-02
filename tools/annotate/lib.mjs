// Pure helpers for the photo annotation editor: reading and editing page
// Markdown line by line, naming imported photos, validating annotation
// sidecars and keeping file paths inside the allowed folders.

import path from "node:path";

// One photo per line, as house style requires: ![alt](images/name.jpg "caption")
export const IMAGE_LINE = /^!\[((?:[^\]\\]|\\.)*)\]\((images\/[^)\s"]+\.jpe?g)(?:\s+"((?:[^"\\]|\\.)*)")?\)\s*$/i;
export const PLACEHOLDER = /<!--\s*TODO:\s*Photo:?\s*([\s\S]*?)\s*-->/;
const HEADING = /^(#{1,4})\s+(.+?)\s*#*\s*$/;

export class ConflictError extends Error {
  constructor(message = "The page has changed since it was loaded") {
    super(message);
    this.name = "ConflictError";
  }
}

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

const unescapeMd = (text) => text.replace(/\\(.)/g, "$1");
export const escapeAlt = (text) => String(text).replace(/[\\[\]]/g, "\\$&").replace(/\s*\n\s*/g, " ").trim();
export const escapeCaption = (text) => String(text).replace(/[\\"]/g, "\\$&").replace(/\s*\n\s*/g, " ").trim();

export function formatImageLine(alt, src, caption) {
  const title = caption && caption.trim() ? ` "${escapeCaption(caption)}"` : "";
  return `![${escapeAlt(alt)}](${src}${title})`;
}

export function parseImageLine(line) {
  const match = line.match(IMAGE_LINE);
  if (!match) return null;
  return { alt: unescapeMd(match[1]), src: match[2], caption: match[3] != null ? unescapeMd(match[3]) : "" };
}

export function frontMatterTitle(text) {
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  const title = fm && fm[1].match(/^title:\s*(.+)$/m);
  return title ? title[1].trim().replace(/^(["'])(.*)\1$/, "$2") : null;
}

// The page's headings, photos and photo placeholders in document order.
// Line numbers are 1-based. Front matter and fenced code blocks are skipped.
export function parsePage(text) {
  const lines = text.split("\n");
  const items = [];
  let i = 0;
  if (lines[0] === "---") {
    i = lines.indexOf("---", 1) + 1 || 0;
  }
  let inFence = false;
  for (; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const heading = line.match(HEADING);
    if (heading) {
      items.push({ kind: "heading", line: i + 1, level: heading[1].length, text: heading[2] });
      continue;
    }
    const image = parseImageLine(line);
    if (image) {
      items.push({ kind: "photo", line: i + 1, raw: line, ...image });
      continue;
    }
    const placeholder = line.match(PLACEHOLDER);
    if (placeholder) items.push({ kind: "placeholder", line: i + 1, raw: line, description: placeholder[1].trim() });
  }
  return { title: frontMatterTitle(text), items };
}

function checkLine(lines, line, expect) {
  if (!Number.isInteger(line) || line < 1 || line > lines.length) throw new ConflictError(`Line ${line} is no longer in the page`);
  if (lines[line - 1] !== expect) throw new ConflictError(`Line ${line} has changed since it was loaded`);
}

// Replaces one line, but only if it still reads `expect`.
export function replaceLine(text, line, expect, replacement) {
  const lines = text.split("\n");
  checkLine(lines, line, expect);
  lines[line - 1] = replacement;
  return lines.join("\n");
}

// Inserts a block after a line (checked against `expect`), separated by blank lines.
export function insertAfter(text, line, expect, block) {
  const lines = text.split("\n");
  checkLine(lines, line, expect);
  const after = lines.slice(line);
  const insert = ["", block];
  if (after.length && after[0].trim() !== "") insert.push("");
  lines.splice(line, 0, ...insert);
  return lines.join("\n");
}

export function appendBlock(text, block) {
  return `${text.replace(/\s*$/, "")}\n\n${block}\n`;
}

const STOP_WORDS = new Set(["a", "an", "the", "and", "or", "of", "with", "its", "it", "to", "in", "on", "at", "for", "from", "showing", "shown", "is", "are", "be", "this", "that"]);

export function slugify(description, maxWords = 5) {
  const words = String(description)
    .toLowerCase()
    .replace(/['’]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !STOP_WORDS.has(word));
  return words.slice(0, maxWords).join("-").slice(0, 48).replace(/-+$/, "") || "photo";
}

// Next two-digit prefix after the highest one already used in the folder.
export function nextPrefix(existingNames) {
  const highest = existingNames.reduce((max, name) => {
    const match = name.match(/^(\d+)-/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return String(highest + 1).padStart(2, "0");
}

export function suggestName(existingNames, description) {
  return `${nextPrefix(existingNames)}-${slugify(description || "photo")}`;
}

export const NAME_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/;

const finite = (value, what) => {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new ValidationError(`${what} must be a number`);
  return Math.round(value * 10) / 10;
};
const point = (value, what) => {
  if (!Array.isArray(value) || value.length !== 2) throw new ValidationError(`${what} must be [x, y]`);
  return [finite(value[0], `${what} x`), finite(value[1], `${what} y`)];
};

// Returns a cleaned copy of a sidecar, or throws ValidationError. Unknown keys are dropped.
export function validateSidecar(data) {
  if (!data || typeof data !== "object") throw new ValidationError("Sidecar must be an object");
  const width = finite(data.width, "width");
  const height = finite(data.height, "height");
  if (width <= 0 || height <= 0) throw new ValidationError("width and height must be positive");
  if (!Array.isArray(data.annotations)) throw new ValidationError("annotations must be a list");
  const clean = {};
  if (typeof data.source === "string" && data.source) clean.source = data.source;
  clean.width = width;
  clean.height = height;
  clean.annotations = data.annotations.map((mark, index) => {
    const what = `Mark ${index + 1}`;
    if (!mark || typeof mark !== "object") throw new ValidationError(`${what} must be an object`);
    let out;
    switch (mark.type) {
      case "circle": {
        const r = finite(mark.r, `${what} r`);
        if (r <= 0) throw new ValidationError(`${what} r must be positive`);
        out = { type: "circle", x: finite(mark.x, `${what} x`), y: finite(mark.y, `${what} y`), r };
        break;
      }
      case "arrow":
        out = { type: "arrow", from: point(mark.from, `${what} from`), to: point(mark.to, `${what} to`) };
        break;
      case "rect": {
        const w = finite(mark.w, `${what} w`);
        const h = finite(mark.h, `${what} h`);
        if (w <= 0 || h <= 0) throw new ValidationError(`${what} size must be positive`);
        out = { type: "rect", x: finite(mark.x, `${what} x`), y: finite(mark.y, `${what} y`), w, h };
        break;
      }
      default:
        throw new ValidationError(`${what} has an unknown type`);
    }
    if (mark.n != null) {
      if (!Number.isInteger(mark.n) || mark.n < 1) throw new ValidationError(`${what} number must be a positive whole number`);
      out.n = mark.n;
    }
    if (mark.style != null && mark.style !== "" && mark.style !== "default") {
      if (mark.style !== "warning") throw new ValidationError(`${what} style must be warning or empty`);
      out.style = "warning";
    }
    if (mark.badge != null) out.badge = point(mark.badge, `${what} badge`);
    if (mark.label != null) {
      if (typeof mark.label !== "string") throw new ValidationError(`${what} label must be text`);
      if (mark.label.trim()) out.label = mark.label.trim();
    }
    return out;
  });
  return clean;
}

// Resolves a root-relative path, refusing anything outside the allowed top-level folders.
export function safeResolve(root, relative, allowed = ["content", "raw-images"]) {
  if (typeof relative !== "string" || !relative || relative.includes("\0") || path.isAbsolute(relative)) {
    throw new ValidationError("Invalid path");
  }
  const resolved = path.resolve(root, relative);
  const ok = allowed.some((top) => {
    const base = path.resolve(root, top);
    return resolved === base || resolved.startsWith(base + path.sep);
  });
  if (!ok) throw new ValidationError("Path is outside the allowed folders");
  return resolved;
}
