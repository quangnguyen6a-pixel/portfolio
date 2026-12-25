// The Q on the home page. Moving it reveals the Vietnamese headline underneath.
// Pressing it switches the whole headline. Arrow keys move it too.
// When nobody is using it, it goes home so the headline stays readable.
function startLens() {
  const hero = document.getElementById("hero");
  const lens = document.getElementById("lens");
  if (!hero || !lens) return;
  const [english, vietnamese] = hero.querySelectorAll(".hero-layer");

  let opening = 0; // timer for the lens to open
  let intro = 0; // timer for the sweep to begin
  let sweep = 0; // frame of the opening sweep
  const clamp = (value, max) => Math.min(Math.max(value, 0), max);
  const moveTo = (x, y) => {
    hero.style.setProperty("--x", `${clamp(x, hero.clientWidth)}px`);
    hero.style.setProperty("--y", `${clamp(y, hero.clientHeight)}px`);
  };
  // The Q catches up with the hand instead of jumping to it
  let goal = null;
  let gliding = 0;
  const glide = (x, y) => {
    goal = [x, y];
    if (gliding) return;
    let before = performance.now();
    const step = (now) => {
      if (!goal) { gliding = 0; return; }
      const pull = 1 - Math.exp(-Math.min(now - before, 50) / 45);
      before = now;
      const at = [lens.offsetLeft, lens.offsetTop];
      const gap = [goal[0] - at[0], goal[1] - at[1]];
      const near = Math.hypot(...gap) < 1.5;
      moveTo(...(near ? goal : [at[0] + gap[0] * pull, at[1] + gap[1] * pull]));
      gliding = near ? 0 : requestAnimationFrame(step);
    };
    gliding = requestAnimationFrame(step);
  };
  const goHome = () => {
    goal = null;
    stopIntro();
    hero.classList.remove("is-moving");
    hero.style.removeProperty("--x");
    hero.style.removeProperty("--y");
  };
  const stopIntro = () => {
    cancelAnimationFrame(sweep);
    clearTimeout(intro);
    clearTimeout(opening);
    hero.classList.remove("is-drawing", "is-closed");
  };
  const follow = (event) => {
    if (hero.classList.contains("is-vi")) return;
    stopIntro();
    hero.classList.add("is-moving");
    const box = hero.getBoundingClientRect();
    glide(event.clientX - box.left, event.clientY - box.top);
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
    stopIntro();
    hero.classList.add("is-moving");
    moveTo(lens.offsetLeft + step[0] * 32, lens.offsetTop + step[1] * 32);
  });

  lens.addEventListener("blur", goHome);
  addEventListener("resize", goHome);

  // Opening, once per visit: the Q draws itself, reads along the headline and goes home
  let seen = false;
  try { seen = sessionStorage.getItem("q-intro") === "seen"; sessionStorage.setItem("q-intro", "seen"); } catch {}
  if (seen || scrollY > 80 || !document.documentElement.classList.contains("motion")) return;
  hero.classList.add("is-drawing", "is-closed");
  opening = setTimeout(() => hero.classList.remove("is-closed"), 800);
  intro = setTimeout(() => {
    hero.classList.remove("is-drawing");
    hero.classList.add("is-moving");
    const text = english.querySelector(".headline");
    const home = [lens.offsetLeft, lens.offsetTop];
    const left = text.offsetLeft + text.offsetWidth * 0.14;
    const right = text.offsetLeft + text.offsetWidth * 0.8;
    const top = text.offsetTop + text.offsetHeight * 0.3;
    const low = text.offsetTop + text.offsetHeight * 0.68;
    const stops = [home, [right, top], [left, top], [right, low], home];
    const began = performance.now();
    const length = 3400;
    const step = (now) => {
      const at = clamp((now - began) / length, 1) * (stops.length - 1);
      const i = Math.min(Math.floor(at), stops.length - 2);
      const t = at - i;
      const ease = t * t * (3 - 2 * t);
      moveTo(...[0, 1].map((axis) => stops[i][axis] + (stops[i + 1][axis] - stops[i][axis]) * ease));
      if (now - began < length) sweep = requestAnimationFrame(step);
      else goHome();
    };
    sweep = requestAnimationFrame(step);
  }, 1900);
}
startLens();
