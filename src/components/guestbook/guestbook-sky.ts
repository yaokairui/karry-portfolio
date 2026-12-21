import type { FormError, GuestbookEntry } from "../../lib/server/guestbook";

type SkyCopy = Record<
  "loading" | "empty" | "feedError" | "posting" | "posted",
  string
>;

export function initGuestbookSky(scene: HTMLElement) {
  const { feed, copy } = scene.dataset;
  const band = scene.querySelector<HTMLElement>("[data-sky-band]");
  const status = scene.querySelector<HTMLElement>("[data-sky-status]");
  const tracks = scene.querySelector<HTMLElement>("[data-sky-tracks]");
  const template = scene.querySelector<HTMLTemplateElement>(
    "[data-cloud-template]",
  );
  const trigger = scene.querySelector<HTMLButtonElement>("[data-sky-write]");
  const details = scene.querySelector<HTMLDetailsElement>("[data-sky-details]");
  const posted = scene.querySelector<HTMLElement>("[data-sky-posted]");
  const form = details?.querySelector("form");
  const errorNotice = form?.querySelector<HTMLElement>(
    "[data-guestbook-error]",
  );
  const submit = form?.querySelector<HTMLButtonElement>(
    'button[type="submit"]',
  );
  if (
    !feed ||
    !copy ||
    !band ||
    !status ||
    !tracks ||
    !template ||
    !trigger ||
    !details ||
    !posted ||
    !form ||
    !submit ||
    !errorNotice
  )
    return;

  const labels = JSON.parse(copy) as SkyCopy;
  const lanes = [...tracks.querySelectorAll<HTMLElement>(".cloud-lane")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 760px)");
  const durations = [38, 44, 41];
  const offsets = [0.47, 0.59, 0.39];
  let entries: GuestbookEntry[] = [];
  let next = 0;
  let visible = false;

  const refreshMotion = () => {
    band.toggleAttribute("data-still", reduced.matches);
    band.toggleAttribute("data-running", !reduced.matches && visible);
  };

  function place(
    lane: HTMLElement,
    entry: GuestbookEntry,
    index: number,
    initial: boolean,
  ) {
    const cloud = template!.content.firstElementChild!.cloneNode(
      true,
    ) as HTMLElement;
    cloud.querySelector("strong")!.textContent = entry.nickname;
    cloud.querySelector("p")!.textContent = entry.message;
    cloud.style.setProperty("--cloud-duration", `${durations[index]}s`);
    cloud.style.setProperty(
      "--cloud-delay",
      initial ? `${-durations[index] * offsets[index]}s` : "0s",
    );
    lane.dataset.entry = String(entry.id);
    lane.replaceChildren(cloud);
    cloud.addEventListener(
      "animationend",
      () => {
        if (!cloud.isConnected) return;
        const active = new Set(
          lanes
            .filter((other) => other !== lane)
            .map((other) => other.dataset.entry),
        );
        for (let count = 0; count < entries.length; count++) {
          const candidate = entries[next++ % entries.length];
          if (!active.has(String(candidate.id))) {
            place(lane, candidate, index, false);
            break;
          }
        }
      },
      { once: true },
    );
  }

  const showClouds = (emptyLabel: string) => {
    tracks.hidden = !entries.length;
    status.hidden = Boolean(entries.length);
    if (!entries.length) status.textContent = emptyLabel;
    next = Math.min(small.matches ? 2 : 3, entries.length);
    for (const [index, lane] of lanes.entries()) {
      if (index < next) {
        place(lane, entries[index], index, true);
      } else {
        delete lane.dataset.entry;
        lane.replaceChildren();
      }
    }
    refreshMotion();
  };

  const readFeed = async () => {
    try {
      const response = await fetch(feed);
      if (!response.ok) throw new Error("Feed unavailable");
      const data = (await response.json()) as { entries: GuestbookEntry[] };
      entries = [
        ...new Map(
          [...data.entries, ...entries].map((entry) => [entry.id, entry]),
        ).values(),
      ]
        .sort((a, b) => b.id - a.id)
        .slice(0, 8);
      showClouds(labels.empty);
    } catch {
      showClouds(labels.feedError);
    }
  };

  scene.setAttribute("data-enhanced", "");
  trigger.hidden = false;
  refreshMotion();
  status.textContent = labels.loading;
  const prefetch = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      prefetch.disconnect();
      void readFeed();
    },
    { rootMargin: "420px" },
  );
  prefetch.observe(band);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refreshMotion();
  }).observe(band);

  reduced.addEventListener("change", () =>
    showClouds(status.textContent || labels.empty),
  );
  small.addEventListener("change", () =>
    showClouds(status.textContent || labels.empty),
  );

  trigger.addEventListener("click", () => {
    details.open = !details.open;
    if (details.open) {
      details.scrollIntoView({ block: "start" });
      form
        .querySelector<HTMLInputElement>('input[name="nickname"]')
        ?.focus({ preventScroll: true });
    }
  });
  details.addEventListener("toggle", () => {
    trigger.setAttribute("aria-expanded", String(details.open));
    if (!details.open && details.contains(document.activeElement))
      trigger.focus();
  });

  const submitLabel = submit.textContent;
  const showError = (error: FormError) => {
    errorNotice.hidden = false;
    errorNotice.textContent = errorNotice.dataset[error] ?? "";
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const body = new URLSearchParams();
    for (const [key, value] of new FormData(form)) {
      if (typeof value === "string") body.append(key, value);
    }
    errorNotice.hidden = true;
    errorNotice.textContent = "";
    posted.textContent = "";
    submit.disabled = true;
    submit.textContent = labels.posting;
    try {
      const response = await fetch(feed, { method: "POST", body });
      const result = (await response.json()) as {
        entry?: GuestbookEntry;
        error?: FormError;
      };
      if (!response.ok) {
        showError(result.error ?? "unavailable");
        return;
      }
      if (result.entry) {
        const entry = result.entry;
        entries = [
          entry,
          ...entries.filter((item) => item.id !== entry.id),
        ].slice(0, 8);
        showClouds(labels.empty);
      }
      form.reset();
      details.open = false;
      posted.textContent = labels.posted;
      scene.scrollIntoView({ block: "start" });
      posted.focus({ preventScroll: true });
    } catch {
      showError("unavailable");
    } finally {
      submit.disabled = false;
      submit.textContent = submitLabel;
    }
  });
}
