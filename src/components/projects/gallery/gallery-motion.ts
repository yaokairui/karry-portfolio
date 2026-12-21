import { loadImage } from "../../ui/load-image";

export function mountGallery(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>("[data-corridor]");
  const frames = stage?.querySelector<HTMLElement>(".corridor-frames");
  const currentTitle = root.querySelector<HTMLElement>("[data-current-title]");
  const playback = root.querySelector<HTMLButtonElement>("[data-playback]");
  const exhibits = [
    ...root.querySelectorAll<HTMLAnchorElement>("[data-exhibit]"),
  ];
  const controls = root.querySelector<HTMLElement>("[data-controls]");
  const position = root.querySelector<HTMLElement>("[data-position]");
  const gallery = root.querySelector<HTMLButtonElement>(
    '[data-browse="gallery"]',
  );
  const index = root.querySelector<HTMLAnchorElement>('[data-browse="list"]');
  const directory = root.querySelector<HTMLElement>("#project-index");
  const dialog = root.querySelector<HTMLDialogElement>("[data-inspect]");
  const picture = dialog?.querySelector<HTMLElement>("[data-inspect-picture]");
  const title = dialog?.querySelector<HTMLElement>("[data-inspect-title]");
  const subtitle = dialog?.querySelector<HTMLElement>(
    "[data-inspect-subtitle]",
  );
  const meta = dialog?.querySelector<HTMLElement>("[data-inspect-meta]");
  const description = dialog?.querySelector<HTMLElement>(
    "[data-inspect-description]",
  );
  const detail = dialog?.querySelector<HTMLAnchorElement>(
    "[data-inspect-link]",
  );
  if (
    !stage ||
    !frames ||
    !exhibits.length ||
    !controls ||
    !position ||
    !gallery ||
    !index ||
    !directory ||
    !dialog ||
    !picture ||
    !title ||
    !meta ||
    !description ||
    !detail
  )
    return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const { signal } = new AbortController();
  const count = exhibits.length;
  let width = 0;
  let posterWidth = 0;
  let stride = 1;
  let progress = 0;
  let target: number | null = null;
  let velocity = 0;
  let frame = 0;
  let wake = 0;
  let visible = false;
  let lastTime = 0;
  let playing = !reducedMotion.matches;
  let resumeAt = performance.now() + 1800;
  let current = -1;
  let opener: HTMLAnchorElement | null = null;
  let blockClick = false;
  let drag: {
    id: number;
    x: number;
    y: number;
    origin: number;
    lastX: number;
    lastTime: number;
    started: boolean;
    tappedExhibit: HTMLAnchorElement | null;
  } | null = null;

  const wrap = (value: number) => ((value % count) + count) % count;
  const turns: number[] = [];
  let firstSlot: number | undefined;
  const prints = exhibits.map((item) =>
    item.querySelector<HTMLElement>(".exhibit-frame"),
  );
  let rise = 0;

  function loadPoster(exhibit: HTMLElement) {
    const image = exhibit.querySelector<HTMLImageElement>("img[data-src]");
    if (image) loadImage(image);
  }

  function paint() {
    if (!frames || !width) return;
    // Keep the horizontal movement on the row and wrap cards at its ends.
    const p = wrap(progress);
    const first = Math.ceil(p - count / 2);
    if (first !== firstSlot) {
      firstSlot = first;
      exhibits.forEach((exhibit, i) => {
        const turn = Math.ceil((first - i) / count);
        if (turns[i] === turn) return;
        turns[i] = turn;
        exhibit.style.transform = turn
          ? `translateX(${turn * count * stride}px)`
          : "";
      });
    }
    const x = (width - posterWidth) / 2 - p * stride;
    frames.style.transform = `translate3d(${x}px, 0, 0)`;
    // Follow the tangent of a shallow parabola instead of masking the lettering.
    // Use cached sizes and touch only the visible prints. The mobile row is flat.
    if (rise) {
      const radius = (width + posterWidth) / 2;
      const range = (radius + stride / 2) / stride;
      for (let slot = Math.ceil(p - range); slot <= p + range; slot++) {
        const print = prints[wrap(slot)];
        if (!print) continue;
        const t = ((slot - p) * stride) / radius;
        const angle = Math.atan((-2 * rise * t) / radius);
        print.style.transform = `translateY(${-rise * t * t}px) rotate(${angle}rad)`;
      }
    }
    const selected = wrap(Math.round(progress));
    if (selected === current) return;
    if (current !== -1) exhibits[current].tabIndex = -1;
    current = selected;
    exhibits[current].tabIndex = 0;
    // Fetch neighbours before they cross the clipped edge during a drag.
    const neighbours = Math.ceil((width - posterWidth) / (2 * stride));
    for (let offset = -neighbours; offset <= neighbours; offset++)
      loadPoster(exhibits[wrap(selected + offset)]);
    if (position) position.textContent = String(selected + 1).padStart(2, "0");
    if (currentTitle)
      currentTitle.textContent = (
        exhibits[selected].dataset.title ?? ""
      ).replaceAll(" · ", "\u00a0· ");
  }

  function schedule() {
    if (wake) {
      clearTimeout(wake);
      wake = 0;
    }
    const idle = !drag && !velocity && target === null;
    if (
      !visible ||
      document.hidden ||
      root.dataset.view !== "gallery" ||
      dialog?.open ||
      (idle && !playing)
    ) {
      if (frame) cancelAnimationFrame(frame);
      lastTime = frame = 0;
      return;
    }
    if (frame) return;
    const delay = idle ? resumeAt - performance.now() : 0;
    if (delay > 0) wake = window.setTimeout(schedule, delay);
    else frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    const dt = lastTime ? Math.min(40, now - lastTime) : 16;
    lastTime = now;
    if (!drag) {
      if (velocity) {
        progress += velocity * dt;
        velocity *= Math.exp(-dt / 175);
        if (Math.abs(velocity) < 0.00025) {
          velocity = 0;
          target = Math.round(progress);
        }
      } else if (target !== null) {
        progress += (target - progress) * (1 - Math.exp(-dt / 85));
        if (Math.abs(progress - target) < 0.001) {
          progress = target;
          target = null;
        }
      } else if (playing && now >= resumeAt) {
        if (reducedMotion.matches) {
          progress = Math.round(progress) + 1;
          resumeAt = now + 5000;
        } else progress += dt * 0.00014;
      }
    }
    paint();
    if (!drag && (velocity || target !== null || playing)) schedule();
    if (!frame) lastTime = 0;
  }

  function setPlaying(value: boolean) {
    playing = value;
    playback?.setAttribute("aria-pressed", String(playing));
    const label = playing
      ? playback?.dataset.pauseLabel
      : playback?.dataset.playLabel;
    if (label) playback?.setAttribute("aria-label", label);
    schedule();
  }

  function move(to: number) {
    velocity = 0;
    if (reducedMotion.matches) {
      progress = to;
      target = null;
      paint();
    } else {
      target = to;
      schedule();
    }
  }

  function step(direction: number) {
    setPlaying(false);
    move(Math.round(target ?? progress) + direction);
  }

  function measure() {
    if (!frames) return;
    const nextWidth = frames.clientWidth;
    if (!nextWidth) return;
    const nextPosterWidth = exhibits[0].getBoundingClientRect().width;
    const nextStride =
      nextPosterWidth + (parseFloat(getComputedStyle(frames).columnGap) || 0);
    if (
      width === nextWidth &&
      posterWidth === nextPosterWidth &&
      stride === nextStride
    )
      return;
    width = nextWidth;
    posterWidth = nextPosterWidth;
    stride = nextStride;
    rise = frames.offsetTop;
    if (!rise) {
      for (const print of prints) print?.style.removeProperty("transform");
    }
    firstSlot = undefined;
    turns.length = 0;
    paint();
  }

  function setView(list: boolean) {
    root.dataset.view = list ? "list" : "gallery";
    gallery?.setAttribute("aria-pressed", String(!list));
    if (list) index?.setAttribute("aria-current", "true");
    else {
      index?.removeAttribute("aria-current");
      measure();
    }
    schedule();
  }
  function inspect(exhibit: HTMLAnchorElement) {
    if (
      !picture ||
      !title ||
      !meta ||
      !description ||
      !detail ||
      !dialog ||
      dialog.open
    )
      return;
    const art = exhibit.querySelector(".exhibit-frame");
    if (!art) return;
    loadPoster(exhibit);
    const initial = art.getBoundingClientRect();
    opener = exhibit;
    picture.className = `exhibit-dialog-picture ${[...exhibit.classList].find((name) => name.startsWith("is-")) ?? ""}`;
    const flat = art.cloneNode(true) as HTMLElement;
    flat.style.removeProperty("transform");
    for (const image of flat.querySelectorAll("[srcset]"))
      image.setAttribute("sizes", "(max-width: 720px) 45vw, 320px");
    picture.replaceChildren(flat);
    const [name, ...qualifiers] = (exhibit.dataset.title ?? "").split(" · ");
    title.textContent = name;
    if (subtitle) {
      subtitle.hidden = !qualifiers.length;
      subtitle.textContent = qualifiers.join(" · ");
    }
    meta.textContent = [exhibit.dataset.number, exhibit.dataset.meta]
      .filter(Boolean)
      .join("  /  ");
    description.textContent = exhibit.dataset.description ?? "";
    detail.href = exhibit.href;
    dialog.showModal();
    if (!reducedMotion.matches && initial.width > 0) {
      const destination = picture.getBoundingClientRect();
      const dx = initial.left - destination.left;
      const dy = initial.top - destination.top;
      const sx = Math.min(1.8, initial.width / destination.width);
      const sy = Math.min(1.8, initial.height / destination.height);
      picture.animate(
        [
          {
            transformOrigin: "0 0",
            transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
          },
          { transformOrigin: "0 0", transform: "none" },
        ],
        { duration: 330, easing: "cubic-bezier(0.2, 0.76, 0.25, 1)" },
      );
    }
  }

  controls.addEventListener(
    "click",
    (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>(
        "button",
      );
      if (button?.dataset.step) step(Number(button.dataset.step));
      else if (button && button === playback) {
        velocity = 0;
        target = null;
        resumeAt = performance.now();
        setPlaying(!playing);
      }
    },
    { signal },
  );

  for (const exhibit of exhibits) {
    exhibit.tabIndex = -1;
    exhibit.draggable = false;
    exhibit.addEventListener(
      "click",
      (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
          return;
        event.preventDefault();
        if (blockClick && event.detail) return;
        setPlaying(false);
        velocity = 0;
        target = null;
        inspect(exhibit);
      },
      { signal },
    );
    exhibit.addEventListener(
      "focus",
      () => {
        if (exhibit.matches(":focus-visible")) setPlaying(false);
      },
      { signal },
    );
  }

  stage.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey || event.metaKey || drag) return;
      const delta =
        event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (
        !delta ||
        (!event.shiftKey && Math.abs(delta) < Math.abs(event.deltaY))
      )
        return;
      event.preventDefault();
      setPlaying(false);
      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1;
      move((target ?? progress) + (delta * unit) / stride);
    },
    { passive: false, signal },
  );

  stage.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary && drag) drag.tappedExhibit = null;
      if (event.button !== 0 || !event.isPrimary) return;
      blockClick = false;
      velocity = 0;
      target = null;
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        origin: progress,
        lastX: event.clientX,
        lastTime: event.timeStamp,
        started: false,
        tappedExhibit:
          event.pointerType === "touch" &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey &&
          !event.metaKey
            ? (event.target as Element).closest<HTMLAnchorElement>(
                "[data-exhibit]",
              )
            : null,
      };
    },
    { signal },
  );

  window.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = drag.x - event.clientX;
      if (Math.hypot(dx, drag.y - event.clientY) >= 7) {
        drag.tappedExhibit = null;
        blockClick = true;
      }
      if (!drag.started) {
        if (
          Math.abs(dx) < 6 ||
          (event.pointerType === "touch" &&
            Math.abs(dx) < Math.abs(drag.y - event.clientY))
        )
          return;
        stage.setPointerCapture(event.pointerId);
        root.setAttribute("data-dragging", "");
        drag.started = blockClick = true;
        setPlaying(false);
      }
      const elapsed = Math.max(1, event.timeStamp - drag.lastTime);
      const speed = (drag.lastX - event.clientX) / stride / elapsed;
      velocity = Math.max(-0.012, Math.min(0.012, speed));
      progress = drag.origin + dx / stride;
      drag.lastX = event.clientX;
      drag.lastTime = event.timeStamp;
      schedule();
    },
    { signal },
  );

  function finishDrag(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const swipe = drag;
    drag = null;
    if (swipe.started) {
      root.removeAttribute("data-dragging");
      if (
        event.type !== "pointerup" ||
        event.timeStamp - swipe.lastTime > 90 ||
        reducedMotion.matches
      )
        velocity = 0;
      if (!velocity) move(Math.round(progress));
    } else if (
      event.type === "pointerup" &&
      swipe.tappedExhibit &&
      Math.hypot(event.clientX - swipe.x, event.clientY - swipe.y) < 7 &&
      event.timeStamp - swipe.lastTime < 600
    ) {
      blockClick = true;
      setPlaying(false);
      inspect(swipe.tappedExhibit);
    }
    schedule();
  }
  window.addEventListener("pointerup", finishDrag, { signal });
  window.addEventListener("pointercancel", finishDrag, { signal });
  stage.addEventListener(
    "lostpointercapture",
    (event) => {
      if (event.target === stage) finishDrag(event);
    },
    { signal },
  );

  root.querySelector<HTMLElement>(".corridor-room")?.addEventListener(
    "keydown",
    (event) => {
      if (
        root.dataset.view === "list" ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey
      )
        return;
      const direction =
        event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      step(direction);
      if (exhibits.includes(document.activeElement as HTMLAnchorElement)) {
        exhibits[wrap(Math.round(target ?? progress))].focus({
          preventScroll: true,
        });
      }
    },
    { signal },
  );
  index.addEventListener(
    "click",
    (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      setView(true);
    },
    { signal },
  );
  gallery.addEventListener(
    "click",
    () => {
      setView(false);
      root.querySelector(".corridor-room")?.scrollIntoView({ block: "start" });
    },
    { signal },
  );

  dialog
    .querySelector("[data-close-inspect]")
    ?.addEventListener("click", () => dialog.close(), { signal });
  dialog.addEventListener(
    "click",
    (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        dialog.close();
    },
    { signal },
  );
  dialog.addEventListener(
    "close",
    () => {
      opener?.focus({ preventScroll: true });
      opener = null;
    },
    { signal },
  );
  reducedMotion.addEventListener(
    "change",
    () => {
      if (reducedMotion.matches) {
        setPlaying(false);
        move(Math.round(target ?? progress));
      }
    },
    { signal },
  );
  document.addEventListener("visibilitychange", schedule, { signal });
  setPlaying(playing);

  new ResizeObserver(measure).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(stage);
  root.setAttribute("data-ready", "");
  controls.hidden = false;
  gallery.hidden = false;
  setView(window.location.hash === "#project-index");
}
