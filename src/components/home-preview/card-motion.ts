import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const motionPreference = "(prefers-reduced-motion: no-preference)";
const interaction =
  "a, button, summary, input, select, textarea, label, [contenteditable]";
const ease = "cubic-bezier(.22,.8,.24,1)";

function projectRect(from: DOMRect, to: DOMRect) {
  const x = to.left - from.left;
  const y = to.top - from.top;
  return `translate(${x}px, ${y}px) scale(${to.width / from.width}, ${to.height / from.height})`;
}

export function initHomeCards() {
  const dialog = document.querySelector<HTMLDialogElement>(
    "[data-home-card-dialog]",
  );
  const slots = document.querySelectorAll<HTMLElement>("[data-card-slot]");
  if (!dialog || !slots.length || typeof dialog.showModal !== "function")
    return;

  const panel = dialog;
  const motion = window.matchMedia(motionPreference);
  let active:
    | {
        slot: HTMLElement;
        card: HTMLElement;
        opener: HTMLElement;
        expand: HTMLButtonElement;
        collapse: HTMLButtonElement;
        more: HTMLElement;
        disclosure: HTMLDetailsElement | null;
        wasOpen: boolean;
        rail: HTMLElement | null;
        railPosition: number;
      }
    | undefined;
  let flight: Animation | undefined;
  let closing = false;
  let pressedBackdrop = false;

  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add(motionPreference, () => {
    slots.forEach((slot, index) => {
      const side = index % 2 ? 1 : -1;
      gsap.fromTo(
        slot,
        {
          x: () => side * (window.innerWidth <= 700 ? 10 : 34),
          y: 32,
          opacity: 0.74,
        },
        {
          x: 0,
          y: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: slot,
            start: "top bottom",
            end: "top 64%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    });
  });

  for (const slot of slots) {
    const card = slot.querySelector<HTMLElement>("[data-home-card]");
    const expand = card?.querySelector<HTMLButtonElement>("[data-card-open]");
    const collapse =
      card?.querySelector<HTMLButtonElement>("[data-card-close]");
    const fallback = card?.querySelector<HTMLElement>("[data-card-fallback]");
    const more = card?.querySelector<HTMLElement>("[data-card-more]");
    if (!card || !expand || !collapse || !fallback || !more) continue;

    expand.hidden = false;
    fallback.hidden = true;

    expand.addEventListener("click", () => open(expand));
    collapse.addEventListener("click", dismiss);
    card.addEventListener("click", (event) => {
      if (
        active ||
        event.defaultPrevented ||
        !(event.target instanceof Element)
      )
        return;
      const nested = event.target.closest<HTMLElement>(interaction);
      if (nested && !nested.matches("[data-card-disclosure] > summary")) return;
      if (nested) event.preventDefault();
      open(nested ?? expand);
    });

    function open(opener: HTMLElement) {
      if (active || !card || !expand || !collapse || !more) return;
      const source = card.getBoundingClientRect();
      const disclosure = card.querySelector<HTMLDetailsElement>(
        "[data-card-disclosure]",
      );
      const rail = card.querySelector<HTMLElement>(
        "[data-work-rail], [data-calendar-scroll]",
      );
      active = {
        slot,
        card,
        opener,
        expand,
        collapse,
        more,
        disclosure,
        wasOpen: disclosure?.open ?? false,
        rail,
        railPosition: rail?.scrollLeft ?? 0,
      };
      slot.style.minBlockSize = `${slot.offsetHeight}px`;
      panel.setAttribute(
        "aria-labelledby",
        card.getAttribute("aria-labelledby") ?? "",
      );
      expand.hidden = true;
      collapse.hidden = false;
      more.hidden = false;
      card.dataset.cardExpanded = "";
      if (disclosure) disclosure.open = true;
      panel.append(card);
      panel.showModal();
      collapse.focus({ preventScroll: true });
      if (rail) rail.scrollLeft = active.railPosition;
      const destination = card.getBoundingClientRect();
      panel.dataset.shown = "";
      if (motion.matches && typeof card.animate === "function") {
        flight = card.animate(
          [
            { transform: projectRect(destination, source) },
            { transform: "none" },
          ],
          { duration: 430, easing: ease },
        );
      }
    }
  }

  function dismiss() {
    if (!active || closing) return;
    closing = true;
    const state = active;
    const current = state.card.getBoundingClientRect();
    flight?.cancel();
    delete panel.dataset.shown;
    if (motion.matches && typeof state.card.animate === "function") {
      const panelRect = state.card.getBoundingClientRect();
      const origin = state.slot.getBoundingClientRect();
      flight = state.card.animate(
        [
          { transform: projectRect(panelRect, current) },
          { transform: projectRect(panelRect, origin) },
        ],
        { duration: 350, easing: ease, fill: "forwards" },
      );
      void flight.finished.then(restore, restore);
    } else {
      restore();
    }
  }

  function restore() {
    if (!active) return;
    const {
      slot,
      card,
      opener,
      expand,
      collapse,
      more,
      disclosure,
      wasOpen,
      rail,
      railPosition,
    } = active;
    flight?.cancel();
    flight = undefined;
    delete card.dataset.cardExpanded;
    expand.hidden = false;
    collapse.hidden = true;
    more.hidden = true;
    if (disclosure) disclosure.open = wasOpen;
    slot.append(card);
    slot.style.removeProperty("min-block-size");
    panel.close();
    panel.removeAttribute("aria-labelledby");
    if (rail) rail.scrollLeft = railPosition;
    active = undefined;
    closing = false;
    opener.focus({ preventScroll: true });
  }

  panel.addEventListener("cancel", (event) => {
    event.preventDefault();
    dismiss();
  });
  panel.addEventListener("pointerdown", (event) => {
    pressedBackdrop = event.target === panel;
  });
  panel.addEventListener("click", (event) => {
    if (pressedBackdrop && event.target === panel) dismiss();
    pressedBackdrop = false;
  });
}
