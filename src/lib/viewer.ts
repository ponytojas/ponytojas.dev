type Point = { x: number; y: number };
type Slide = { src: string; alt: string; caption: string; trigger: HTMLElement };

const TAP_SLOP = 8;
const DOUBLE_TAP_MS = 300;
const MAX_SCALE = 5;

let teardown = () => {};

/**
 * Full-screen gallery for every [data-image-modal] button on the page.
 * Fingers: swipe sideways to change image, swipe down to close, pinch or
 * double-tap to zoom, drag to pan. Mouse: click to zoom, drag to pan.
 */
export const initializeViewer = () => {
  teardown();
  const viewer = document.querySelector<HTMLDialogElement>("[data-viewer]");
  if (!viewer) return;

  const find = <T extends Element>(selector: string) => viewer.querySelector<T>(selector)!;
  const stage = find<HTMLElement>("[data-stage]");
  const image = find<HTMLImageElement>("[data-image]");
  const count = find<HTMLElement>("[data-count]");
  const caption = find<HTMLElement>("[data-caption]");
  const zoomButton = find<HTMLButtonElement>("[data-zoom]");
  const steps = viewer.querySelectorAll<HTMLButtonElement>("[data-step]");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  const controller = new AbortController();
  const { signal } = controller;
  teardown = () => controller.abort();

  // The cover often repeats inside the article: keep one slide per file.
  const slides: Slide[] = [];
  document.querySelectorAll<HTMLElement>("[data-image-modal]").forEach((trigger) => {
    const src = trigger.dataset.fullSrc!;
    const alt = trigger.querySelector("img")?.alt ?? "";
    const text = trigger.nextElementSibling?.textContent?.trim();
    const known = slides.find((slide) => slide.src === src);
    if (!known) slides.push({ src, alt, caption: text || alt, trigger });
    else if (text) known.caption = text;
  });

  let index = 0;
  let scale = 1;
  let offset: Point = { x: 0, y: 0 };

  const render = (settle: boolean) => {
    image.toggleAttribute("data-settle", settle && !calm.matches);
    image.toggleAttribute("data-zoomed", scale > 1);
    image.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`;
    zoomButton.textContent = scale > 1 ? "Zoom out" : "Zoom in";
    zoomButton.setAttribute("aria-pressed", String(scale > 1));
  };

  const reach = (size: number, room: number) => Math.max(0, (size * scale - room) / 2);

  const clampOffset = () => {
    const x = reach(image.offsetWidth, stage.clientWidth);
    const y = reach(image.offsetHeight, stage.clientHeight);
    offset = { x: Math.min(x, Math.max(-x, offset.x)), y: Math.min(y, Math.max(-y, offset.y)) };
  };

  /** Position relative to the stage centre, the image's resting point. */
  const fromCentre = ({ x, y }: Point): Point => {
    const box = stage.getBoundingClientRect();
    return { x: x - box.left - box.width / 2, y: y - box.top - box.height / 2 };
  };

  /** Zooms while keeping the content under `anchor` in place. */
  const zoomTo = (next: number, anchor: Point = { x: 0, y: 0 }) => {
    const ratio = next / scale;
    offset = {
      x: anchor.x - (anchor.x - offset.x) * ratio,
      y: anchor.y - (anchor.y - offset.y) * ratio,
    };
    scale = next;
  };

  const reset = (settle: boolean) => {
    scale = 1;
    offset = { x: 0, y: 0 };
    viewer.style.opacity = "";
    render(settle);
  };

  const toggleZoom = (anchor?: Point) => {
    if (scale > 1) return reset(true);
    // Fill the screen height: on a phone that makes a wide capture readable.
    const fill = stage.clientHeight / Math.max(1, image.offsetHeight);
    zoomTo(Math.min(MAX_SCALE, Math.max(2, fill)), anchor);
    clampOffset();
    render(true);
  };

  const show = (next: number) => {
    index = next;
    const slide = slides[index];
    image.src = slide.src;
    image.alt = slide.alt;
    caption.textContent = slide.caption;
    count.textContent = `${index + 1} / ${slides.length}`;
    steps.forEach((step) => {
      step.disabled = !slides[index + Number(step.dataset.step)];
      step.style.opacity = step.disabled ? "0.3" : "";
    });
    reset(false);
    [slides[index - 1], slides[index + 1]].forEach((near) => {
      if (near) new Image().src = near.src;
    });
  };

  let stepping = false;
  let queued = 0;
  const step = async (direction: number) => {
    // Presses made during a transition add up and run afterwards.
    if (stepping) {
      queued += direction;
      return;
    }
    if (!slides[index + direction]) {
      queued = 0;
      return reset(true);
    }
    if (calm.matches) return show(index + direction);
    stepping = true;
    const travel = stage.clientWidth * direction;
    const from = image.style.transform;
    image.removeAttribute("data-settle");
    await image.animate([{ transform: from }, { transform: `translate3d(${-travel}px, 0, 0)` }], {
      duration: 140,
      easing: "ease-in",
      fill: "forwards",
    }).finished;
    image.getAnimations().forEach((animation) => animation.cancel());
    image.style.visibility = "hidden";
    show(index + direction);
    await image.decode().catch(() => {});
    image.style.visibility = "";
    image.animate(
      [
        { transform: `translate3d(${travel * 0.5}px, 0, 0)`, opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 200, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
    stepping = false;
    const next = Math.sign(queued);
    queued = viewer.open ? queued - next : 0;
    if (next && viewer.open) step(next);
  };

  document.addEventListener(
    "click",
    (event) => {
      const trigger =
        event.target instanceof Element && event.target.closest<HTMLElement>("[data-image-modal]");
      if (!trigger) return;
      show(
        Math.max(
          0,
          slides.findIndex(({ src }) => src === trigger.dataset.fullSrc),
        ),
      );
      viewer.showModal();
    },
    { signal },
  );

  find("[data-close]").addEventListener("click", () => viewer.close(), { signal });
  zoomButton.addEventListener("click", () => toggleZoom(), { signal });
  steps.forEach((button) =>
    button.addEventListener("click", () => step(Number(button.dataset.step)), { signal }),
  );
  viewer.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    },
    { signal },
  );
  viewer.addEventListener(
    "close",
    () => {
      reset(false);
      // Return to the image being looked at, not to the one that was opened.
      slides[index].trigger.focus({ preventScroll: true });
      slides[index].trigger.scrollIntoView({ block: "nearest", behavior: "instant" });
    },
    { signal },
  );
  window.addEventListener(
    "resize",
    () => {
      if (viewer.open) reset(false);
    },
    { signal },
  );

  stage.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      const next = Math.min(MAX_SCALE, Math.max(1, scale * Math.exp(-event.deltaY * 0.004)));
      zoomTo(next, fromCentre({ x: event.clientX, y: event.clientY }));
      clampOffset();
      render(false);
    },
    { signal, passive: false },
  );

  // Gestures
  const pointers = new Map<number, Point>();
  let start: Point = { x: 0, y: 0 };
  let startTime = 0;
  let travelled = false;
  let pinched = false;
  let axis: "x" | "y" | null = null;
  let lastTap = 0;

  const pair = () => {
    const [a, b] = [...pointers.values()];
    return {
      middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      distance: Math.hypot(a.x - b.x, a.y - b.y),
    };
  };

  stage.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0 || stepping) return;
      stage.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 1) {
        start = { x: event.clientX, y: event.clientY };
        startTime = event.timeStamp;
        travelled = false;
        pinched = false;
        axis = null;
      } else {
        pinched = true;
      }
    },
    { signal },
  );

  stage.addEventListener(
    "pointermove",
    (event) => {
      const last = pointers.get(event.pointerId);
      if (!last) return;
      const now = { x: event.clientX, y: event.clientY };

      if (pointers.size === 2) {
        const before = pair();
        pointers.set(event.pointerId, now);
        const after = pair();
        offset = {
          x: offset.x + after.middle.x - before.middle.x,
          y: offset.y + after.middle.y - before.middle.y,
        };
        zoomTo(
          Math.min(MAX_SCALE, Math.max(1, scale * (after.distance / Math.max(1, before.distance)))),
          fromCentre(after.middle),
        );
        return render(false);
      }

      pointers.set(event.pointerId, now);
      const dx = now.x - start.x;
      const dy = now.y - start.y;
      if (!travelled && Math.hypot(dx, dy) < TAP_SLOP) return;
      travelled = true;

      if (scale > 1) {
        offset = { x: offset.x + now.x - last.x, y: offset.y + now.y - last.y };
        clampOffset();
      } else if (!pinched) {
        axis ??= Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        // Resist where there is nothing to reach: past the ends, or upwards.
        const blocked = axis === "x" ? !slides[index - Math.sign(dx)] : dy < 0;
        const pull = (axis === "x" ? dx : dy) * (blocked ? 0.25 : 1);
        offset = axis === "x" ? { x: pull, y: 0 } : { x: 0, y: pull };
        if (axis === "y") viewer.style.opacity = String(1 - Math.max(0, dy) / 700);
      }
      render(false);
    },
    { signal },
  );

  const release = (event: PointerEvent) => {
    if (!pointers.delete(event.pointerId) || pointers.size) return;

    if (event.type === "pointercancel") return reset(true);
    if (pinched || scale > 1) {
      if (scale <= 1.05) return reset(true);
      if (travelled || pinched) {
        clampOffset();
        return render(true);
      }
    }

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (travelled) {
      const speed = Math.abs(axis === "x" ? dx : dy) / Math.max(1, event.timeStamp - startTime);
      if (axis === "x" && (Math.abs(dx) > stage.clientWidth * 0.25 || speed > 0.5))
        return void step(-Math.sign(dx));
      if (axis === "y" && dy > 0 && (dy > 120 || speed > 0.6)) return viewer.close();
      return reset(true);
    }

    const anchor = fromCentre({ x: event.clientX, y: event.clientY });
    if (event.pointerType === "mouse") return toggleZoom(anchor);
    if (event.timeStamp - lastTap < DOUBLE_TAP_MS) {
      lastTap = 0;
      return toggleZoom(anchor);
    }
    lastTap = event.timeStamp;
  };
  stage.addEventListener("pointerup", release, { signal });
  stage.addEventListener("pointercancel", release, { signal });
};
