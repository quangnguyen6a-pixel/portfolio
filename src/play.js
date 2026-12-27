// Everything that answers the visitor's hand: cards that lean, shapes that follow and petals.
// All of it is extra. The pages read and work the same without this file, or when a visitor asks for less motion.
const PLAY = {
  lean: 3.5,       // how far a card leans, in degrees
  run: 42,        // how fast the row of logos runs, in pixels a second
  magnet: 0.22,   // how strongly buttons are drawn to the pointer
  pieces: 11,     // petals or bubbles in one press
};
const quiet = matchMedia("(prefers-reduced-motion: reduce)");
const categoryNames = ["professional", "academic", "leadership"];
const nameOf = (element) => categoryNames.find((name) => element?.classList.contains(name));

/* ---------- The pointer ---------- */
// Remembers what is being followed, so it can be let go when the pointer moves on
const held = {};
function hold(key, element, reset) {
  if (held[key]?.element === element) return element;
  held[key]?.reset(held[key].element);
  held[key] = element ? { element, reset } : null;
  return element;
}
const drop = (...names) => (element) => names.forEach((name) => element.style.removeProperty(name));

function followPointer(event) {
  if (event.pointerType !== "mouse" || quiet.matches) return;
  const { clientX, clientY, target } = event;
  if (!target.closest) return;
  // Where the pointer is inside an element, from -1 to 1
  const within = (box) => [((clientX - box.left) / box.width) * 2 - 1, ((clientY - box.top) / box.height) * 2 - 1];

  const card = hold("card", target.closest(".wall a.block"), drop("--rx", "--ry", "--mx", "--my"));
  if (card) {
    const [x, y] = within(card.getBoundingClientRect());
    card.style.setProperty("--ry", `${(x * PLAY.lean).toFixed(2)}deg`);
    card.style.setProperty("--rx", `${(-y * PLAY.lean).toFixed(2)}deg`);
    card.style.setProperty("--mx", x.toFixed(3));
    card.style.setProperty("--my", y.toFixed(3));
  }

  // The shape behind the glass drifts with the pointer, and the drawing in front of it drifts the other way
  const scene = hold("scene", target.closest(".glance-block, .page-head, .case-hero"), drop("--mx", "--my"));
  if (scene) {
    const [x, y] = within(scene.getBoundingClientRect());
    scene.style.setProperty("--mx", x.toFixed(3));
    scene.style.setProperty("--my", y.toFixed(3));
  }

  const magnet = hold("magnet", target.closest(".button, .more, .copy"), drop("--tx", "--ty"));
  if (magnet) {
    const box = magnet.getBoundingClientRect();
    const [tx, ty] = [parseFloat(magnet.style.getPropertyValue("--tx")) || 0, parseFloat(magnet.style.getPropertyValue("--ty")) || 0];
    const limit = (value, max) => Math.max(-max, Math.min(max, value));
    magnet.style.setProperty("--tx", `${limit((clientX - box.left - box.width / 2 + tx) * PLAY.magnet, 12).toFixed(1)}px`);
    magnet.style.setProperty("--ty", `${limit((clientY - box.top - box.height / 2 + ty) * PLAY.magnet, 7).toFixed(1)}px`);
  }

  // The rim of the brands turns its colours towards the pointer
  const brands = target.closest(".brands");
  if (brands) {
    const box = brands.getBoundingClientRect();
    const wanted = (Math.atan2(clientY - box.top - box.height / 2, clientX - box.left - box.width / 2) * 180) / Math.PI + 20;
    const now = Number(brands.dataset.aim ?? 0);
    const aim = now + ((((wanted - now) % 360) + 540) % 360) - 180; // the short way round
    brands.dataset.aim = aim;
    brands.style.setProperty("--aim", `${aim.toFixed(1)}deg`);
    const brand = target.closest(".brand");
    if (brand) {
      const own = brand.getBoundingClientRect();
      brand.style.setProperty("--bx", `${clientX - own.left}px`);
      brand.style.setProperty("--by", `${clientY - own.top}px`);
    }
  }

  // The big Q in the contact section keeps its tail on the pointer
  const contact = target.closest(".contact");
  const q = contact?.querySelector(".contact-q");
  if (q) {
    const box = q.getBoundingClientRect();
    const wanted = (Math.atan2(clientY - box.top - box.height / 2, clientX - box.left - box.width / 2) * 180) / Math.PI - 45;
    const now = Number(q.dataset.turn ?? 0);
    const turn = now + ((((wanted - now) % 360) + 540) % 360) - 180; // the short way round
    q.dataset.turn = turn;
    q.style.rotate = `${turn.toFixed(1)}deg`;
  }
}
document.addEventListener("pointermove", followPointer, { passive: true });
document.documentElement.addEventListener("pointerleave", () => Object.keys(held).forEach((key) => hold(key, null)));

/* ---------- The menu: one pill of light that slides between the links ---------- */
function movePill(event) {
  const link = event.target.closest?.(".site-header nav a");
  const nav = link?.parentElement ?? document.querySelector(".site-header nav");
  if (!nav || (!link && !nav.contains(event.relatedTarget) && !nav.querySelector(".nav-pill"))) return;
  let pill = nav.querySelector(".nav-pill");
  if (!link) { if (!nav.contains(event.target)) pill?.classList.remove("is-on"); return; }
  if (!pill) {
    pill = document.createElement("span");
    pill.setAttribute("aria-hidden", "true");
    nav.append(pill);
    pill.className = "nav-pill";
  }
  const wasOn = pill.classList.contains("is-on");
  pill.className = `nav-pill ${nameOf(link) ?? ""} ${wasOn ? "is-on" : ""}`;
  if (!wasOn) pill.style.transition = "none";
  Object.assign(pill.style, { left: `${link.offsetLeft}px`, top: `${link.offsetTop}px`, width: `${link.offsetWidth}px`, height: `${link.offsetHeight}px` });
  if (!wasOn) { pill.getBoundingClientRect(); pill.style.transition = ""; }
  pill.classList.add("is-on");
}
document.addEventListener("pointerover", (event) => { if (event.pointerType === "mouse") movePill(event); }, { passive: true });

/* ---------- A press sets free what the category is made of: petals for Academic, bubbles for the others ---------- */
function burst(x, y, name) {
  if (quiet.matches || !name) return;
  const cloud = document.createElement("div");
  cloud.className = `burst ${name}`;
  cloud.setAttribute("aria-hidden", "true");
  document.body.append(cloud);
  const flights = [];
  for (let i = 0; i < PLAY.pieces; i++) {
    const piece = document.createElement("i");
    const size = 12 + Math.random() * 18;
    piece.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
    cloud.append(piece);
    const way = (i / PLAY.pieces) * Math.PI * 2 + Math.random() * 0.5;
    const far = 60 + Math.random() * 90;
    const [dx, dy, spin] = [Math.cos(way) * far, Math.sin(way) * far, (Math.random() - 0.5) * 540];
    // Petals fall and sway, bubbles rise
    const drift = name === "academic" ? 150 + Math.random() * 90 : -(90 + Math.random() * 80);
    flights.push(piece.animate([
      { transform: "translate(-50%, -50%) scale(0.2)", opacity: 1, easing: "cubic-bezier(0.15, 0.8, 0.4, 1)" },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.35, easing: "ease-in" },
      { transform: `translate(calc(-50% + ${dx * 1.3 + (Math.random() - 0.5) * 70}px), calc(-50% + ${dy + drift}px)) rotate(${spin}deg) scale(0.7)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 600, fill: "forwards" }).finished);
  }
  Promise.allSettled(flights).then(() => cloud.remove());
}
document.addEventListener("click", (event) => {
  const { target } = event;
  if (event.defaultPrevented && !target.closest(".pick summary")) return;
  if (target.closest("a, button") || getSelection()?.toString()) return;
  const place = target.closest(".professional, .academic, .leadership");
  if (!place) return;
  let [x, y] = [event.clientX, event.clientY];
  if (!event.detail) { const box = target.getBoundingClientRect(); [x, y] = [box.left + 24, box.top + box.height / 2]; } // pressed with the keyboard
  burst(x, y, nameOf(place));
});

/* ---------- Arrow keys walk through the chapters ---------- */
document.addEventListener("keydown", (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  const summary = step && event.target.closest?.(".pick summary");
  if (!summary) return;
  const all = [...summary.closest(".pick").querySelectorAll(":scope > details")];
  const next = all[all.indexOf(summary.parentElement) + step];
  if (!next) return;
  event.preventDefault();
  if (matchMedia("(min-width: 52rem)").matches) {
    all.forEach((entry) => { if (entry !== next) entry.open = false; });
    next.open = true;
  }
  next.querySelector("summary").focus();
});

/* ---------- Copy the email address ---------- */
document.addEventListener("click", async (event) => {
  const button = event.target.closest(".copy");
  if (!button) return;
  const say = (word) => {
    button.textContent = word;
    clearTimeout(button.wait);
    button.wait = setTimeout(() => { button.textContent = "Copy"; }, 2200);
  };
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    say("Copied");
  } catch {
    // Some browsers do not allow copying here, so select the address instead
    const range = document.createRange();
    range.selectNodeContents(button.previousElementSibling);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    say(document.execCommand("copy") ? "Copied" : "Selected");
  }
});

/* ---------- Brands: the line below tells how I worked with the one being pointed at ---------- */
function tellBrand(event) {
  const brand = event.target.closest?.(".brand");
  const note = document.querySelector(".brand-note");
  if (!note || (!brand && !note.classList.contains("is-detail"))) return;
  note.dataset.rest ??= note.textContent;
  note.textContent = brand ? brand.querySelector(".brand-detail").textContent : note.dataset.rest;
  note.classList.toggle("is-detail", Boolean(brand));
}
document.addEventListener("pointerover", (event) => { if (event.pointerType === "mouse") tellBrand(event); }, { passive: true });
document.addEventListener("focusin", tellBrand);

/* ---------- The row of logos runs. It slows to a stop under the pointer, and can be dragged and thrown ---------- */
function startStrip() {
  const strip = document.querySelector(".strip");
  if (!strip) return;
  // Start from one plain list, whatever was here before
  const list = strip.querySelector("ul");
  strip.replaceChildren(list);
  strip.className = "strip";
  if (quiet.matches) return;
  const track = document.createElement("div");
  track.className = "strip-track";
  strip.append(track);
  track.append(list);
  strip.classList.add("is-running");
  const length = list.getBoundingClientRect().width;
  // Enough copies to fill the widest window. They are only for the eye
  for (let i = 0; i < Math.ceil(2600 / length); i++) {
    const copy = list.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("a").forEach((link) => { link.tabIndex = -1; });
    track.append(copy);
  }

  const stop = strip.parentElement.querySelector(".strip-stop");
  let paused = false;
  let over = false;
  let held = null; // where the hand took hold
  let at = 0;
  let speed = PLAY.run;
  let before = performance.now();
  const place = () => { at = ((at % length) + length) % length; track.style.transform = `translate3d(${-at}px, 0, 0)`; };
  const step = (now) => {
    if (!strip.isConnected) return;
    const passed = Math.min(now - before, 50) / 1000;
    before = now;
    if (!held) {
      const wanted = paused || over || strip.contains(document.activeElement) ? 0 : PLAY.run;
      speed += (wanted - speed) * (1 - Math.exp(-passed * 4.5));
      if (Math.abs(speed) > 0.5) { at += speed * passed; place(); }
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);

  const setPaused = (value) => {
    paused = value;
    stop.textContent = paused ? "Play" : "Pause";
    stop.setAttribute("aria-pressed", paused);
  };
  setPaused(false);
  stop.onclick = () => setPaused(!paused);
  strip.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") over = true; });
  strip.addEventListener("pointerleave", () => { over = false; });
  // A logo reached with the keyboard is brought into view
  strip.addEventListener("focusin", (event) => {
    strip.scrollLeft = 0;
    if (!event.target.matches(":focus-visible")) return;
    at = event.target.closest("li").offsetLeft - 48;
    speed = 0;
    place();
  });

  strip.addEventListener("pointerdown", (event) => {
    if (event.button) return;
    held = { x: event.clientX, at, last: event.clientX, when: performance.now(), moved: false };
  });
  const move = (event) => {
    if (!held) return;
    if (!strip.isConnected) { removeEventListener("pointermove", move); return; }
    const way = event.clientX - held.x;
    if (!held.moved && Math.abs(way) < 6) return;
    held.moved = true;
    strip.classList.add("is-held");
    const now = performance.now();
    speed = 0.6 * speed + 0.4 * (-(event.clientX - held.last) / Math.max(now - held.when, 8)) * 1000;
    speed = Math.max(-2400, Math.min(2400, speed));
    Object.assign(held, { last: event.clientX, when: now });
    at = held.at - way;
    place();
  };
  const release = () => {
    if (!held) return;
    if (performance.now() - held.when > 90) speed = 0;
    if (held.moved) { strip.dataset.thrown = "yes"; setTimeout(() => { delete strip.dataset.thrown; }, 60); }
    held = null;
    strip.classList.remove("is-held");
  };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
}
// Letting go after a drag is not a press on the logo below
document.addEventListener("click", (event) => {
  if (event.target.closest?.(".strip")?.dataset.thrown) { event.preventDefault(); event.stopPropagation(); }
}, true);

/* ---------- Each page and each scroll ---------- */
let watchers = [];
function startPlay() {
  watchers.forEach((watcher) => watcher.disconnect());
  // The sky takes on the colour of the category in the middle of the window
  const mood = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) document.body.dataset.mood = nameOf(target) ?? "";
  }, { rootMargin: "-45% 0px -45% 0px" });
  document.querySelectorAll("main > *, .glance > *").forEach((part) => { if (!part.matches(".glance")) mood.observe(part); });

  watchers = [mood];
  startStrip();
}
startPlay();
