// Lists where one entry is open at a time: the results on the home page and the chapters of a project.
// On a wide screen the open entry stands beside the list. Without JavaScript they are simple fold out lists.
document.documentElement.classList.add("js");
const wide = matchMedia("(min-width: 52rem)");

// The open entry decides how tall the list has to be
function fitPick(pick) {
  const pane = pick.querySelector("details[open] > .pane");
  pick.style.minHeight = "";
  if (wide.matches && pane && pane.offsetHeight > pick.offsetHeight) pick.style.minHeight = `${pane.offsetHeight}px`;
}
function openEntry(entry) {
  entry.parentElement.querySelectorAll("details[open]").forEach((other) => { if (other !== entry) other.open = false; });
  entry.open = true;
}
function startPicks() {
  document.querySelectorAll(".pick").forEach((pick) => {
    fitPick(pick);
    new ResizeObserver(() => fitPick(pick)).observe(pick);
  });
}
document.addEventListener("toggle", (event) => {
  const pick = event.target.closest?.(".pick");
  if (!pick) return;
  fitPick(pick);
  // Play the illustration of the entry that was just opened
  const picture = event.target.open && event.target.querySelector(".art");
  if (picture) {
    picture.classList.remove("play");
    requestAnimationFrame(() => requestAnimationFrame(() => picture.classList.add("play")));
  }
}, true);

document.addEventListener("click", (event) => {
  // Beside the list there is always one entry open, so pressing it again keeps it
  const summary = event.target.closest(".pick summary");
  if (summary && wide.matches && summary.parentElement.open) event.preventDefault();

  // A number leads to the chapter that explains it
  const link = event.target.closest('.band a[href^="#"]');
  const entry = link && document.querySelector(link.getAttribute("href"))?.closest(".pick details");
  if (!entry) return;
  event.preventDefault();
  openEntry(entry);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  entry.closest(".pick").scrollIntoView({ block: wide.matches ? "center" : "start", behavior: calm ? "auto" : "smooth" });
  entry.querySelector("summary").focus({ preventScroll: true });
});
wide.addEventListener("change", () => document.querySelectorAll(".pick").forEach(fitPick));
startPicks();
