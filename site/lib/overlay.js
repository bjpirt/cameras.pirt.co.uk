// Renders a photo's annotation sidecar (`<name>.annotations.json`) as an SVG
// overlay. Pure string output with no dependencies, so the site build and a
// browser-based editor can share it.
//
// Coordinates are in the photo's own pixels; the SVG's viewBox is the
// sidecar's width × height, so the overlay scales with the photo at any size.
// Each mark has a number (`n`) drawn as a badge; its label goes in the caption
// key rather than on the photo, so it stays legible on small screens.

const escapeXml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const fmt = (value) => Number(value.toFixed(1));

// Annotations sorted by their number, for the overlay and the caption key alike.
export function numberedMarks(data) {
  return (data.annotations || [])
    .filter((mark) => mark && mark.type)
    .slice()
    .sort((a, b) => (a.n ?? Infinity) - (b.n ?? Infinity));
}

// Where a mark's number badge sits: its own `badge` point, or a default by the shape.
export function badgePosition(mark) {
  if (Array.isArray(mark.badge)) return mark.badge;
  switch (mark.type) {
    case "circle":
      return [mark.x + mark.r * Math.SQRT1_2, mark.y - mark.r * Math.SQRT1_2];
    case "arrow":
      return mark.from;
    case "rect":
      return [mark.x, mark.y];
    default:
      return null;
  }
}

function arrowShape(mark, headLength) {
  const [x1, y1] = mark.from;
  const [x2, y2] = mark.to;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  // Stop the shaft at the base of the head so the line doesn't poke through its tip.
  const baseX = x2 - headLength * 0.8 * Math.cos(angle);
  const baseY = y2 - headLength * 0.8 * Math.sin(angle);
  const spread = Math.PI / 7;
  const left = [x2 - headLength * Math.cos(angle - spread), y2 - headLength * Math.sin(angle - spread)];
  const right = [x2 - headLength * Math.cos(angle + spread), y2 - headLength * Math.sin(angle + spread)];
  return {
    shaft: `M${fmt(x1)} ${fmt(y1)}L${fmt(baseX)} ${fmt(baseY)}`,
    head: `M${fmt(x2)} ${fmt(y2)}L${fmt(left[0])} ${fmt(left[1])}L${fmt(right[0])} ${fmt(right[1])}Z`,
  };
}

function markShape(mark, scale) {
  switch (mark.type) {
    case "circle":
      return { line: `<circle cx="${fmt(mark.x)}" cy="${fmt(mark.y)}" r="${fmt(mark.r)}"/>` };
    case "rect":
      return { line: `<rect x="${fmt(mark.x)}" y="${fmt(mark.y)}" width="${fmt(mark.w)}" height="${fmt(mark.h)}" rx="${fmt(scale * 6)}"/>` };
    case "arrow": {
      const { shaft, head } = arrowShape(mark, scale * 48);
      return { line: `<path d="${shaft}"/>`, head: `<path class="mark-head" d="${head}"/>` };
    }
    default:
      return null;
  }
}

export function renderOverlay(data) {
  const width = Number(data.width);
  const height = Number(data.height);
  if (!(width > 0 && height > 0)) throw new Error("Annotation sidecar needs a positive width and height");
  // Sizes for badges and arrowheads are relative to an 1800-pixel-wide photo.
  const scale = width / 1800;
  const badgeRadius = scale * 30;

  const parts = [];
  for (const mark of numberedMarks(data)) {
    const shape = markShape(mark, scale);
    if (!shape) continue;
    const style = mark.style === "warning" ? " mark--warning" : "";
    let group = `<g class="mark${style}">`;
    group += `<g class="mark-halo">${shape.line}</g><g class="mark-line">${shape.line}</g>`;
    if (shape.head) group += shape.head;
    const badge = mark.n != null ? badgePosition(mark) : null;
    if (badge) {
      group +=
        `<g class="mark-badge"><circle cx="${fmt(badge[0])}" cy="${fmt(badge[1])}" r="${fmt(badgeRadius)}"/>` +
        `<text x="${fmt(badge[0])}" y="${fmt(badge[1])}" font-size="${fmt(badgeRadius * 1.25)}">${escapeXml(mark.n)}</text></g>`;
    }
    group += "</g>";
    parts.push(group);
  }
  return `<svg class="photo-overlay" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${parts.join("")}</svg>`;
}

// The caption key: one list item per numbered, labelled mark, matching the badges.
// Marks without a number have no badge, so they have nothing to key against.
export function renderKey(data) {
  const items = numberedMarks(data)
    .filter((mark) => mark.n != null && mark.label)
    .map((mark) => `<li value="${escapeXml(mark.n)}">${escapeXml(mark.label)}</li>`);
  return items.length ? `<ol class="photo-key">${items.join("")}</ol>` : "";
}
