// Counts visits with Google Analytics, only on the published site and only after the visitor agrees.
// The tag id is "analytics" in content/site.json. Leave it empty to turn counting off.
function startTracking() {
  const id = document.documentElement.dataset.analytics;
  const settings = document.querySelector(".privacy-link");
  if (!id || location.protocol !== "https:") return;
  const KEY = "q-analytics";
  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = (choice) => { try { localStorage.setItem(KEY, choice); } catch {} };

  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    // Visits only: nothing for advertising
    window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    window.gtag("js", new Date());
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
    document.head.append(tag);
  };
  // Removes the cookies Analytics has set, on this address and its parents
  const forget = () => {
    const names = document.cookie.split("; ").map((pair) => pair.split("=")[0]).filter((name) => /^_ga/.test(name));
    const parts = location.hostname.split(".");
    const hosts = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
    names.forEach((name) => hosts.forEach((host) => { document.cookie = `${name}=; max-age=0; path=/${host}`; }));
  };

  const ask = () => {
    if (document.querySelector(".consent")) return;
    const box = document.createElement("section");
    box.className = "consent";
    box.setAttribute("aria-label", "Visit statistics");
    box.innerHTML = `<p>May I use Google Analytics cookies to see which pages people visit? They are not used for advertising.</p>
      <div><button type="button" data-choice="no">No thanks</button><button type="button" data-choice="yes">Allow</button></div>`;
    box.addEventListener("click", (event) => {
      const choice = event.target.dataset.choice;
      if (!choice) return;
      save(choice);
      box.remove();
      if (choice === "yes") load();
      else {
        forget();
        if (loaded) location.reload(); // a tag that is already running only stops with a fresh page
      }
    });
    document.body.append(box);
    return box;
  };

  settings.hidden = false;
  settings.addEventListener("click", () => ask()?.querySelector("button").focus());
  if (saved() === "yes") load();
  else if (saved() !== "no") ask();
}
startTracking();
