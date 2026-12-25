// The living background: a field of small Qs in the opening, the page headings and the contact section.
// They turn towards the pointer or finger, grow and take colour near it, and ripple when the page is pressed.
// They never sit behind text or pictures, and nothing is drawn while the page is still.
const FIELD = {
  sections: ".top, .page-head, .case-hero, .contact",
  gap: 46,       // distance between Qs
  size: 5,       // ring radius at rest
  grow: 1.7,     // how much bigger a Q gets right beside the pointer
  reach: 210,    // how far the pointer is felt, in pixels
  margin: 22,    // clear space around text and pictures
};
const REST = Math.PI / 4; // a Q's tail normally points down and to the right
const still = matchMedia("(prefers-reduced-motion: reduce)");

let fields = [];
let pointer = null; // where the visitor is, in window coordinates
let waves = [];
let frame = 0;
let last = 0;
let observers = [];

const inkOf = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Places taken by text and pictures, relative to the section
function takenPlaces(section, box) {
  const rects = [];
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => (node.nodeType === 1 && node.matches(".hero-vi, canvas") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === 3) {
      if (!node.data.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      rects.push(...range.getClientRects());
    } else if (node.matches(".art, .contact-q, .copy, img")) rects.push(node.getBoundingClientRect());
  }
  return rects.map((r) => [r.left - box.left, r.top - box.top, r.right - box.left, r.bottom - box.top]);
}

function layOut(field) {
  const { section, canvas } = field;
  const box = section.getBoundingClientRect();
  const { gap, margin } = FIELD;
  const taken = takenPlaces(section, box);
  // Line the grid up with the page, so neighbouring sections continue the same pattern
  const top = box.top + scrollY;
  const firstX = gap / 2 - (box.left % gap);
  const firstY = gap / 2 - (top % gap);
  field.marks = [];
  for (let y = firstY; y < box.height + gap; y += gap)
    for (let x = firstX; x < box.width + gap; x += gap)
      if (!taken.some(([l, t, r, b]) => x > l - margin && x < r + margin && y > t - margin && y < b + margin))
        field.marks.push({ x, y, angle: REST, boost: 0, tint: Math.floor(Math.abs(Math.sin(x * 12.9 + (y + top) * 78.2)) * 997) });
  field.width = box.width;
  field.height = box.height;
  const density = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(box.width * density);
  canvas.height = Math.round(box.height * density);
  field.context = canvas.getContext("2d");
  field.context.setTransform(density, 0, 0, density, 0, 0);
}

function drawField(field, ease, now) {
  const { context: pen, marks, section } = field;
  const box = section.getBoundingClientRect();
  const { size, grow, reach } = FIELD;
  let moving = false;
  pen.clearRect(0, 0, field.width, field.height);
  const trace = (mark, r) => {
    const c = Math.cos(mark.angle), s = Math.sin(mark.angle);
    pen.moveTo(mark.x + r, mark.y);
    pen.arc(mark.x, mark.y, r, 0, Math.PI * 2);
    pen.moveTo(mark.x + c * r * 0.45, mark.y + s * r * 0.45);
    pen.lineTo(mark.x + c * r * 1.75, mark.y + s * r * 1.75);
  };
  const lively = [];
  pen.beginPath();
  for (const mark of marks) {
    const x = mark.x + box.left, y = mark.y + box.top;
    if (y < -60 || y > innerHeight + 60) continue;
    let angle = REST, boost = 0;
    if (pointer) {
      const dx = pointer.x - x, dy = pointer.y - y, far = Math.hypot(dx, dy);
      angle = Math.atan2(dy, dx);
      boost = Math.max(0, 1 - far / reach) ** 1.3;
    }
    for (const wave of waves) {
      const off = Math.abs(Math.hypot(wave.x - x, wave.y - y) - ((now - wave.start) / 1000) * 950);
      if (off < 90) boost = Math.max(boost, (1 - off / 90) * wave.strength);
    }
    let turn = (angle - mark.angle) % (Math.PI * 2);
    if (turn > Math.PI) turn -= Math.PI * 2;
    if (turn < -Math.PI) turn += Math.PI * 2;
    mark.angle += turn * ease;
    mark.boost += (boost - mark.boost) * Math.min(1, ease * 1.6);
    if (Math.abs(turn) > 0.01 || Math.abs(boost - mark.boost) > 0.01) moving = true;
    if (mark.boost > 0.03) lively.push(mark);
    else trace(mark, size);
  }
  pen.lineWidth = 2;
  pen.strokeStyle = field.rest;
  pen.stroke();
  for (const mark of lively) {
    pen.beginPath();
    trace(mark, size * (1 + mark.boost * grow));
    pen.lineWidth = 2 + mark.boost * 2.6;
    pen.globalAlpha = 1;
    pen.strokeStyle = field.rest;
    pen.stroke();
    pen.globalAlpha = Math.min(1, mark.boost * 2);
    pen.strokeStyle = field.bright[mark.tint % field.bright.length];
    pen.stroke();
    pen.globalAlpha = 1;
  }
  return moving;
}

function tick(now) {
  const ease = 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) * 10);
  last = now;
  waves = waves.filter((wave) => now - wave.start < 1600);
  let moving = waves.length > 0;
  for (const field of fields) if (field.visible && drawField(field, ease, now)) moving = true;
  frame = moving ? requestAnimationFrame(tick) : 0;
}
function wakeField() {
  if (frame) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
}

function startField() {
  observers.forEach((observer) => observer.disconnect());
  document.querySelectorAll("canvas.field").forEach((canvas) => canvas.remove());
  const bright = [inkOf("--color-primary")];
  fields = [...document.querySelectorAll(FIELD.sections)].map((section) => {
    const canvas = document.createElement("canvas");
    canvas.className = "field";
    canvas.setAttribute("aria-hidden", "true");
    section.prepend(canvas);
    const coloured = !section.matches(".top");
    const onBlue = section.matches(".contact");
    return { section, canvas, marks: [], visible: false, rest: onBlue ? "rgb(255 255 255 / 0.28)" : coloured ? "rgb(31 27 58 / 0.12)" : "rgb(31 27 58 / 0.09)", bright: onBlue ? ["#ffffff"] : bright };
  });
  const find = (element) => fields.find((field) => field.section === element);

  // Only sections on screen hold a drawing
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const field = find(target);
      if (field.visible === isIntersecting) continue;
      field.visible = isIntersecting;
      if (isIntersecting) layOut(field);
      else field.canvas.width = field.canvas.height = 0;
    }
    wakeField();
  }, { rootMargin: "120px" });
  const redo = () => { fields.filter((field) => field.visible).forEach(layOut); wakeField(); };
  const resized = new ResizeObserver(redo);
  fields.forEach((field) => { seen.observe(field.section); resized.observe(field.section); });
  observers = [seen, resized];
  document.fonts?.ready.then(redo);
}

const point = (x, y) => { pointer = { x, y }; wakeField(); };
if (!still.matches) {
  addEventListener("pointermove", (event) => { if (event.pointerType === "mouse") point(event.clientX, event.clientY); }, { passive: true });
  addEventListener("touchmove", (event) => point(event.touches[0].clientX, event.touches[0].clientY), { passive: true });
  addEventListener("touchend", () => { pointer = null; wakeField(); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer = null; wakeField(); });
  addEventListener("pointerdown", (event) => {
    waves.push({ x: event.clientX, y: event.clientY, start: performance.now(), strength: 0.9 });
    wakeField();
  }, { passive: true });
}
addEventListener("scroll", wakeField, { passive: true });
document.fonts?.addEventListener("loadingdone", () => { fields.filter((field) => field.visible).forEach(layOut); wakeField(); });
startField();
