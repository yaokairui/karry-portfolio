export function mountAlbum(
  album: HTMLElement,
  dialog: HTMLDialogElement,
  signal: AbortSignal,
) {
  const track = album.querySelector<HTMLElement>(".anime-track");
  const controls = album.querySelector<HTMLElement>(".anime-controls");
  const caption = album.querySelector<HTMLElement>("[data-anime-name]");
  const position = album.querySelector<HTMLElement>("[data-anime-position]");
  const items = Array.from(album.querySelectorAll<HTMLElement>("[data-cover]"));
  if (!track || !controls || !caption || !position || !items.length) return;

  if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    track.tabIndex = 0;
    return;
  }

  const names = items.map((item) => item.textContent.trim());
  const count = items.length;
  const wrap = (index: number) => ((index % count) + count) % count;
  let active = 0;
  const opts = { signal };

  function coverButton(item: HTMLElement, index: number) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "anime-cover";
    button.tabIndex = -1;
    button.setAttribute("aria-label", names[index]);
    const image = new Image();
    image.alt = "";
    image.draggable = false;
    image.addEventListener(
      "error",
      () => {
        button.textContent = names[index];
      },
      opts,
    );
    image.src = `/about-anime/${item.dataset.cover}.webp`;
    button.append(image);
    button.addEventListener("click", () => show(index), opts);
    return button;
  }

  const show = (index: number) => {
    active = wrap(index);
    items.forEach((item, i) => {
      const offset = wrap(i - active + 2) - 2;
      item.hidden = offset > 2;
      if (item.hidden) return;
      if (!item.firstElementChild) item.replaceChildren(coverButton(item, i));
      item.dataset.offset = String(offset);
    });
    caption.textContent = names[active];
    position.textContent = `${String(active + 1).padStart(2, "0")} / ${count}`;
  };

  controls
    .querySelector("[data-prev]")
    ?.addEventListener("click", () => show(active - 1), opts);
  controls
    .querySelector("[data-next]")
    ?.addEventListener("click", () => show(active + 1), opts);
  dialog.addEventListener(
    "keydown",
    (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft") show(active - 1);
      else if (event.key === "ArrowRight") show(active + 1);
      else if (event.key === "Home") show(0);
      else if (event.key === "End") show(count - 1);
      else return;
      event.preventDefault();
    },
    opts,
  );

  let start: number | undefined;
  track.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      start = event.clientX;
    },
    opts,
  );
  track.addEventListener(
    "pointermove",
    (event) => {
      if (start === undefined || !event.isPrimary) return;
      if (Math.abs(event.clientX - start) > 8)
        track.setPointerCapture(event.pointerId);
    },
    opts,
  );
  track.addEventListener(
    "pointercancel",
    () => {
      start = undefined;
    },
    opts,
  );
  track.addEventListener(
    "pointerup",
    (event) => {
      if (start === undefined || !event.isPrimary) return;
      const delta = event.clientX - start;
      start = undefined;
      if (Math.abs(delta) > 30) show(active + (delta < 0 ? 1 : -1));
    },
    opts,
  );
  album.classList.add("is-carousel");
  controls.hidden = false;
  show(0);
}
