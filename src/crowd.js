// Charts made of people: one small Q is one person.
// On the home page the crowd changes as the story scrolls. On a project page it stands on its own.
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
let crowdWatchers = [];

function crowd(canvas, capacity) {
  const pen = canvas.getContext("2d");
  const style = getComputedStyle(document.documentElement);
  const ink = style.getPropertyValue("--ink").trim();
  const accent = style.getPropertyValue("--q").trim();
  let marks = [], width = 0, height = 0, size = 0, frame = 0, shown = null;

  // Where the picked out people stand: spread evenly through the crowd
  const pickedOf = ({ total, marked }) =>
    new Set(Array.from({ length: marked }, (_, i) => Math.floor(((i + 0.5) / marked) * total * 0.94 + 7)));

  const targets = (step) => {
    const picked = pickedOf(step);
    const winner = step.winner ? [...picked][Math.floor(picked.size / 2)] : -1;
    return marks.map((_, i) => ({
      size: i >= step.total ? 0 : i === winner ? 4.2 : picked.has(i) ? 1.75 : 1,
      lift: i >= step.total ? 1 : 0,
      picked: picked.has(i),
    }));
  };

  const draw = () => {
    pen.clearRect(0, 0, width, height);
    const trace = (mark) => {
      const r = size * mark.size, y = mark.y - mark.lift * height * 0.25;
      pen.moveTo(mark.x + r, y);
      pen.arc(mark.x, y, r, 0, Math.PI * 2);
      pen.moveTo(mark.x + r * 0.35, y + r * 0.35);
      pen.lineTo(mark.x + r * 1.2, y + r * 1.2);
    };
    pen.beginPath();
    for (const mark of marks) if (mark.size > 0.02 && !mark.picked) trace(mark);
    pen.lineWidth = Math.max(1.2, size * 0.42);
    pen.strokeStyle = ink;
    pen.stroke();
    // Smallest first, so the winner stands in front
    for (const mark of marks.filter((m) => m.picked).sort((a, b) => a.size - b.size)) {
      pen.beginPath();
      trace(mark);
      pen.lineCap = "butt";
      pen.lineWidth = Math.max(2, size * mark.size * 0.42) + 3;
      pen.strokeStyle = "#ffffff";
      pen.stroke();
      pen.lineWidth = Math.max(2, size * mark.size * 0.42);
      pen.strokeStyle = accent;
      pen.stroke();
    }
  };

  const show = (step, instant = lessMotion.matches) => {
    shown = step;
    cancelAnimationFrame(frame);
    const goal = targets(step);
    const from = marks.map(({ size, lift }) => ({ size, lift }));
    marks.forEach((mark, i) => { mark.picked = goal[i].picked; });
    const began = performance.now();
    const move = (now) => {
      let busy = false;
      marks.forEach((mark, i) => {
        // The crowd arrives row by row, and the picked out people step forward last
        const wait = goal[i].picked ? 700 : (i / capacity) * 650;
        const t = instant ? 1 : Math.min(Math.max((now - began - wait) / 450, 0), 1);
        const ease = 1 - (1 - t) ** 3;
        mark.size = from[i].size + (goal[i].size - from[i].size) * ease;
        mark.lift = from[i].lift + (goal[i].lift - from[i].lift) * ease;
        if (t < 1) busy = true;
      });
      draw();
      if (busy) frame = requestAnimationFrame(move);
    };
    move(began);
  };

  const layOut = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    ({ width, height } = box);
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    pen.setTransform(density, 0, 0, density, 0, 0);
    // The largest spacing that still fits everyone
    let gap = Math.sqrt((width * height) / capacity);
    while (Math.floor(width / gap) * Math.floor(height / gap) < capacity) gap *= 0.995;
    const columns = Math.floor(width / gap);
    const left = (width - (columns - 1) * gap) / 2;
    size = gap * 0.26;
    const old = marks;
    // Rows fill from the bottom, so a bigger crowd stands higher
    marks = Array.from({ length: capacity }, (_, i) => ({
      x: left + (i % columns) * gap,
      y: height - gap * 0.6 - Math.floor(i / columns) * gap,
      size: old[i]?.size ?? 0, lift: old[i]?.lift ?? 1, picked: old[i]?.picked ?? false,
    }));
    if (shown) show(shown, true);
  };
  layOut();
  return { show, layOut };
}

const stepOf = ({ dataset }) => ({ total: +dataset.total, marked: +(dataset.marked ?? 0), winner: "winner" in dataset });

function startCrowds() {
  crowdWatchers.forEach((watcher) => watcher.disconnect());
  crowdWatchers = [];
  const onResize = (target, action) => {
    const watcher = new ResizeObserver(action);
    watcher.observe(target);
    crowdWatchers.push(watcher);
  };

  const stage = document.querySelector(".story-stage");
  if (stage) {
    const steps = [...document.querySelectorAll(".story-step")];
    const people = crowd(stage.querySelector("canvas"), Math.max(...steps.map((step) => +step.dataset.total)));
    let current = null;
    const pick = () => {
      // The step nearest the reading line decides what the crowd shows
      const line = innerHeight * (matchMedia("(min-width: 52rem)").matches ? 0.55 : 0.72);
      const next = steps.findLast((step) => step.getBoundingClientRect().top <= line) ?? steps[0];
      if (next === current || stage.getBoundingClientRect().top > innerHeight * 0.8) return;
      current = next;
      steps.forEach((step) => step.classList.toggle("is-current", step === next));
      stage.style.backgroundColor = `var(--${next.dataset.color})`;
      people.show(stepOf(next));
    };
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { addEventListener("scroll", pick, { passive: true }); pick(); }
      else removeEventListener("scroll", pick);
    });
    watcher.observe(stage.parentElement);
    crowdWatchers.push(watcher);
    onResize(stage, people.layOut);
  }

  document.querySelectorAll(".crowd").forEach((figure) => {
    const step = stepOf(figure);
    const people = crowd(figure.querySelector("canvas"), step.total);
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      people.show(step);
      watcher.disconnect();
    }, { threshold: 0.4 });
    watcher.observe(figure);
    crowdWatchers.push(watcher);
    onResize(figure.querySelector("canvas"), people.layOut);
  });
}
startCrowds();
