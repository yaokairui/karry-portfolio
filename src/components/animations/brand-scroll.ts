export function initBrandScroll() {
  const stage = document.querySelector<HTMLElement>("[data-brand-stage]");
  const wordmark = stage?.querySelector<HTMLElement>("[data-wordmark]");
  const slot = stage?.querySelector<HTMLElement>("[data-brand-slot]");
  const scrollLink = stage?.querySelector<HTMLElement>("[data-scroll-link]");
  const peekPair = import.meta.env.DEV
    ? stage?.querySelector<HTMLElement>("[data-peek-pair]")
    : null;
  if (!stage || !wordmark || !slot || !scrollLink) return;

  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  // Offset geometry stays unchanged by the animated transform, even mid-scroll.
  const measure = () => {
    const destination = slot.getBoundingClientRect();
    const width = wordmark.offsetWidth;
    const height = wordmark.offsetHeight;
    return {
      start: stage.getBoundingClientRect().top + scrollY,
      distance: Math.max(1, Math.round(stage.offsetHeight * 0.46)),
      x:
        destination.left +
        (destination.width - width) / 2 -
        wordmark.offsetLeft,
      y:
        destination.top +
        (destination.height - height) / 2 -
        wordmark.offsetTop,
      scale: Math.min((0.9 * destination.width) / width, 24 / height),
    };
  };

  let path: ReturnType<typeof measure> | undefined;
  let previous = -1;
  let frame = 0;
  const update = () => {
    frame = 0;
    path ??= measure();
    const progress = clamp((scrollY - path.start) / path.distance);
    if (progress === previous) return;
    previous = progress;

    const scale = 1 + (path.scale - 1) * progress;
    const fade = clamp(progress * 5 - 4);
    stage.toggleAttribute("data-wordmark-away", progress > 0.05);
    stage.style.setProperty("--transition-progress", String(progress * 100));
    wordmark.style.transform = progress
      ? `translate3d(${path.x * progress}px, ${path.y * progress}px, 0) scale(${scale})`
      : "";
    wordmark.style.opacity = String(1 - fade);
    slot.style.opacity = String(fade);
    scrollLink.style.opacity = String(1 - clamp(progress / 0.18));
    scrollLink.style.visibility = progress >= 0.18 ? "hidden" : "";
    if (peekPair) {
      peekPair.style.transform = `translateX(${108 * clamp(progress / 0.32)}%)`;
    }
  };
  const schedule = () => {
    if (frame || !motion.matches) return;
    if (path && previous === 1 && scrollY >= path.start + path.distance) return;
    frame = requestAnimationFrame(update);
  };
  const invalidate = () => {
    path = undefined;
    previous = -1;
    schedule();
  };
  const sizes = new ResizeObserver(invalidate);
  const syncMotion = () => {
    if (motion.matches) {
      stage.dataset.motion = "true";
      for (const element of [stage, wordmark, slot]) sizes.observe(element);
      addEventListener("scroll", schedule, { passive: true });
      invalidate();
    } else {
      sizes.disconnect();
      removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
      frame = 0;
      delete stage.dataset.motion;
      stage.removeAttribute("data-wordmark-away");
      stage.style.removeProperty("--transition-progress");
      wordmark.style.transform = "";
      wordmark.style.opacity = "";
      slot.style.opacity = "";
      scrollLink.style.opacity = "";
      scrollLink.style.visibility = "";
      if (peekPair) peekPair.style.transform = "";
    }
  };
  motion.addEventListener("change", syncMotion);
  addEventListener("resize", invalidate);
  addEventListener("pageshow", invalidate);
  void document.fonts.ready.then(invalidate);
  syncMotion();
}
