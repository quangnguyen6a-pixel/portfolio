// Opens a page of the work over the site, with the pages before and after it one press away.
// Without JavaScript, the same link simply opens the picture.
let viewer;
let pages = [];
let at = 0;

function buildViewer() {
  viewer = document.createElement("dialog");
  viewer.className = "viewer";
  viewer.setAttribute("aria-label", "Pages of the work");
  viewer.innerHTML = `<div class="viewer-pane">
      <div class="viewer-page" tabindex="0"><img alt=""></div>
      <div class="viewer-bar">
        <p class="viewer-text" aria-live="polite"><strong></strong><span></span> <span class="viewer-count"></span></p>
        <div class="viewer-tools">
          <button type="button" data-do="back">Previous</button>
          <button type="button" data-do="next">Next</button>
          <button type="button" data-do="size" aria-pressed="false">Zoom in</button>
          <button type="button" data-do="close">Close</button>
        </div>
      </div>
    </div>`;
  viewer.addEventListener("click", (event) => {
    const action = event.target.closest("button")?.dataset.do;
    if (action === "back") showPage(at - 1);
    else if (action === "next") showPage(at + 1);
    else if (action === "size" || event.target.matches(".viewer-page img")) zoomPage(!viewer.classList.contains("is-large"));
    else if (action === "close" || event.target === viewer) viewer.close();
  });
  viewer.addEventListener("keydown", (event) => {
    if (viewer.classList.contains("is-large")) return; // the arrows scroll an enlarged page
    if (event.key === "ArrowRight") showPage(at + 1);
    else if (event.key === "ArrowLeft") showPage(at - 1);
  });
  viewer.addEventListener("close", () => { document.documentElement.style.overflow = ""; if (pages[at]) { pages[at].focus({ preventScroll: true }); pages[at].closest("li")?.dispatchEvent(new CustomEvent("bringpage", { bubbles: true })); } });
  document.body.append(viewer);
}

function zoomPage(large) {
  viewer.classList.toggle("is-large", large);
  const button = viewer.querySelector("[data-do=size]");
  button.textContent = large ? "Fit to screen" : "Zoom in";
  button.setAttribute("aria-pressed", large);
}

function showPage(index) {
  at = (index + pages.length) % pages.length;
  const link = pages[at];
  const caption = link.dataset.caption ?? link.querySelector(".page-caption").textContent;
  const image = viewer.querySelector("img");
  image.src = link.getAttribute("href");
  image.alt = caption;
  viewer.querySelector(".viewer-page").scrollTo(0, 0);
  viewer.querySelector("strong").textContent = link.dataset.name;
  viewer.querySelector(".viewer-text span").textContent = caption;
  viewer.querySelector(".viewer-count").textContent = `${at + 1} of ${pages.length}`;
  zoomPage(false);
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-view]");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || !window.HTMLDialogElement) return;
  event.preventDefault();
  pages = [...link.closest("section").querySelectorAll("a[data-view]")];
  if (!viewer?.isConnected) buildViewer();
  viewer.classList.toggle("is-single", pages.length === 1);
  showPage(pages.indexOf(link));
  viewer.showModal();
  document.documentElement.style.overflow = "hidden";
});
