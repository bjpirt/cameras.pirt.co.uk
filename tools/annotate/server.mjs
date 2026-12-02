// Local photo annotation editor: `npm run annotate`, then open the printed URL.
// Serves the browser app and a small JSON API over the repo's content/ and
// raw-images/ folders. Listens on 127.0.0.1 only.
//
//   node tools/annotate/server.mjs [--root <dir>] [--port <n>]

import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import {
  parsePage,
  parseImageLine,
  formatImageLine,
  replaceLine,
  insertAfter,
  appendBlock,
  suggestName,
  validateSidecar,
  safeResolve,
  ConflictError,
  ValidationError,
  NAME_PATTERN,
} from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "../..");

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};
const ROOT = path.resolve(option("root", repo));
const PORT = Number(option("port", process.env.ANNOTATE_PORT || 4400));
const CACHE = path.join(ROOT, ".cache", "annotate-thumbs");
const PHOTO = /\.jpe?g$/i;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

// Fixed files outside the public folder that the app needs.
const STATIC_ALIASES = {
  "/lib/overlay.js": path.join(repo, "site/lib/overlay.js"),
  "/assets/style.css": path.join(repo, "site/assets/style.css"),
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const rel = (abs) => path.relative(ROOT, abs).split(path.sep).join("/");
const sidecarFor = (photoAbs) => photoAbs.replace(PHOTO, ".annotations.json");

async function walk(dir, test) {
  const out = [];
  let entries;
  try {
    entries = await fsp.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full, test)));
    else if (test(entry.name)) out.push(full);
  }
  return out;
}

async function writeAtomic(file, contents) {
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fsp.writeFile(temp, contents);
  await fsp.rename(temp, file);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 2_000_000) throw new HttpError(413, "Request too large");
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    throw new HttpError(400, "Request body is not valid JSON");
  }
}

function send(res, status, body, type = "application/json; charset=utf-8") {
  const data = typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(data);
}

async function sendFile(res, file, cache = "no-store") {
  const data = await fsp.readFile(file);
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": cache });
  res.end(data);
}

const pagePath = (relative) => {
  const abs = safeResolve(ROOT, relative, ["content"]);
  if (!abs.endsWith(".md")) throw new ValidationError("Not a Markdown page");
  return abs;
};

const photoPath = (relative) => {
  const abs = safeResolve(ROOT, relative, ["content"]);
  if (!PHOTO.test(abs)) throw new ValidationError("Not a JPEG photo");
  return abs;
};

async function readSidecar(photoAbs) {
  try {
    return JSON.parse(await fsp.readFile(sidecarFor(photoAbs), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw new HttpError(500, `Can't read ${rel(sidecarFor(photoAbs))}: ${error.message}`);
  }
}

// --- API handlers ---------------------------------------------------------

async function listPages() {
  const files = await walk(path.join(ROOT, "content"), (name) => name.endsWith(".md") && name !== "CLAUDE.md" && name !== "AGENTS.md");
  const pages = [];
  for (const file of files) {
    const { title, items } = parsePage(await fsp.readFile(file, "utf8"));
    pages.push({
      path: rel(file),
      title: title || path.basename(file, ".md"),
      photos: items.filter((item) => item.kind === "photo").length,
      placeholders: items.filter((item) => item.kind === "placeholder").length,
    });
  }
  return pages.sort((a, b) => a.path.localeCompare(b.path));
}

async function pageOutline(relative) {
  const abs = pagePath(relative);
  const { title, items } = parsePage(await fsp.readFile(abs, "utf8"));
  for (const item of items) {
    if (item.kind !== "photo") continue;
    const photoAbs = path.join(path.dirname(abs), item.src);
    item.file = rel(photoAbs);
    item.exists = fs.existsSync(photoAbs);
    const sidecar = item.exists ? await readSidecar(photoAbs).catch(() => null) : null;
    item.marks = sidecar && Array.isArray(sidecar.annotations) ? sidecar.annotations.length : 0;
  }
  return { path: rel(abs), title, items };
}

async function usedSources() {
  const sidecars = await walk(path.join(ROOT, "content"), (name) => name.endsWith(".annotations.json"));
  const used = new Set();
  for (const file of sidecars) {
    try {
      const data = JSON.parse(await fsp.readFile(file, "utf8"));
      if (data.source) used.add(data.source);
    } catch {
      // A broken sidecar shouldn't stop the listing.
    }
  }
  return used;
}

async function listRaw() {
  const files = await walk(path.join(ROOT, "raw-images"), (name) => PHOTO.test(name));
  const used = await usedSources();
  return files
    .map((file) => ({ file: rel(file), folder: rel(path.dirname(file)), name: path.basename(file), used: used.has(rel(file)) }))
    .sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }));
}

async function thumbnail(res, relative) {
  const abs = safeResolve(ROOT, relative);
  if (!PHOTO.test(abs)) throw new ValidationError("Not a JPEG photo");
  const stat = await fsp.stat(abs);
  const key = crypto.createHash("sha1").update(`${abs}:${stat.mtimeMs}:${stat.size}`).digest("hex");
  const cached = path.join(CACHE, `${key}.jpg`);
  if (!fs.existsSync(cached)) {
    await fsp.mkdir(CACHE, { recursive: true });
    const data = await sharp(abs).rotate().resize({ width: 320 }).jpeg({ quality: 72 }).toBuffer();
    await writeAtomic(cached, data);
  }
  await sendFile(res, cached, "private, max-age=86400");
}

async function getAnnotations(relative) {
  const abs = photoPath(relative);
  if (!fs.existsSync(abs)) throw new HttpError(404, "Photo not found");
  const existing = await readSidecar(abs);
  if (existing) return { exists: true, data: existing };
  const meta = await sharp(abs).metadata();
  return { exists: false, data: { width: meta.width, height: meta.height, annotations: [] } };
}

async function putAnnotations(relative, body) {
  const abs = photoPath(relative);
  if (!fs.existsSync(abs)) throw new HttpError(404, "Photo not found");
  const existing = await readSidecar(abs);
  const clean = validateSidecar({ ...body, source: body.source || existing?.source });
  await writeAtomic(sidecarFor(abs), `${JSON.stringify(clean, null, 2)}\n`);
  return { ok: true, data: clean };
}

async function putImageText(body) {
  const abs = pagePath(body.page);
  const text = await fsp.readFile(abs, "utf8");
  const current = parseImageLine(String(body.expect || ""));
  if (!current) throw new ValidationError("That line isn't a photo");
  const line = formatImageLine(String(body.alt ?? current.alt), current.src, String(body.caption ?? current.caption));
  await writeAtomic(abs, replaceLine(text, body.line, body.expect, line));
  return { ok: true, raw: line };
}

async function suggest(query) {
  const abs = pagePath(query.get("page"));
  let names = [];
  try {
    names = await fsp.readdir(path.join(path.dirname(abs), "images"));
  } catch {
    // No images folder yet: numbering starts at 01.
  }
  return { name: suggestName(names, query.get("description") || "") };
}

async function importPhoto(body) {
  const pageAbs = pagePath(body.page);
  const rawAbs = safeResolve(ROOT, String(body.raw || ""), ["raw-images"]);
  if (!PHOTO.test(rawAbs) || !fs.existsSync(rawAbs)) throw new ValidationError("Choose a raw JPEG to import");
  const name = String(body.name || "").trim();
  if (!NAME_PATTERN.test(name)) throw new ValidationError("Name must be lower-case letters, numbers and hyphens");
  const alt = String(body.alt || "").trim();
  if (!alt) throw new ValidationError("Alt text is required");

  const src = `images/${name}.jpg`;
  const destAbs = path.join(path.dirname(pageAbs), src);
  if (fs.existsSync(destAbs)) throw new HttpError(409, `${src} already exists`);

  // Work out the page change first, so a conflict leaves nothing half done.
  const text = await fsp.readFile(pageAbs, "utf8");
  const block = formatImageLine(alt, src, String(body.caption || ""));
  let updated;
  if (body.placeholderLine) updated = replaceLine(text, body.placeholderLine, body.expect, block);
  else if (body.afterLine) updated = insertAfter(text, body.afterLine, body.expect, block);
  else updated = appendBlock(text, block);

  await fsp.mkdir(path.dirname(destAbs), { recursive: true });
  // sharp drops EXIF, XMP and GPS metadata unless asked to keep it.
  const info = await sharp(rawAbs).rotate().resize({ width: 1800, withoutEnlargement: true }).jpeg({ quality: 85, mozjpeg: true }).toFile(destAbs);
  const sidecar = { source: rel(rawAbs), width: info.width, height: info.height, annotations: [] };
  await writeAtomic(sidecarFor(destAbs), `${JSON.stringify(sidecar, null, 2)}\n`);
  await writeAtomic(pageAbs, updated);
  return { ok: true, file: rel(destAbs), size: info.size, width: info.width, height: info.height };
}

// --- Routing --------------------------------------------------------------

async function route(req, res) {
  const url = new URL(req.url, "http://localhost");
  const q = url.searchParams;
  const method = req.method;
  const at = (m, p) => method === m && url.pathname === p;

  if (at("GET", "/api/pages")) return send(res, 200, await listPages());
  if (at("GET", "/api/page")) return send(res, 200, await pageOutline(q.get("path")));
  if (at("GET", "/api/raw")) return send(res, 200, await listRaw());
  if (at("GET", "/api/thumb")) return thumbnail(res, q.get("file"));
  if (at("GET", "/api/annotations")) return send(res, 200, await getAnnotations(q.get("photo")));
  if (at("PUT", "/api/annotations")) return send(res, 200, await putAnnotations(q.get("photo"), await readJson(req)));
  if (at("PUT", "/api/image-text")) return send(res, 200, await putImageText(await readJson(req)));
  if (at("GET", "/api/suggest-name")) return send(res, 200, await suggest(q));
  if (at("POST", "/api/import")) return send(res, 200, await importPhoto(await readJson(req)));

  if (method !== "GET") throw new HttpError(405, "Method not allowed");

  // Photos and raw images, by root-relative path.
  if (url.pathname.startsWith("/files/")) {
    const abs = safeResolve(ROOT, decodeURIComponent(url.pathname.slice("/files/".length)));
    if (!PHOTO.test(abs) || !fs.existsSync(abs)) throw new HttpError(404, "Not found");
    return sendFile(res, abs);
  }
  if (STATIC_ALIASES[url.pathname]) return sendFile(res, STATIC_ALIASES[url.pathname]);

  const publicDir = path.join(here, "public");
  const file = path.resolve(publicDir, `.${url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname)}`);
  if (!file.startsWith(publicDir + path.sep) || !fs.existsSync(file)) throw new HttpError(404, "Not found");
  return sendFile(res, file);
}

const server = http.createServer(async (req, res) => {
  try {
    await route(req, res);
  } catch (error) {
    const status = error instanceof HttpError ? error.status : error instanceof ConflictError ? 409 : error instanceof ValidationError ? 400 : 500;
    if (status === 500) console.error(error);
    if (!res.headersSent) send(res, status, { error: error.message });
    else res.end();
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Photo annotation editor: http://127.0.0.1:${PORT}/`);
  if (ROOT !== repo) console.log(`Working on ${ROOT}`);
});
