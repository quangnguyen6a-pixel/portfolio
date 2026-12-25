// Turns the files in content/ into a finished website in dist/.
// Run with: node build.mjs (Node 18 or newer, nothing to install)
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { art } from "./art.mjs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const esc = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const site = read("content/site.json");
const projects = readdirSync("content/projects")
  .filter((file) => file.endsWith(".json"))
  .map((file) => read(`content/projects/${file}`))
  .sort((a, b) => a.order - b.order);
const bySlug = Object.fromEntries(projects.map((project) => [project.slug, project]));

/* ---------- Components ---------- */

// The Q: the inside of the ring has radius 40 in a 100 by 100 box
const qMark = (className = "q-mark") => `<svg class="${className}" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="45" pathLength="1"/><path d="M70 70 106 106" pathLength="1"/></svg>`;

const page = ({ title, description, root, body, script = "" }) => `<!DOCTYPE html>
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
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <a class="site-name" href="${root}index.html">${qMark()}<span>${esc(site.name)}</span></a>
    <nav aria-label="Main">
      <a href="${root}index.html#work">Work</a>
      <a href="${root}index.html#story">Story</a>
      <a href="${root}index.html#experience">Roles</a>
      <a href="${root}index.html#contact">Contact</a>
    </nav>
  </header>
  <main id="main">${body}</main>
  <footer class="site-footer">${esc(site.name)}, Ho Chi Minh City</footer>
  <script src="${root}field.js"></script>
  <script src="${root}motion.js"></script>
  <script src="${root}crowd.js"></script>${script}
</body>
</html>
`;

// A project with no sections yet is shown as a card without a link or a page of its own
const isReady = (project) => project.sections.length > 0;
const block = (project, root, level = "h3") => {
  const tag = isReady(project) ? "a" : "div";
  const small = project.size === "small";
  // The group heading already says these are competitions, so their cards carry no label
  const type = project.type === "Competition" ? "" : `<br><span class="block-type">${esc(project.type)}</span>`;
  return `
      <${tag} class="block ${esc(project.color)}${small ? " is-small" : ""}"${isReady(project) ? ` href="${root}work/${esc(project.slug)}.html"` : ""}>
        <span class="block-client">${esc(project.client)}${type}</span>
        <${level} class="question">${esc(project.question)}</${level}>${small ? "" : `
        <span class="block-foot"><span><strong class="figure">${esc(project.figure)}</strong><br>${esc(project.label)}</span>${art[project.art] ?? qMark()}</span>`}
      </${tag}>`;
};

const contactLinks = ({ email, linkedin, cv }) =>
  [
    email && `<li><a href="mailto:${esc(email)}">${esc(email)}</a></li>`,
    linkedin && `<li><a href="${esc(linkedin)}">LinkedIn</a></li>`,
    cv && `<li><a href="${esc(cv)}">Read my CV (PDF)</a></li>`,
  ].filter(Boolean).join("\n          ");

const section = ({ heading, text, points }) => `
    <section class="row">
      <h2>${esc(heading)}</h2>
      <div class="prose">${text ? `<p>${esc(text)}</p>` : ""}${
        points ? `<ul>${points.map((point) => `<li>${esc(point)}</li>`).join("")}</ul>` : ""}</div>
    </section>`;

const figures = (images = []) => images.length ? `
    <div class="shots">${images.map(({ file, alt, caption }) => `
      <figure><img src="../img/${esc(file)}" alt="${esc(alt)}" loading="lazy">${
        caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`).join("")}
    </div>` : "";

// A chart where one small Q is one person. Drawn by src/crowd.js
const crowdData = ({ total, marked, winner }) =>
  `data-total="${Number(total)}"${marked ? ` data-marked="${Number(marked)}"` : ""}${winner ? " data-winner" : ""}`;

const crowdFigure = ({ crowd, color }) => crowd ? `
    <figure class="crowd ${esc(color)}" ${crowdData(crowd)}>
      <canvas aria-hidden="true"></canvas>
      <figcaption>${esc(crowd.caption)}</figcaption>
    </figure>` : "";

const story = ({ heading, text, steps }) => `
    <section class="story" id="story">
      <div class="story-head"><h2>${esc(heading)}</h2><p>${esc(text)}</p></div>
      <div class="story-body">
        <div class="story-stage ${esc(steps[0].color)}"><canvas aria-hidden="true"></canvas></div>
        <ol class="story-steps">${steps.map((step) => `
          <li class="story-step" data-color="${esc(step.color)}" ${crowdData(step)}>
            <p class="when">${esc(step.when)}</p>
            <h3><span class="figure">${esc(step.figure)}</span> ${esc(step.label)}</h3>
            <p>${esc(step.text)}</p>${step.project ? `
            <p class="see"><a href="work/${esc(step.project)}.html">See the project</a></p>` : ""}
          </li>`).join("")}
        </ol>
      </div>
    </section>`;

// Small counts drawn as Qs, always at the same size so they can be compared
const countQs = ({ total, marked = 0 }) => {
  const columns = 16, step = 15;
  const rows = Math.ceil(total / columns);
  const mark = (i) => {
    const x = (i % columns) * step + 7, y = Math.floor(i / columns) * step + 7;
    return `<g${i < marked ? ' class="is-marked"' : ""}><circle cx="${x}" cy="${y}" r="4"/><path d="M${x + 1.5} ${y + 1.5}l3.6 3.6"/></g>`;
  };
  return `<svg class="count" viewBox="0 0 ${columns * step} ${rows * step}" aria-hidden="true">${Array.from({ length: total }, (_, i) => mark(i)).join("")}</svg>`;
};

const clientLink = (slug) => isReady(bySlug[slug])
  ? `<a href="work/${esc(slug)}.html">${esc(bySlug[slug].client)}</a>`
  : esc(bySlug[slug].client.split(",")[0]);

const number = (item) => `
          <li><span class="figure">${esc(item.figure)}</span><span class="label">${esc(item.label)}</span>
            <span class="source">${[item.project].flat().map(clientLink).join(" and ")}</span>${item.total ? countQs(item) : ""}</li>`;

const workGroup = ({ id, name, text, projects: slugs }) => `
      <section class="group" id="${esc(id)}">
        <div class="group-head"><h3>${esc(name)}</h3><p>${esc(text)}</p></div>
        <div class="wall">${slugs.map((slug) => block(bySlug[slug], "", "h4")).join("")}
        </div>
      </section>`;

const articles = (shelf) => shelf ? `
    <section class="shelf">
      <h2>${esc(shelf.heading)}</h2>
      <p>${esc(shelf.text)}</p>
      <ul>${shelf.items.map((item) => `
        <li>
          <h3><a href="${esc(item.url)}">${esc(item.title)}</a></h3>
          <p>${esc(item.note)}</p>
          <dl>${Object.entries(item.parts).filter(([, n]) => n).map(([name, n]) => `
            <div><dt>${n} ${esc(n === 1 ? name.replace(/s$/, "") : name).toLowerCase()}</dt><dd aria-hidden="true">${`<i class="part-${name.toLowerCase()}"></i>`.repeat(n)}</dd></div>`).join("")}
          </dl>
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

    <section class="overview" id="numbers">
      <div class="work-head"><h2>${esc(site.numbers.heading)}</h2><p>${esc(site.numbers.text)}</p></div>
      <ul class="numbers">${site.numbers.items.map(number).join("")}
      </ul>
    </section>

    <section id="work">
      <div class="work-head">
        <h2>${esc(site.work.heading)}</h2>
        <ul class="jump">${site.work.groups.map(({ id, name, projects: slugs }) =>
          `<li><a href="#${esc(id)}">${esc(name)} <span>${slugs.length} ${slugs.length === 1 ? "project" : "projects"}</span></a></li>`).join("")}</ul>
      </div>${site.work.groups.map(workGroup).join("")}
    </section>

${story(site.story)}

    <section class="row" id="skills">
      <h2>What I can help with</h2>
      <ul class="list">${site.skills.map((skill) => `
        <li><h3>${esc(skill.name)}</h3><p>${esc(skill.evidence)}</p>
          <p class="see">See ${skill.projects.map((slug) =>
            `<a href="work/${esc(slug)}.html">${esc(bySlug[slug].client)}</a>`).join(" and ")}</p></li>`).join("")}
      </ul>
    </section>

    <section class="row" id="experience">
      <h2>Roles and dates</h2>
      <ul class="list">${site.experience.map((job) => `
        <li><h3>${esc(job.role)}, ${esc(job.place)}</h3><p class="when">${esc(job.when)}</p><p>${esc(job.text)}</p></li>`).join("")}
      </ul>
    </section>

    <section class="contact mai" id="contact">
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

const casePage = (project, next) => page({
  title: `${project.client}, ${site.name}`,
  description: `${project.question} ${project.answer}.`,
  root: "../",
  body: `
    <div class="case-hero ${esc(project.color)}">
      <div><p>${esc(project.client)}</p>
        <h1 class="question">${esc(project.question)}</h1></div>
      ${art[project.art] ?? ""}
    </div>
    <dl class="facts">${Object.entries({ ...project.facts, Type: project.type }).map(([label, value]) => `
      <div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}
    </dl>${crowdFigure(project)}
    <div class="case">${project.sections.map(section).join("")}
    </div>${articles(project.articles)}${figures(project.images)}
    <h2 class="wall-title">Next question</h2>
    <div class="wall">${block(next, "../")}
    </div>
  `,
});

/* ---------- Write files ---------- */

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/work", { recursive: true });
cpSync("public", "dist", { recursive: true });
cpSync("src", "dist", { recursive: true });
writeFileSync("dist/index.html", home);
const ready = projects.filter(isReady);
ready.forEach((project, i) =>
  writeFileSync(`dist/work/${project.slug}.html`, casePage(project, ready[(i + 1) % ready.length])));
console.log(`Built ${ready.length + 1} pages in dist/`);
