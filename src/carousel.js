// The pages of the work in one row. It scrolls and swipes by itself, and this adds the arrows,
// the count and the stage that is being shown. It never moves on its own.
function startCarousel() {
  const box = document.querySelector(".submission");
  if (!box) return;
  const track = box.querySelector(".track-pages");
  const pages = [...track.children];
  const stages = [...box.querySelectorAll(".stages a")];
  const [back, next] = box.querySelectorAll("[data-turn]");
  const count = box.querySelector(".turn-count");
  let now = -1;

  const go = (index, smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches) => {
    const page = pages[Math.max(0, Math.min(pages.length - 1, index))];
    track.scrollTo({ left: page.offsetLeft - (track.clientWidth - page.offsetWidth) / 2, behavior: smooth ? "smooth" : "instant" });
  };
  const show = (index) => {
    if (index === now) return;
    now = index;
    pages.forEach((page, i) => page.classList.toggle("is-now", i === index));
    stages.forEach((link, i) => {
      if (i !== Number(pages[index].dataset.stage)) return link.removeAttribute("aria-current");
      link.setAttribute("aria-current", "true");
      const row = link.closest("ol");
      const item = link.parentElement;
      row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.offsetWidth) / 2, behavior: "smooth" });
    });
    count.textContent = `${index + 1} of ${pages.length}`;
    back.disabled = index === 0;
    next.disabled = index === pages.length - 1;
  };
  // The page nearest the middle is the one being shown
  const read = () => {
    const middle = track.scrollLeft + track.clientWidth / 2;
    const distance = pages.map((page) => Math.abs(page.offsetLeft + page.offsetWidth / 2 - middle));
    show(distance.indexOf(Math.min(...distance)));
  };

  let waiting = false;
  track.addEventListener("scroll", () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; read(); });
  }, { passive: true });
  back.addEventListener("click", () => go(now - 1));
  next.addEventListener("click", () => go(now + 1));
  stages.forEach((link, i) => link.addEventListener("click", (event) => {
    event.preventDefault();
    go(pages.findIndex((page) => Number(page.dataset.stage) === i));
  }));
  track.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    go(now + step);
  });
  // A page at the side comes to the middle first. Pressing it there opens it
  track.addEventListener("click", (event) => {
    const page = event.target.closest("li");
    if (!page || event.detail === 0 || page.matches(".is-now")) return;
    event.preventDefault();
    event.stopPropagation();
    go(pages.indexOf(page));
  });
  track.addEventListener("focusin", (event) => { const page = event.target.closest("li"); if (page && event.target.matches(":focus-visible")) go(pages.indexOf(page)); });
  // After the full size view closes, the carousel stands at the page last read
  track.addEventListener("bringpage", (event) => go(pages.indexOf(event.target), false));
  addEventListener("resize", () => { if (track.isConnected) go(now, false); });

  box.querySelector(".turn").hidden = false;
  box.classList.add("is-carousel");
  read();
}
startCarousel();
