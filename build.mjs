// Turns the files in content/ into a finished website in dist/.
// Run with: node build.mjs (Node 18 or newer, nothing to install)
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { art } from "./art.mjs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const esc = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// DRAFT=1 also shows the chapters that still need content, with the question to answer
const draft = process.env.DRAFT === "1";
const site = read("content/site.json");
const projects = readdirSync("content/projects")
  .filter((file) => file.endsWith(".json"))
  .map((file) => read(`content/projects/${file}`))
  .sort((a, b) => a.order - b.order);
const bySlug = Object.fromEntries(projects.map((project) => [project.slug, project]));
// A project takes its colour from its category
const categoryOf = Object.fromEntries(site.categories.flatMap((category) => category.projects.map((slug) => [slug, category])));

/* ---------- Components ---------- */

// The Q: the inside of the ring has radius 40 in a 100 by 100 box
const qMark = (className = "q-mark") => `<svg class="${className}" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="45" pathLength="1"/><path d="M70 70 106 106" pathLength="1"/></svg>`;

const page = ({ title, description, root, body, current = "", script = "" }) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <link rel="icon" href="${root}img/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&amp;display=swap">
  <link rel="stylesheet" href="${root}style.css">
  <link rel="stylesheet" href="${root}motion.css">
  <link rel="stylesheet" href="${root}glass.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header glass">
    <a class="site-name" href="${root}index.html">${qMark()}<span>${esc(site.name)}</span></a>
    <nav aria-label="Main">
      ${site.categories.map(({ slug, nav }) =>
        `<a class="${slug}" href="${root}${slug}.html"${slug === current ? ' aria-current="true"' : ""}>${esc(nav)}</a>`).join("\n      ")}
      <a href="${root}index.html#contact">Contact</a>
    </nav>
  </header>
  <main id="main">${body}</main>
  <footer class="site-footer">${esc(site.name)}, Ho Chi Minh City</footer>
  <script src="${root}field.js"></script>
  <script src="${root}pick.js"></script>
  <script src="${root}motion.js"></script>
  <script src="${root}play.js"></script>${script}
</body>
</html>
`;

// Logos live in public/img/logos. A file with the right name appears by itself, and a missing one is left out.
// A DRAFT=1 build shows an empty tile with the file name it is waiting for
const logos = (list = [], root = "") => {
  const tiles = list.map(({ file, name }) => {
    const found = ["svg", "png", "webp", "jpg"].map((type) => `${file}.${type}`).find((path) => existsSync(`public/img/logos/${path}`));
    if (found) return `<span class="logo"><img src="${root}img/logos/${found}" alt="${esc(name)}"></span>`;
    return draft ? `<span class="logo is-empty" lang="vi"><strong>Logo ${esc(name)}</strong> ${file}.svg</span>` : "";
  }).join("");
  return tiles && `<span class="logos">${tiles}</span>`;
};

// Chapters follow one order for every project. A project can set its own with "plan", and name its own chapters.
// A project with fewer than three written chapters is shown without a link or a page of its own
const chapterName = Object.fromEntries(site.chapters.map(({ key, name }) => [key, name]));
const chaptersOf = (project) => (project.plan ?? site.chapters.map(({ key }) => key))
  .map((key) => ({ key, name: chapterName[key], ...project.chapters[key] })).filter((c) => c.text || c.points || (draft && c.need));
const isReady = (project) => chaptersOf(project).length >= 3;
const projectLink = (slug, text, root = "") => isReady(bySlug[slug])
  ? `<a class="${categoryOf[slug].slug}" data-wipe href="${root}work/${slug}.html">${text}</a>` : `<span>${text}</span>`;

// The main result: the figure is large, the rest of the achievement stands beside it
const result = ({ figure, title }) => `<strong class="figure">${esc(figure).replace("-", "\u2060-\u2060")}${title ? ` <span>${esc(title)}</span>` : ""}</strong>`;
const status = (project) => project.status ? `<span class="status">${esc(project.status)}</span>` : "";

// Every card reads in the same order: name, role or focus, question, result, context, link
const block = (project, root, level = "h2") => {
  const tag = isReady(project) ? "a" : "div";
  return `
      <${tag} class="block glass ${categoryOf[project.slug].slug}"${isReady(project) ? ` data-wipe href="${root}work/${esc(project.slug)}.html"` : ""}>
        <span class="block-top">${logos(project.logos, root)}<span class="block-client"><strong>${esc(project.client)}</strong><br><span class="block-type">${esc(project.role)}</span></span></span>
        <${level} class="question">${esc(project.question)}</${level}>
        <span class="block-foot"><span>${project.figure ? `${result(project)}<span class="block-label">${esc(project.label)}</span>${status(project)}` : ""}${
          isReady(project) ? `<span class="block-more">Explore case study</span>` : ""}</span>${art[project.art] ?? ""}</span>
      </${tag}>`;
};

const contactLinks = ({ email, linkedin, cv }) =>
  [
    email && `<li><a href="mailto:${esc(email)}">${esc(email)}</a><button class="copy" type="button" data-copy="${esc(email)}" aria-live="polite">Copy</button></li>`,
    linkedin && `<li><a href="${esc(linkedin)}">LinkedIn</a></li>`,
    cv && `<li><a href="${esc(cv)}">Read my CV (PDF)</a></li>`,
  ].filter(Boolean).join("\n          ");

const figures = (images = []) => images.length ? `
    <div class="shots">${images.map(({ file, alt, caption }) => `
      <figure><img src="../img/${esc(file)}" alt="${esc(alt)}" loading="lazy">${
        caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`).join("")}
    </div>` : "";

const seeMore = ({ slug, link }, root = "") => `<a class="more ${slug}" data-wipe href="${root}${slug}.html"><span>${esc(link)}</span>${qMark()}</a>`;
// A number that can be asked about: pressing it shows the question and the evidence behind it.
// It is a native details element, so it works with a keyboard and without JavaScript
const ask = ({ figure, label, question, answer, project }, group, kind = "") => `<details class="ask ${kind}" name="${group}">
            <summary><span class="figure">${esc(figure)}</span> <span class="label">${label}</span><span class="ask-mark" aria-hidden="true"></span></summary>
            <div class="answer"><p class="asked">${esc(question)}</p>${answer ? `<p>${esc(answer)}</p>` : ""}${
              project && isReady(bySlug[project]) ? `<p>${projectLink(project, "Explore case study")}</p>` : ""}</div>
          </details>`;
const askPlain = (item, group, kind) => ask({ ...item, label: esc(item.label) }, group, kind);

// Each category has a composition of its own, because each has a different story to tell
const compositions = {
  professional: (c) => `
        <div class="glance-text"><h3>${esc(c.name)}</h3><p>${esc(c.line)}</p>${seeMore(c)}</div>
        <div class="surface glass">${askPlain(c.lead, c.slug, "lead")}
          <ul class="roles">${c.roles.map((r) => `
            <li>${logos(bySlug[r.project].logos)}<h4>${projectLink(r.project, esc(bySlug[r.project].client))}</h4><p>${esc(r.role)}</p><p>${esc(r.when)}</p><p>${esc(r.evidence)}</p></li>`).join("")}
          </ul></div>`,
  academic: (c) => `
        <div class="surface glass"><div class="glance-text"><h3>${esc(c.name)}</h3><p>${esc(c.line)}</p></div>
          <div class="pick results">${c.projects.map((slug, i) => {
            const project = bySlug[slug];
            const main = project.numbers.find((n) => n.main);
            return `
            <details name="results"${i ? "" : " open"}>
              <summary><span class="figure">${esc(main.figure)}</span> <span class="label">${esc(project.client)}</span></summary>
              <div class="pane">
                <div class="pane-head"><p>${result(main)} <span class="label">${esc(main.label)}</span>${status(project)}</p>${logos(project.logos) || (art[project.art] ?? "")}</div>
                <h4>${esc(project.question)}</h4>
                <p class="pane-summary">${esc(project.summary)}</p>
                ${project.numbers.length > 1 ? `<ul class="trail">${project.numbers.filter((n) => !n.main).map((n) => `<li><strong>${esc(n.figure)}</strong> ${esc(n.label)}</li>`).join("")}</ul>` : ""}
                ${isReady(project) ? `<a class="button academic" data-wipe href="work/${slug}.html">Explore case study</a>` : ""}
              </div>
            </details>`;}).join("")}
          </div>
          <div class="surface-foot"><p>${esc(c.note)}</p>${seeMore(c)}</div></div>`,
  leadership: (c) => {
    const share = (g) => `<div class="share"><h4>${esc(g.name)}</h4><ul>${g.items.map((i) => `
              <li>${askPlain(i, c.slug)}</li>`).join("")}</ul></div>`;
    const [mine, everyone] = c.groups;
    return `
        <div class="glance-text glance-head"><h3>${esc(c.name)}</h3><p>${esc(c.line)}</p></div>
        <div class="surface glass"><h4>${esc(mine.name)}</h4>
          ${askPlain(c.lead, c.slug, "lead")}
          <ul class="wins">${mine.items.map((i) => `
            <li>${askPlain(i, c.slug)}</li>`).join("")}</ul>
          ${logos([...bySlug.sife.logos, ...bySlug["peaking-point"].logos])}</div>
        <div class="glance-text">${share(everyone)}${seeMore(c)}</div>`;
  },
};

const crumbs = (root, category, name) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>
        <li><a href="${root}index.html">Home</a></li><li>${name ? `<a href="${root}${category.slug}.html">${esc(category.name)}</a>` : `<span aria-current="page">${esc(category.name)}</span>`}</li>${
          name ? `<li><span aria-current="page">${esc(name)}</span></li>` : ""}</ol></nav>`;

const articles = (shelf) => shelf ? `
    <section class="shelf glass">
      <h2>${esc(shelf.heading)}</h2>
      <p>${esc(shelf.text)}</p>
      <ul>${shelf.items.map((item) => `
        <li>
          <h3><a href="${esc(item.url)}">${esc(item.title)}</a></h3>
          <p>${esc(item.note)}</p>
          <p class="composition">${esc(item.composition)}</p>
        </li>`).join("")}
      </ul>
    </section>` : "";

/* ---------- Pages ---------- */

const { hero } = site;
const home = page({
  title: site.title,
  description: site.description,
  root: "",
  script: `\n  <script src="lens.js"></script>`,
  body: `
    <div class="top">
    <section class="hero" id="hero">
      <div class="hero-layer"><h1 class="headline">${esc(hero.english)}</h1></div>
      <div class="hero-layer hero-vi" lang="vi" aria-hidden="true"><p class="headline">${esc(hero.vietnamese)}</p><span class="hello" aria-hidden="true">${esc(hero.hello)}</span></div>
      <button class="lens" id="lens" type="button" aria-pressed="false" aria-label="Read the headline in Vietnamese">${qMark("lens-ring")}</button>
    </section>
    <div class="intro">
      <p class="intro-text">${esc(hero.intro)}</p>
      <p class="hint">${esc(hero.hint)}</p>
    </div>
    </div>

    <section class="glance" id="work">
      <h2>${esc(site.glance.heading)}</h2>
      <p class="glance-hint">${esc(site.glance.hint)}</p>${site.categories.map((c) => `
      <article class="glance-block is-${c.slug} ${c.slug}">${compositions[c.slug](c)}
      </article>`).join("")}
    </section>

    <section class="row glass" id="skills">
      <h2>${esc(site.capabilities.heading)}</h2>
      <ul class="list">${site.capabilities.items.map((skill) => `
        <li><h3>${esc(skill.name)}</h3><p>${esc(skill.evidence)}</p>
          <p class="see">See ${new Intl.ListFormat("en-GB").format(skill.projects.map((slug) => projectLink(slug, esc(bySlug[slug].client))))}</p></li>`).join("")}
      </ul>
    </section>

    <section class="row glass" id="experience">
      <h2>${esc(site.timeline.heading)}</h2>
      <ul class="list journey">${site.timeline.items.map((job) => `
        <li class="${esc(job.category)}"><h3>${esc(job.role)}, ${esc(job.place)}</h3><p class="when">${esc(job.when)}</p><p>${esc(job.text)}</p></li>`).join("")}
      </ul>
    </section>

    <section class="contact" id="contact">
      <div>
        <h2>Have a question for Q?</h2>
        <ul>
          ${contactLinks(site.contact)}
        </ul>
      </div>
      ${qMark("contact-q")}
    </section>
  `,
});

// Every number leads to the chapter that explains it
const numbersBand = (project) => project.numbers.length ? `
    <ul class="band ${categoryOf[project.slug].slug}">${project.numbers.map((n) => {
      const inside = `${n.title ? result(n) : `<span class="figure">${esc(n.figure)}</span>`} <span class="label">${esc(n.label)}</span>`;
      return `
      <li${n.main ? ' class="is-main"' : ""}>${chaptersOf(project).some((c) => c.key === n.chapter) ? `<a href="#${n.chapter}">${inside}</a>` : inside}</li>`;}).join("")}
    </ul>` : "";

// Rounds of a competition in order, with who moved on after each one
const steps = (list) => list ? `<ol class="steps">${list.map((step) => `
          <li><h3>${esc(step.name)}</h3>${step.when ? `<p class="when">${esc(step.when)}</p>` : ""}<p>${esc(step.text)}</p>${step.result ? `<p class="step-result">${esc(step.result)}</p>` : ""}</li>`).join("")}</ol>` : "";
// Facts that come from someone else always name their source
const sources = (list) => list ? `<p class="sources">${list.length > 1 ? "Sources" : "Source"}: ${list.map(({ name, url }) => `<a href="${esc(url)}">${esc(name)}</a>`).join(", ")}</p>` : "";

const chapters = (project) => `
    <div class="pick chapters ${categoryOf[project.slug].slug}">${chaptersOf(project).map((c, i) => `
      <details name="chapters"${i ? "" : " open"}${draft && c.need ? ' class="is-waiting"' : ""}>
        <summary><h2>${esc(c.name)}</h2></summary>
        <div class="pane" id="${c.key}">${c.text ? `<p>${esc(c.text)}</p>` : ""}${c.points ? `<ul>${c.points.map((point) => `<li>${esc(point)}</li>`).join("")}</ul>` : ""}${steps(c.steps)}${sources(c.sources)}${
          c.need && draft ? `<p class="need" lang="vi"><strong>Chờ nội dung của bạn.</strong> ${esc(c.need)}</p>` : ""}</div>
      </details>`).join("")}
    </div>`;

// The work a team handed in. Files in public/work appear by themselves:
// <slug>.pdf is the full deck, and <slug>-1.jpg, <slug>-2.jpg and so on are the slides worth showing
const workFiles = readdirSync("public/work");
const submission = ({ slug, client, slides: titles = [] }) => {
  const number = (file) => Number(file.match(/-(\d+)\.\w+$/)[1]);
  const slides = workFiles.filter((file) => new RegExp(`^${slug}-\\d+\\.(png|jpe?g|webp)$`).test(file)).sort((a, b) => number(a) - number(b));
  const deck = workFiles.includes(`${slug}.pdf`);
  if (!slides.length && !deck) return draft && categoryOf[slug].slug === "academic" ? `
    <section class="submission glass">
      <h2>Our submission</h2>
      <p class="need" lang="vi"><strong>Chờ bài làm của bạn.</strong> ${slug}.pdf</p>
    </section>` : "";
  return `
    <section class="submission glass">
      <h2>Our submission</h2>
      <p>${slides.length ? "Selected slides from the work our team handed in. Open one to read it in full size." : "The work our team handed in."}</p>${slides.length ? `
      <ul class="slides" tabindex="0" aria-label="Slides from our submission">${slides.map((file, i) => `
        <li><a href="../work/${file}"><img src="../work/${file}" alt="${esc(titles[i] ?? `${client} submission, slide ${i + 1} of ${slides.length}`)}" loading="lazy"></a></li>`).join("")}
      </ul>` : ""}${deck ? `
      <a class="button" href="../work/${slug}.pdf">Open the full deck (PDF)</a>` : ""}
    </section>`;
};

const categoryPage = (category) => page({
  title: `${category.name}, ${site.name}`,
  description: category.line,
  root: "",
  current: category.slug,
  body: `
    <div class="page-head ${category.slug}">${crumbs("", category)}
      <h1>${esc(category.name)}</h1><p>${esc(category.line)}</p>
    </div>
    <div class="wall">${category.projects.map((slug) => block(bySlug[slug], "")).join("")}
    </div>
    <nav class="others" aria-label="Other categories">${site.categories.filter((c) => c !== category).map((c) => seeMore(c)).join("")}</nav>
  `,
});

const casePage = (project, next) => page({
  title: `${project.client}, ${site.name}`,
  description: `${project.client}, ${project.role}. ${project.summary}`,
  root: "../",
  current: categoryOf[project.slug].slug,
  body: `
    <div class="case-hero ${categoryOf[project.slug].slug}">
      <div>${crumbs("../", categoryOf[project.slug], project.client)}${logos(project.logos, "../")}
        <h1 class="question">${esc(project.question)}</h1><p class="summary">${esc(project.summary)}</p></div>
      ${art[project.art] ?? ""}
    </div>
    <dl class="facts glass">${Object.entries({ ...project.facts, ...(project.status && { Status: project.status }) }).map(([label, value]) => `
      <div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}
    </dl>${numbersBand(project)}${chapters(project)}${submission(project)}${articles(project.articles)}${figures(project.images)}
${next ? `
    <h2 class="wall-title">Explore next</h2>
    <div class="wall is-single">${block(next, "../", "h3")}
    </div>` : ""}
    <nav class="others" aria-label="More work">${seeMore({ ...categoryOf[project.slug], link: `Back to ${categoryOf[project.slug].name}` }, "../")}${
      next ? "" : site.categories.filter((c) => c !== categoryOf[project.slug]).map((c) => seeMore(c, "../")).join("")}</nav>
  `,
});

/* ---------- Write files ---------- */

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/work", { recursive: true });
cpSync("public", "dist", { recursive: true });
cpSync("src", "dist", { recursive: true });
writeFileSync("dist/index.html", home);
site.categories.forEach((category) => writeFileSync(`dist/${category.slug}.html`, categoryPage(category)));
const ready = projects.filter(isReady);
// The next project always comes from the same category
for (const project of ready) {
  const family = categoryOf[project.slug].projects.map((slug) => bySlug[slug]).filter(isReady);
  const next = family[(family.indexOf(project) + 1) % family.length];
  writeFileSync(`dist/work/${project.slug}.html`, casePage(project, next === project ? null : next));
}
console.log(`Built ${ready.length + 1 + site.categories.length} pages in dist/`);
