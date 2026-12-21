export function initTheme() {
  const root = document.documentElement;
  const preference = window.matchMedia("(prefers-color-scheme: dark)");
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    "[data-theme-toggle]",
  );
  let choice: "dark" | "light" | undefined;
  const readChoice = () => {
    try {
      const saved = localStorage.getItem("karry-theme");
      choice = saved === "dark" || saved === "light" ? saved : undefined;
    } catch {
      // Keep the choice applied to this document.
    }
  };
  const theme = () => choice ?? (preference.matches ? "dark" : "light");
  const update = () => {
    root.dataset.theme = theme();
    for (const button of buttons) {
      button.hidden = false;
      button.setAttribute("aria-pressed", String(theme() === "dark"));
    }
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const next = theme() === "dark" ? "light" : "dark";
      choice = next;
      try {
        localStorage.setItem("karry-theme", next);
      } catch {
        // The current document can still apply the choice.
      }
      update();
    });
  }
  preference.addEventListener("change", update);
  window.addEventListener("pageshow", () => {
    readChoice();
    update();
  });
  readChoice();
  update();
}
