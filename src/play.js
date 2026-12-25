// Everything that answers the visitor's hand: cards that lean, shapes that follow, petals, counting numbers.
// All of it is extra. The pages read and work the same without this file, or when a visitor asks for less motion.
const PLAY = {
  lean: 5,        // how far a card leans, in degrees
  magnet: 0.22,   // how strongly buttons are drawn to the pointer
  pieces: 11,     // petals or bubbles in one press
  count: 900,     // how long a number counts, in milliseconds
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

/* ---------- Numbers count up to their value ---------- */
const counting = new WeakMap();
function countUp(element, length = PLAY.count) {
  const text = counting.get(element) ?? element.textContent;
  const [, before, digits, after] = text.match(/^([^\d]*)([\d,]+)([^\d]*)$/) ?? [];
  const goal = Number(digits?.replaceAll(",", ""));
  if (quiet.matches || counting.has(element) || !(goal > 2) || /[a-z]/i.test(text)) return;
  counting.set(element, text);
  element.style.minWidth = `${element.getBoundingClientRect().width}px`; // nothing beside it moves
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    element.textContent = text;
    element.style.minWidth = "";
    counting.delete(element);
  };
  const began = performance.now();
  const step = (now) => {
    if (over) return;
    const at = Math.min((now - began) / length, 1);
    if (at === 1) return finish();
    const value = Math.round(goal * (1 - (1 - at) ** 4));
    element.textContent = before + (digits.includes(",") ? value.toLocaleString("en-US") : value) + after;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  setTimeout(finish, length + 250); // the true number always stands in the end
}
document.addEventListener("toggle", (event) => {
  if (!event.target.open) return;
  if (event.target.matches(".ask")) countUp(event.target.querySelector(".figure"), 600);
  if (event.target.matches(".results details")) event.target.querySelectorAll(".trail strong").forEach((number) => countUp(number, 700));
}, true);

/* ---------- Arrow keys walk through the results and the chapters ---------- */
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

/* ---------- Each page and each scroll ---------- */
let watchers = [];
function startPlay() {
  watchers.forEach((watcher) => watcher.disconnect());
  // The sky takes on the colour of the category in the middle of the window
  const mood = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) document.body.dataset.mood = nameOf(target) ?? "";
  }, { rootMargin: "-45% 0px -45% 0px" });
  document.querySelectorAll("main > *, .glance > *").forEach((part) => { if (!part.matches(".glance")) mood.observe(part); });

  const numbers = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      numbers.unobserve(target);
      countUp(target);
    }
  }, { threshold: 0.4 });
  document.querySelectorAll(".ask .figure, .band .figure, .results details[open] .trail strong").forEach((number) => numbers.observe(number));
  watchers = [mood, numbers];
}
startPlay();
