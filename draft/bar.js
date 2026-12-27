document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-try]");
  if (!button) return;
  const hero = document.getElementById("hero");
  const lens = document.getElementById("lens");
  if (hero.classList.contains("is-open")) lens.click();
  hero.querySelectorAll(".hero-under").forEach((layer) => { layer.hidden = !layer.classList.contains(`is-${button.dataset.try}`); });
  document.querySelectorAll("[data-try]").forEach((other) => other.setAttribute("aria-pressed", other === button));
  scrollTo({ top: 0, behavior: "smooth" });
});
