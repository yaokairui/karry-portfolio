// Progressive enhancement inspired by React Bits BlurText and SpotlightCard.
// Source and license details: docs/REACT-BITS.md.
export function initRefinedMotion() {
  const reveals = document.querySelectorAll("[data-reveal]");
  const cards = document.querySelectorAll<HTMLElement>("[data-spotlight]");
  if (!reveals.length && !cards.length) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const animations = new Set<Animation>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (reduced.matches) continue;
        const animation = entry.target.animate(
          [
            {
              opacity: 0.65,
              transform: "translateY(10px)",
            },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 460, easing: "cubic-bezier(.22,1,.36,1)" },
        );
        animations.add(animation);
        animation.addEventListener(
          "finish",
          () => animations.delete(animation),
          { once: true },
        );
      }
    },
    { threshold: 0.08 },
  );
  reveals.forEach((node) => observer.observe(node));
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    }
  });
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (reduced.matches || !finePointer.matches) return;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
      card.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
    });
  });
}
