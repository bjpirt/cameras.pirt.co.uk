// Photo viewer: click a photo to see it fitted to the screen, click again to
// zoom to full size at the point clicked, click again to fit. Esc, the close
// button or a click outside the photo closes it. Without JavaScript the photo
// is a plain link to the full-size JPEG.
(() => {
  let dialog;
  let stage;
  let frame;
  let opener;
  let drag = null;

  function build() {
    dialog = document.createElement("dialog");
    dialog.className = "photo-viewer";
    dialog.setAttribute("aria-label", "Photo viewer");
    dialog.innerHTML =
      '<button type="button" class="photo-viewer-close" aria-label="Close">×</button>' +
      '<div class="photo-viewer-stage"></div>';
    document.body.append(dialog);
    stage = dialog.querySelector(".photo-viewer-stage");

    dialog.querySelector(".photo-viewer-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      stage.replaceChildren();
      opener?.focus({ preventScroll: true });
    });
    stage.addEventListener("click", onStageClick);
    stage.addEventListener("pointerdown", onPointerDown);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerup", onPointerUp);
    stage.addEventListener("pointercancel", onPointerUp);
  }

  function open(link) {
    if (!dialog) build();
    opener = link;
    frame = link.cloneNode(true);
    frame.className = "photo-viewer-frame";
    frame.removeAttribute("href");
    // Ask the browser for the largest version now the photo fills the screen.
    for (const el of frame.querySelectorAll("source, img")) el.setAttribute("sizes", "100vw");
    const img = frame.querySelector("img");
    img.loading = "eager";
    frame.style.setProperty("--photo-width", `${img.getAttribute("width") || 1800}px`);
    stage.classList.remove("is-zoomed");
    stage.replaceChildren(frame);
    dialog.showModal();
  }

  function toggleZoom(event) {
    const before = frame.getBoundingClientRect();
    const fx = (event.clientX - before.left) / before.width;
    const fy = (event.clientY - before.top) / before.height;
    const zooming = !stage.classList.contains("is-zoomed");
    stage.classList.toggle("is-zoomed", zooming);
    if (!zooming) return;
    // Keep the clicked point under the pointer after zooming in.
    const after = frame.getBoundingClientRect();
    stage.scrollLeft += after.left + fx * after.width - event.clientX;
    stage.scrollTop += after.top + fy * after.height - event.clientY;
  }

  function onStageClick(event) {
    if (drag?.moved) return;
    if (frame && frame.contains(event.target)) toggleZoom(event);
    else dialog.close();
  }

  // Drag to pan when zoomed. A drag that moves more than a few pixels isn't a click.
  function onPointerDown(event) {
    if (!stage.classList.contains("is-zoomed") || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false, id: event.pointerId };
  }

  function onPointerMove(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 5) {
      drag.moved = true;
      stage.setPointerCapture(drag.id);
      stage.classList.add("is-dragging");
    }
    if (drag.moved) {
      stage.scrollLeft = drag.left - dx;
      stage.scrollTop = drag.top - dy;
    }
  }

  function onPointerUp() {
    if (!drag) return;
    stage.classList.remove("is-dragging");
    // Let the click that follows this pointerup see `moved`, then clear it.
    const finished = drag;
    setTimeout(() => {
      if (drag === finished) drag = null;
    });
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a.photo-frame");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (typeof HTMLDialogElement !== "function") return;
    event.preventDefault();
    open(link);
  });
})();
