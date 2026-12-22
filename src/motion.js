// Starts illustrations when they scroll into view, and spreads a project's colour when it is opened.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
if (!calm.matches) document.documentElement.classList.add("motion");

function startMotion() {
  if (calm.matches) return;
  const watcher = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("play");
      watcher.unobserve(target);
    }
  }, { threshold: 0.45 });
  document.querySelectorAll(".art, .contact").forEach((item) => watcher.observe(item));

  // Pointing at a project plays its illustration again, once the last run is over
  document.querySelectorAll(".block").forEach((block) => {
    const picture = block.querySelector(".art");
    if (!picture) return;
    const replay = () => {
      if (picture.getAnimations({ subtree: true }).some((a) => a.playState !== "finished")) return;
      picture.classList.remove("play");
      picture.querySelectorAll("*").forEach((part) => { part.style.animation = "none"; });
      picture.getBoundingClientRect();
      picture.querySelectorAll("*").forEach((part) => { part.style.animation = ""; });
      picture.classList.add("play");
    };
    block.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") replay(); });
    block.addEventListener("focus", replay);
  });
}

document.addEventListener("click", (event) => {
  const block = event.target.closest("a.block");
  if (!block || calm.matches || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const box = block.getBoundingClientRect();
  // A keyboard press has no pointer position, so start from the middle of the block
  const x = event.detail ? event.clientX : box.left + box.width / 2;
  const y = event.detail ? event.clientY : box.top + box.height / 2;
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const wipe = document.createElement("div");
  wipe.className = "wipe";
  wipe.style.backgroundColor = getComputedStyle(block).backgroundColor;
  document.body.append(wipe);
  const open = window.openPage ?? ((href) => location.assign(href));
  const spread = wipe.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
    { duration: 480, easing: "cubic-bezier(0.6, 0, 0.3, 1)", fill: "forwards" });
  spread.onfinish = () => open(block.getAttribute("href"));
});

// Clear the colour when a visitor comes back with the browser's Back button
addEventListener("pageshow", () => document.querySelectorAll(".wipe").forEach((wipe) => wipe.remove()));

startMotion();
