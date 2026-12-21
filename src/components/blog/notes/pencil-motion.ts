const animatedSheets = new WeakSet<SVGSVGElement>();

export function initPencilWriting() {
  for (const scene of document.querySelectorAll<SVGSVGElement>(
    "[data-notes-writing]",
  )) {
    if (animatedSheets.has(scene)) continue;
    animatedSheets.add(scene);
    animateWriting(scene);
  }
}

function animateWriting(scene: SVGSVGElement) {
  const tip = scene.querySelector<SVGGElement>("[data-notes-tip]");
  const paths = [
    ...scene.querySelectorAll<SVGPathElement>("[data-notes-stroke]"),
  ];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!tip || !paths.length || reduced.matches) {
    scene.dataset.notesPhase = "complete";
    return;
  }

  const restingTransform = tip.getAttribute("transform");
  const strokes = paths.map((path) => {
    const length = path.getTotalLength();
    return {
      path,
      length,
      start: path.getPointAtLength(0),
      end: path.getPointAtLength(length),
      weight: Math.pow(length, 0.7),
    };
  });
  const rests = strokes.map(({ start }, index) => {
    if (index === 0) return 146;
    const { end } = strokes[index - 1];
    const distance = Math.hypot(start.x - end.x, start.y - end.y);
    return Math.min(
      190,
      34 + distance * 0.37 + Math.max(0, distance - 65) * 0.82,
    );
  });
  const restTime = rests.reduce((total, time) => total + time, 0);
  const totalWeight = strokes.reduce((total, { weight }) => total + weight, 0);
  const totalTime = strokes.length > 10 ? 2960 : 2520;
  const inkTime = totalTime - restTime;
  let cursor = 0;
  const timeline = strokes.map((stroke, index) => {
    const liftStart = cursor;
    const drawStart = liftStart + rests[index];
    cursor = drawStart + (inkTime * stroke.weight) / totalWeight;
    return { ...stroke, liftStart, drawStart, drawEnd: cursor };
  });

  let frame = 0;
  let strokeIndex = 0;
  let firstFrame: number | undefined;

  const finish = () => {
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change", reduceMotion);
    window.removeEventListener("pagehide", finish);
    for (const path of paths) {
      path.style.removeProperty("stroke-dasharray");
      path.style.removeProperty("stroke-dashoffset");
      path.style.removeProperty("opacity");
    }
    tip.style.removeProperty("opacity");
    if (restingTransform === null) tip.removeAttribute("transform");
    else tip.setAttribute("transform", restingTransform);
    scene.dataset.notesPhase = "complete";
  };

  const reduceMotion = (event: MediaQueryListEvent) => {
    if (event.matches) finish();
  };

  const moveTip = (x: number, y: number, angle: number) => {
    tip.setAttribute("transform", `translate(${x}, ${y}) rotate(${angle})`);
  };

  const draw = (now: number) => {
    firstFrame ??= now;
    const elapsed = now - firstFrame;
    while (
      strokeIndex < timeline.length &&
      elapsed >= timeline[strokeIndex].drawEnd
    ) {
      const { path } = timeline[strokeIndex];
      path.style.strokeDashoffset = "0";
      path.style.opacity = "1";
      strokeIndex++;
    }
    if (strokeIndex === timeline.length) {
      finish();
      return;
    }

    const segment = timeline[strokeIndex];
    if (elapsed < segment.drawStart) {
      const progress =
        (elapsed - segment.liftStart) / (segment.drawStart - segment.liftStart);
      const previous = timeline[strokeIndex - 1];
      if (!previous) {
        scene.dataset.notesPhase = "starting";
        tip.style.opacity = String(Math.max(0, (progress - 0.2) / 0.8));
      } else {
        scene.dataset.notesPhase = "lifting";
        const eases = progress * progress * (3 - 2 * progress);
        const deltaX = segment.start.x - previous.end.x;
        const deltaY = segment.start.y - previous.end.y;
        const arc = Math.sin(Math.PI * progress);
        const height = Math.min(13, 4 + Math.hypot(deltaX, deltaY) * 0.12);
        moveTip(
          previous.end.x + deltaX * eases,
          previous.end.y + deltaY * eases - height * arc,
          -2.7 * arc,
        );
      }
    } else {
      scene.dataset.notesPhase =
        strokeIndex === timeline.length - 1 ? "flourish" : "writing";
      tip.style.opacity = "1";
      const progress =
        (elapsed - segment.drawStart) / (segment.drawEnd - segment.drawStart);
      const distance =
        segment.length * (progress - Math.sin(2 * Math.PI * progress) * 0.067);
      const point = segment.path.getPointAtLength(distance);
      segment.path.style.strokeDashoffset = String(segment.length - distance);
      segment.path.style.opacity = distance > 0 ? "1" : "0";
      const turn = Math.sign(segment.end.x - segment.start.x);
      moveTip(point.x, point.y, turn * Math.sin(Math.PI * progress) * 1.9);
    }
    frame = requestAnimationFrame(draw);
  };

  for (const { path, length } of strokes) {
    path.style.strokeDasharray = `${length} ${length + 2}`;
    path.style.strokeDashoffset = String(length);
    path.style.opacity = "0";
  }
  tip.style.opacity = "0";
  moveTip(strokes[0].start.x, strokes[0].start.y, 0);
  scene.dataset.notesPhase = "starting";
  reduced.addEventListener("change", reduceMotion);
  window.addEventListener("pagehide", finish, { once: true });
  frame = requestAnimationFrame(draw);
}
