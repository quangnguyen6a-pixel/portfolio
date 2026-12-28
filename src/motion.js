// Starts illustrations when they scroll into view, and spreads a project's colour when it is opened.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
if (!calm.matches) document.documentElement.classList.add("motion");

// Figures are visible from the start. This only plays once over them: first the number, then its label, then the context.
// Nothing is left behind when it ends, so a figure can never stay hidden, whatever happens to this script
function reveal(item) {
  const parts = [".figure", ".label", ".dots, .context", ".from"].map((name) => item.querySelectorAll(name));
  parts.forEach((group, i) => group.forEach((part) => part.animate(
    [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
    { duration: 320, delay: i * 80, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" })));
}

function startMotion() {
  if (calm.matches) return;
  const watcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      watcher.unobserve(target);
      if (target.matches(".art, .contact")) target.classList.add("play");
      else reveal(target);
    }
  });
  document.querySelectorAll(".art, .contact, .stat, .awards li, .band li").forEach((item) => watcher.observe(item));

  // Pointing at a project lets the light cross its glass and plays the drawing's own small move again
  document.querySelectorAll(".block").forEach((block) => {
    const picture = block.querySelector(".art");
    if (!picture) return;
    const replay = () => {
      if (!picture.matches(".play") || picture.getAnimations({ subtree: true }).some((a) => a.playState !== "finished")) return;
      const parts = picture.querySelectorAll(".act, .sheen, .art-route .body");
      picture.classList.add("again");
      parts.forEach((part) => { part.style.animation = "none"; });
      picture.getBoundingClientRect();
      parts.forEach((part) => { part.style.animation = ""; });
    };
    block.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") replay(); });
    block.addEventListener("focus", replay);
  });
}

// The pointer colours the part of a number it is over, like the Q on the headline
document.addEventListener("pointermove", (event) => {
  const figure = event.target.closest?.(".stat, .awards li, .band li")?.querySelector(".figure");
  if (!figure) return;
  const box = figure.getBoundingClientRect();
  figure.style.setProperty("--px", `${event.clientX - box.left}px`);
  figure.style.setProperty("--py", `${event.clientY - box.top}px`);
}, { passive: true });

// The rim of a glass pane lights up where the pointer is. A pane inside another one is lit on its own
let lit = null;
document.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse") return;
  const pane = event.target.closest?.(".glass") ?? null;
  if (pane !== lit) {
    lit?.classList.remove("is-lit");
    pane?.classList.add("is-lit");
    lit = pane;
  }
  if (!pane) return;
  const box = pane.getBoundingClientRect();
  pane.style.setProperty("--gx", `${event.clientX - box.left}px`);
  pane.style.setProperty("--gy", `${event.clientY - box.top}px`);
}, { passive: true });

// The category's colour spreads from the press, so the next page starts in the colour the visitor chose
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-wipe]");
  if (!link || calm.matches || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const href = link.getAttribute("href");
  let left = false;
  const leave = () => {
    if (left) return;
    left = true;
    (window.openPage ?? ((to) => location.assign(to)))(href);
  };
  event.preventDefault();
  setTimeout(leave, 420); // the page opens even if the animation never finishes
  try {
    const box = link.getBoundingClientRect();
    // A keyboard press has no pointer position, so start from the middle of the link
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const wipe = document.createElement("div");
    wipe.className = "wipe";
    wipe.style.backgroundColor = getComputedStyle(link).getPropertyValue("--category");
    document.body.append(wipe);
    wipe.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }).onfinish = leave;
  } catch { leave(); }
});

// Clear the colour when a visitor comes back with the browser's Back button
addEventListener("pageshow", () => document.querySelectorAll(".wipe").forEach((wipe) => wipe.remove()));

startMotion();
