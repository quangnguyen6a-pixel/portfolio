// The Q on the home page. Moving it uncovers what stands behind the headline, one note at a time.
// Pressing it opens the whole view, and arrow keys take it from note to note.
// When nobody is using it, it goes home so the headline stays readable.
function startLens() {
  const hero = document.getElementById("hero");
  const lens = document.getElementById("lens");
  if (!hero || !lens) return;
  const headline = hero.querySelector(".hero-layer");
  const layer = () => hero.querySelector(".hero-under:not([hidden])");
  const isOpen = () => hero.classList.contains("is-open");
  const clamp = (value, max) => Math.min(Math.max(value, 0), max);

  // The notes and their centres, measured inside the hero
  const notes = () => {
    const box = hero.getBoundingClientRect();
    return [...layer().querySelectorAll(".notes li")].map((element) => {
      const at = element.getBoundingClientRect();
      return { element, x: at.left - box.left + at.width / 2, y: at.top - box.top + at.height / 2 };
    });
  };
  const nearest = (x, y) => notes().map((note) => ({ ...note, far: Math.hypot(note.x - x, note.y - y) })).sort((a, b) => a.far - b.far)[0];

  const moveTo = (x, y) => {
    hero.style.setProperty("--x", `${clamp(x, hero.clientWidth)}px`);
    hero.style.setProperty("--y", `${clamp(y, hero.clientHeight)}px`);
    // The ring fills up as the Q gets further along the notes
    const list = notes();
    const { element, far } = nearest(x, y);
    list.forEach((note) => note.element.classList.toggle("is-near", note.element === element && far < lens.offsetWidth * 0.55));
    lens.style.setProperty("--done", hero.classList.contains("is-moving") ? (list.findIndex((note) => note.element === element) + 1) / list.length : 0);
  };

  // The Q catches up with the hand instead of jumping to it, and settles on a note that is close
  let goal = null;
  let gliding = 0;
  const glide = (x, y) => {
    goal = [x, y];
    if (gliding) return;
    let before = performance.now();
    const step = (now) => {
      if (!goal) { gliding = 0; return; }
      const pull = 1 - Math.exp(-Math.min(now - before, 50) / 55);
      before = now;
      const at = [lens.offsetLeft, lens.offsetTop];
      const gap = [goal[0] - at[0], goal[1] - at[1]];
      const near = Math.hypot(...gap) < 1.5;
      moveTo(...(near ? goal : [at[0] + gap[0] * pull, at[1] + gap[1] * pull]));
      gliding = near ? 0 : requestAnimationFrame(step);
    };
    gliding = requestAnimationFrame(step);
  };

  let opening = 0; // timer for the lens to open
  let intro = 0; // timer for the first look to begin
  let look = 0; // frame of the first look
  const stopIntro = () => {
    cancelAnimationFrame(look);
    clearTimeout(intro);
    clearTimeout(opening);
    hero.classList.remove("is-drawing", "is-closed");
  };
  const goHome = () => {
    goal = null;
    stopIntro();
    hero.classList.remove("is-moving");
    hero.style.removeProperty("--x");
    hero.style.removeProperty("--y");
    lens.style.removeProperty("--done");
    hero.querySelectorAll(".is-near").forEach((note) => note.classList.remove("is-near"));
  };
  const follow = (event) => {
    if (isOpen()) return;
    stopIntro();
    hero.classList.add("is-moving");
    const box = hero.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    const note = nearest(x, y);
    const hold = note.far < lens.offsetWidth * 0.6 ? 0.6 : 0;
    glide(x + (note.x - x) * hold, y + (note.y - y) * hold);
  };

  // Mouse: the Q follows the pointer. Touch and pen: drag the Q itself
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

  const show = (open) => {
    goHome();
    lens.setAttribute("aria-pressed", open);
    hero.classList.toggle("is-open", open);
    headline.classList.toggle("is-covered", open);
    layer().setAttribute("aria-hidden", !open);
  };
  lens.addEventListener("click", () => {
    if (dragged) { dragged = false; return; }
    show(!isOpen());
  });

  const steps = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
  let at = -1;
  lens.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) return show(false);
    const step = steps[event.key];
    if (!step || isOpen()) return;
    event.preventDefault();
    stopIntro();
    hero.classList.add("is-moving");
    const list = notes();
    at = at < 0 && step < 0 ? list.length - 1 : (at + step + list.length) % list.length;
    glide(list[at].x, list[at].y);
  });
  lens.addEventListener("blur", () => { at = -1; goHome(); });
  addEventListener("resize", goHome);

  // Opening, once per visit: the Q draws itself, looks at two notes and goes home
  let seen = false;
  try { seen = sessionStorage.getItem("q-intro") === "seen"; sessionStorage.setItem("q-intro", "seen"); } catch {}
  if (seen || scrollY > 80 || !document.documentElement.classList.contains("motion")) return;
  hero.classList.add("is-drawing", "is-closed");
  opening = setTimeout(() => hero.classList.remove("is-closed"), 800);
  intro = setTimeout(() => {
    hero.classList.remove("is-drawing");
    hero.classList.add("is-moving");
    const home = [lens.offsetLeft, lens.offsetTop];
    const list = notes();
    const [first, last] = [list[0], list.at(-1)];
    // Each note is held for a moment, so there is time to read it
    const stops = [home, [first.x, first.y], [first.x, first.y], [last.x, last.y], [last.x, last.y], home];
    const began = performance.now();
    const length = 4000;
    const step = (now) => {
      const place = clamp((now - began) / length, 1) * (stops.length - 1);
      const i = Math.min(Math.floor(place), stops.length - 2);
      const t = place - i;
      const ease = t * t * (3 - 2 * t);
      moveTo(...[0, 1].map((axis) => stops[i][axis] + (stops[i + 1][axis] - stops[i][axis]) * ease));
      if (now - began < length) look = requestAnimationFrame(step);
      else goHome();
    };
    look = requestAnimationFrame(step);
  }, 1900);
}
startLens();
