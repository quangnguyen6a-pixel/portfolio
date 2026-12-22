// The Q on the home page. Moving it reveals the Vietnamese headline underneath.
// Pressing it switches the whole headline. Arrow keys move it too.
// When nobody is using it, it goes home so the headline stays readable.
function startLens() {
  const hero = document.getElementById("hero");
  const lens = document.getElementById("lens");
  if (!hero || !lens) return;
  const [english, vietnamese] = hero.querySelectorAll(".hero-layer");

  const clamp = (value, max) => Math.min(Math.max(value, 0), max);
  const moveTo = (x, y) => {
    hero.style.setProperty("--x", `${clamp(x, hero.clientWidth)}px`);
    hero.style.setProperty("--y", `${clamp(y, hero.clientHeight)}px`);
  };
  const goHome = () => {
    hero.classList.remove("is-moving");
    hero.style.removeProperty("--x");
    hero.style.removeProperty("--y");
  };
  const follow = (event) => {
    if (hero.classList.contains("is-vi")) return;
    hero.classList.add("is-moving");
    const box = hero.getBoundingClientRect();
    moveTo(event.clientX - box.left, event.clientY - box.top);
  };

  // Mouse: the Q follows the pointer. Touch and pen: drag the Q itself.
  let start = null;
  let dragged = false;
  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") return follow(event);
    if (!start) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) dragged = true;
    if (dragged) follow(event);
  });
  lens.addEventListener("pointerdown", (event) => {
    dragged = false;
    if (event.pointerType === "mouse") return;
    start = { x: event.clientX, y: event.clientY };
    lens.setPointerCapture(event.pointerId);
  });
  hero.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") goHome(); });
  for (const type of ["pointerup", "pointercancel"]) lens.addEventListener(type, () => { start = null; });

  lens.addEventListener("click", () => {
    if (dragged) { dragged = false; return; }
    const open = lens.getAttribute("aria-pressed") !== "true";
    goHome();
    lens.setAttribute("aria-pressed", open);
    hero.classList.toggle("is-vi", open);
    english.setAttribute("aria-hidden", open);
    vietnamese.setAttribute("aria-hidden", !open);
  });

  const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  lens.addEventListener("keydown", (event) => {
    const step = steps[event.key];
    if (!step || hero.classList.contains("is-vi")) return;
    event.preventDefault();
    hero.classList.add("is-moving");
    moveTo(lens.offsetLeft + step[0] * 32, lens.offsetTop + step[1] * 32);
  });

  lens.addEventListener("blur", goHome);
  addEventListener("resize", goHome);
}
startLens();
