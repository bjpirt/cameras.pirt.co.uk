// The editing layer over the photo: hit areas, selection, handles, and drawing
// or moving marks with the pointer. Coordinates are photo pixels, the same as
// the sidecar and the site overlay.

import { badgePosition } from "/lib/overlay.js";

const NS = "http://www.w3.org/2000/svg";
const round = (v) => Math.round(v);
const clone = (v) => JSON.parse(JSON.stringify(v));

function el(name, attrs = {}) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

// `store` provides: data, selected, tool, numbering, select(index), begin(), changed(), end(), cancel(), nextNumber().
export function createCanvas(svg, store) {
  let drag = null;

  // Photo pixels per screen pixel, so handles stay a constant size on screen.
  const unit = () => {
    const width = svg.getBoundingClientRect().width;
    return width ? store.data.width / width : 1;
  };

  function toImage(event) {
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const p = point.matrixTransform(svg.getScreenCTM().inverse());
    return [p.x, p.y];
  }

  function handlesFor(mark) {
    switch (mark.type) {
      case "circle":
        return { r: [mark.x + mark.r, mark.y] };
      case "arrow":
        return { from: mark.from, to: mark.to };
      case "rect":
        return {
          nw: [mark.x, mark.y],
          ne: [mark.x + mark.w, mark.y],
          sw: [mark.x, mark.y + mark.h],
          se: [mark.x + mark.w, mark.y + mark.h],
        };
      default:
        return {};
    }
  }

  function hitShape(mark, index) {
    const common = { "data-index": index, "data-role": "mark" };
    switch (mark.type) {
      case "circle":
        return el("circle", { ...common, class: "hit", cx: mark.x, cy: mark.y, r: mark.r });
      case "arrow":
        return el("line", { ...common, class: "hit hit-stroke", x1: mark.from[0], y1: mark.from[1], x2: mark.to[0], y2: mark.to[1] });
      case "rect":
        return el("rect", { ...common, class: "hit hit-stroke", x: mark.x, y: mark.y, width: mark.w, height: mark.h });
      default:
        return null;
    }
  }

  function selectionShape(mark, pad) {
    switch (mark.type) {
      case "circle":
        return el("circle", { class: "selection", cx: mark.x, cy: mark.y, r: mark.r + pad });
      case "arrow":
        return el("line", { class: "selection", x1: mark.from[0], y1: mark.from[1], x2: mark.to[0], y2: mark.to[1] });
      case "rect":
        return el("rect", { class: "selection", x: mark.x - pad, y: mark.y - pad, width: mark.w + 2 * pad, height: mark.h + 2 * pad });
      default:
        return null;
    }
  }

  function render() {
    const data = store.data;
    svg.replaceChildren();
    svg.dataset.tool = store.tool;
    if (!data) return;
    svg.setAttribute("viewBox", `0 0 ${data.width} ${data.height}`);
    svg.setAttribute("preserveAspectRatio", "none");
    const u = unit();
    const scale = data.width / 1800;

    data.annotations.forEach((mark, index) => {
      const hit = hitShape(mark, index);
      if (hit) svg.append(hit);
      const badge = mark.n != null ? badgePosition(mark) : null;
      if (badge) svg.append(el("circle", { class: "hit", "data-index": index, "data-role": "mark", cx: badge[0], cy: badge[1], r: scale * 30 }));
    });

    const index = store.selected;
    const mark = index != null ? data.annotations[index] : null;
    if (!mark) return;
    const outline = selectionShape(mark, 6 * u);
    if (outline) svg.append(outline);
    const size = 6 * u;
    for (const [name, [x, y]] of Object.entries(handlesFor(mark))) {
      svg.append(el("rect", { class: "handle", "data-role": "handle", "data-handle": name, "data-index": index, x: x - size, y: y - size, width: size * 2, height: size * 2 }));
    }
    const badge = mark.n != null ? badgePosition(mark) : null;
    if (badge) {
      svg.append(el("circle", { class: "handle badge-handle", "data-role": "handle", "data-handle": "badge", "data-index": index, cx: badge[0], cy: badge[1], r: scale * 30 + 4 * u }));
    }
  }

  function newMark(type, [x, y]) {
    const base = store.numbering ? { n: store.nextNumber() } : {};
    if (type === "circle") return { type, x: round(x), y: round(y), r: 0, ...base };
    if (type === "arrow") return { type, from: [round(x), round(y)], to: [round(x), round(y)], ...base };
    return { type: "rect", x: round(x), y: round(y), w: 0, h: 0, ...base };
  }

  function applyDrag(p) {
    const mark = store.data.annotations[drag.index];
    const o = drag.orig;
    const [dx, dy] = [p[0] - drag.start[0], p[1] - drag.start[1]];
    if (Math.hypot(dx, dy) > 0) drag.moved = true;

    if (drag.mode === "create") {
      if (mark.type === "circle") mark.r = round(Math.hypot(dx, dy));
      else if (mark.type === "arrow") mark.to = [round(p[0]), round(p[1])];
      else setRect(mark, drag.start, p);
      return;
    }
    if (drag.mode === "move") {
      if (o.type === "arrow") {
        mark.from = [round(o.from[0] + dx), round(o.from[1] + dy)];
        mark.to = [round(o.to[0] + dx), round(o.to[1] + dy)];
      } else {
        mark.x = round(o.x + dx);
        mark.y = round(o.y + dy);
      }
      if (o.badge) mark.badge = [round(o.badge[0] + dx), round(o.badge[1] + dy)];
      return;
    }
    // Handle drags.
    const h = drag.handle;
    if (h === "badge") mark.badge = [round(p[0]), round(p[1])];
    else if (h === "r") mark.r = Math.max(1, round(Math.hypot(p[0] - o.x, p[1] - o.y)));
    else if (h === "from" || h === "to") mark[h] = [round(p[0]), round(p[1])];
    else {
      // Rectangle corner: the opposite corner stays put.
      const left = h.includes("w") ? p[0] : o.x;
      const right = h.includes("e") ? p[0] : o.x + o.w;
      const top = h.includes("n") ? p[1] : o.y;
      const bottom = h.includes("s") ? p[1] : o.y + o.h;
      setRect(mark, [left, top], [right, bottom]);
    }
  }

  function setRect(mark, a, b) {
    mark.x = round(Math.min(a[0], b[0]));
    mark.y = round(Math.min(a[1], b[1]));
    mark.w = Math.max(1, round(Math.abs(b[0] - a[0])));
    mark.h = Math.max(1, round(Math.abs(b[1] - a[1])));
  }

  function tooSmall(mark) {
    const min = 6 * unit();
    if (mark.type === "circle") return mark.r < min;
    if (mark.type === "arrow") return Math.hypot(mark.to[0] - mark.from[0], mark.to[1] - mark.from[1]) < min * 2;
    return mark.w < min || mark.h < min;
  }

  svg.addEventListener("pointerdown", (event) => {
    if (!store.data || event.button !== 0) return;
    const p = toImage(event);
    if (store.tool !== "select") {
      store.begin();
      const mark = newMark(store.tool, p);
      store.data.annotations.push(mark);
      const index = store.data.annotations.length - 1;
      drag = { mode: "create", index, start: p, orig: clone(mark), moved: false, id: event.pointerId };
      store.select(index, { quiet: true });
    } else {
      const target = event.target.closest("[data-role]");
      if (!target) {
        store.select(null);
        return;
      }
      const index = Number(target.dataset.index);
      // Double-click the badge handle to put the badge back in its default place.
      if (target.dataset.handle === "badge" && event.detail >= 2) {
        const mark = store.data.annotations[index];
        if (mark.badge) {
          store.begin();
          delete mark.badge;
          store.end();
        }
        return;
      }
      store.begin();
      store.select(index, { quiet: true });
      const orig = clone(store.data.annotations[index]);
      drag = target.dataset.role === "handle"
        ? { mode: "handle", handle: target.dataset.handle, index, start: p, orig, moved: false, id: event.pointerId }
        : { mode: "move", index, start: p, orig, moved: false, id: event.pointerId };
    }
    svg.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  svg.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    applyDrag(toImage(event));
    store.changed();
  });

  const finish = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const done = drag;
    drag = null;
    if (done.mode === "create") {
      const mark = store.data.annotations[done.index];
      if (tooSmall(mark)) {
        store.cancel();
        store.select(null);
        return;
      }
      store.end({ created: done.index });
      return;
    }
    if (done.moved) store.end();
    else store.cancel();
  };
  svg.addEventListener("pointerup", finish);
  svg.addEventListener("pointercancel", finish);

  new ResizeObserver(() => render()).observe(svg);

  return { render };
}
