// Turns the files in content/ into a finished website in dist/.
// Run with: node build.mjs (Node 18 or newer, nothing to install)
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { art } from "./art.mjs";

// Adds a short code taken from the file itself, so a browser never pairs a new page with an old stylesheet
const asset = (file) => `${file}?v=${createHash("sha256").update(readFileSync(`src/${file}`)).digest("hex").slice(0, 8)}`;

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const esc = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// DRAFT=1 also shows the chapters that still need content, with the question to answer
const draft = process.env.DRAFT === "1";
const site = read("content/site.json");
// Height of each logo in pixels, chosen so that all of them carry the same visual weight
const logoHeight = read("content/logos.json");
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
<html lang="en"${site.analytics ? ` data-analytics="${esc(site.analytics)}"` : ""}>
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
  <link rel="stylesheet" href="${root}${asset("style.css")}">
  <link rel="stylesheet" href="${root}${asset("motion.css")}">
  <link rel="stylesheet" href="${root}${asset("glass.css")}">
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
  <footer class="site-footer">${esc(site.name)}, Ho Chi Minh City<button class="privacy-link" type="button" hidden>Cookie settings</button></footer>
  <script src="${root}${asset("field.js")}"></script>
  <script src="${root}${asset("pick.js")}"></script>
  <script src="${root}${asset("motion.js")}"></script>
  <script src="${root}${asset("play.js")}"></script>
  <script src="${root}${asset("carousel.js")}"></script>
  <script src="${root}${asset("view.js")}"></script>
  <script src="${root}${asset("track.js")}"></script>${script}
</body>
</html>
`;

// Logos live in public/img/logos. A file with the right name appears by itself, and a missing one is left out.
const logoFile = (file) => ["svg", "png", "webp", "jpg"].map((type) => `${file}.${type}`).find((path) => existsSync(`public/img/logos/${path}`));
const logoImage = (file, alt, root = "") => `<span class="logo" style="--h:${logoHeight[file] ?? 40}"><img src="${root}img/logos/${logoFile(file)}" alt="${esc(alt)}"></span>`;
const logos = (list = [], root = "") => {
  const found = list.filter(({ file }) => logoFile(file));
  return found.length ? `<span class="logos">${found.map(({ file, name }) => logoImage(file, name, root)).join("")}</span>` : "";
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
          isReady(project) ? `<span class="block-more">${categoryOf[project.slug].jobs ? "View experience" : "Explore case study"}</span>` : ""}</span>${art[project.art] ?? ""}</span>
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

const more = (href, text, colour) => `<a class="more ${colour}" data-wipe href="${href}"><span>${esc(text)}</span>${qMark()}</a>`;
const seeMore = ({ slug, link }, root = "") => more(`${root}${slug}.html`, link, slug);
// A figure always stands with its label, its context and the project it comes from. Nothing has to be pressed to read it
const stat = ({ figure, label, context, project, share }, kind = "") => `<div class="stat ${kind}">
            <p class="figure">${esc(figure)}</p>
            <p class="label">${esc(label)}</p>${share ? dots(share) : ""}
            <p class="context">${esc(context)}</p>${project ? `
            <p class="from">${projectLink(project, esc(bySlug[project].client))}</p>` : ""}
          </div>`;
// One dot for each member of the team
const dots = ({ part, whole, label }) => {
  const columns = 20;
  const rows = Math.ceil(whole / columns);
  return `<svg class="dots" viewBox="0 0 ${columns * 10} ${rows * 10}" role="img" aria-label="${esc(label)}">${Array.from({ length: whole }, (_, i) =>
    `<circle${i < part ? ' class="is-part"' : ""} cx="${(i % columns) * 10 + 5}" cy="${Math.floor(i / columns) * 10 + 5}" r="3.6"/>`).join("")}</svg><p class="dots-label">${esc(label)}</p>`;
};

// What a case called for, taken from the list on the category
const fieldsOf = (category, slug) => {
  const names = category.fields.filter(([, slugs]) => slugs.includes(slug)).map(([name]) => name);
  return names.map((name, i) => (i ? name.toLowerCase() : name)).join(", ");
};

// Each category has a composition of its own, because each has a different story to tell
const compositions = {
  professional: (c) => `
        <div class="glance-text glance-head"><h3>${esc(c.name)}</h3><p>${esc(c.line)}</p></div>
        <div class="surface glass">
          <ul class="jobs">${c.jobs.map((job) => `
            <li>${logos(bySlug[job.project].logos)}
              <h4>${esc(bySlug[job.project].client)}</h4>
              <p class="job-role">${esc(job.role)}</p><p class="when">${esc(job.when)}</p>
              <p class="job-company">${esc(job.company)}</p>
              <h5>Scope of work</h5><p>${esc(job.scope)}</p>
              <h5>Selected contributions</h5><ul>${job.points.map((point) => `<li>${esc(point)}</li>`).join("")}</ul>
              ${more(`work/${job.project}.html`, job.link, c.slug)}</li>`).join("")}
          </ul></div>`,
  academic: (c) => `
        <div class="surface glass"><div class="glance-text"><h3>${esc(c.name)}</h3><p>${esc(c.line)}</p></div>
          <ul class="awards">${c.projects.map((slug) => {
            const project = bySlug[slug];
            return `
            <li><p class="figure">${esc(project.numbers.find((n) => n.main).figure)}</p>
              <div><p class="label">${esc(project.award.label)}</p><p class="context">${esc(project.award.context)}</p>${status(project)}</div>
              <div class="from"><p>${projectLink(slug, esc(project.client))}</p><p class="fields">${esc(fieldsOf(c, slug))}</p></div></li>`;}).join("")}
          </ul>
          <div class="surface-foot"><p>${esc(c.note)}</p>${seeMore(c)}</div></div>`,
  leadership: (c) => {
    const [mine, everyone] = c.groups;
    const group = (g) => `<h4>${esc(g.name)}</h4>
          <ul class="wins">${g.items.map((item) => `
            <li>${stat(item)}</li>`).join("")}</ul>`;
    return `
        <div class="glance-text glance-head"><h3>${esc(c.name)}</h3><p>${esc(c.line)}</p></div>
        <div class="surface glass">${stat(c.lead, "lead")}
          <div>${group(mine)}</div>
          <div class="together">${group(everyone)}</div>
          ${seeMore(c)}</div>`;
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
// What the Q uncovers behind the headline
const lensLayer = ({ rest, label, notes }) => `
      <div class="hero-layer hero-under" aria-hidden="true">
        <p class="under-label">${esc(label)}</p>
        <ul class="notes">${notes.map((note) => `
          <li><strong>${esc(note.title)}</strong><span>${esc(note.text)}</span>${note.from ? `<em>${esc(note.from)}</em>` : ""}</li>`).join("")}
        </ul>
        <span class="rest" aria-hidden="true">${esc(rest)}</span>
      </div>`;
const brands = ({ heading, text, link, stats, groups, note }) => `
    <section class="brands glass" id="brands">
      <div class="brands-head"><h2>${heading.split(/(?<=\.) /).map((line) => `<span>${esc(line).replaceAll("-", "\u2060-\u2060")}</span>`).join(" ")}</h2>
        <div><p>${esc(text)}</p><a class="button" href="#work">${esc(link)}</a></div></div>
      <ul class="brand-stats">${stats.map((item) => `
        <li>${stat(item)}</li>`).join("")}
      </ul>${groups.map((group) => `
      <div class="brand-group">
        <div><h3>${esc(group.name)}</h3>${group.note ? `<p>${esc(group.note)}</p>` : ""}</div>
        <ul>${group.items.map((item) => {
          const inside = `${logoFile(item.logo) ? logoImage(item.logo, "") : `<span class="logo is-name">${esc(item.name)}</span>`}<span class="brand-name">${esc(item.name)}</span><span class="brand-tie">${esc(item.tie)}</span>`;
          return `
          <li>${isReady(bySlug[item.project]) ? `<a class="brand ${categoryOf[item.project].slug}" data-wipe href="work/${item.project}.html">${inside}</a>` : `<span class="brand">${inside}</span>`}</li>`;}).join("")}
        </ul>
      </div>`).join("")}
      <p class="brand-note">${esc(note)}</p>
    </section>
`;
// The timeline is drawn on one scale of months, so roles that overlapped are shown to overlap. Every date is also written out
const monthOf = (value) => { const [year, month] = value.split("-").map(Number); return year * 12 + month - 1; };
const timeline = ({ heading, from, to, groups }) => {
  const start = monthOf(from), length = monthOf(to) - start + 1;
  const at = (months) => `${((months / length) * 100).toFixed(2)}%`;
  const years = Array.from({ length: Math.ceil(length / 12) }, (_, i) => Number(from.slice(0, 4)) + i);
  return `
    <section class="timeline glass" id="experience" style="--years:${years.length}">
      <h2>${esc(heading)}</h2>
      <div class="years" aria-hidden="true">${years.map((year) => `<span>${year}</span>`).join("")}</div>${groups.map((group) => `
      <h3>${esc(group.name)}</h3>
      <ul>${group.items.map((item) => {
        const place = item.at
          ? `<i class="is-point" style="--at:${at(monthOf(item.at) - start + 0.5)}"></i>`
          : `<i${item.open ? ' class="is-open"' : ""} style="--at:${at(monthOf(item.from) - start)};--size:${at(monthOf(item.to) - monthOf(item.from) + 1)}"></i>`;
        return `
        <li class="${item.category}"><div><h4>${esc(item.role)}</h4><p>${item.project ? projectLink(item.project, esc(item.place)) : esc(item.place)}, <span class="when">${esc(item.when)}</span></p>${item.text ? `<p class="context">${esc(item.text)}</p>` : ""}</div><span class="track" aria-hidden="true">${place}</span></li>`;}).join("")}
      </ul>`).join("")}
    </section>`;
};
const home = page({
  title: site.title,
  description: site.description,
  root: "",
  script: `\n  <script src="${asset("lens.js")}"></script>`,
  body: `
    <div class="top">
    <section class="hero" id="hero">
      <div class="hero-layer"><h1 class="headline">${esc(hero.english)}</h1></div>
      ${lensLayer(hero.lens)}
      <button class="lens" id="lens" type="button" aria-pressed="false" aria-label="Look behind the headline">${qMark("lens-ring")}</button>
    </section>
    <div class="intro">${hero.portrait ? `
      <div class="portrait-stand"><figure class="portrait glass"><img src="img/${esc(hero.portrait.file)}" alt="${esc(hero.portrait.alt)}" width="880" height="1099"></figure></div>` : ""}
      <div><p class="intro-text">${esc(hero.intro)}</p>
      <p class="hint">${esc(hero.hint)}</p></div>
    </div>
    </div>

${brands(site.brands)}
    <section class="glance" id="work">
      <h2>${esc(site.glance.heading)}</h2>
      ${site.categories.map((c) => `
      <article class="glance-block is-${c.slug} ${c.slug}">${compositions[c.slug](c)}
      </article>`).join("")}
    </section>

    <section class="skills glass" id="skills">
      <h2>${esc(site.capabilities.heading)}</h2>${site.capabilities.groups.map((group) => `
      <div class="skill-group">
        <h3>${esc(group.name)}</h3>
        <ul>${group.items.map((skill) => `
          <li><h4>${esc(skill.name)}</h4><p class="terms">${esc(skill.skills)}</p><p>${esc(skill.evidence)}</p>
            <p class="see">See ${new Intl.ListFormat("en-GB").format(skill.projects.map((slug) => projectLink(slug, esc(bySlug[slug].client))))}</p></li>`).join("")}
        </ul>
      </div>`).join("")}
      <div class="tools"><h3>${esc(site.tools.heading)}</h3>
        <dl>${site.tools.groups.map(([name, list]) => `
          <div><dt>${esc(name)}</dt><dd>${esc(list)}</dd></div>`).join("")}
        </dl></div>
    </section>
${timeline(site.timeline)}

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
          <li><h3>${esc(step.name)}</h3>${step.when ? `<p class="when">${esc(step.when)}</p>` : ""}<p>${esc(step.text)}</p>${step.result ? `<p class="step-result">${esc(step.result)}</p>` : ""}${step.image ? `<img class="step-image" src="../img/${esc(step.image.file)}" alt="${esc(step.image.alt)}" loading="lazy">` : ""}</li>`).join("")}</ol>` : "";
// A small chart inside a chapter. Small groups are drawn as one dot for each person, larger totals as a bar. Every value is also written out
const chart = (c) => c ? `<figure class="chart"><figcaption>${esc(c.title)}</figcaption><dl>${c.items.map(([name, value]) => `
          <div><dt>${esc(name)}</dt><dd><span class="chart-marks${c.total <= 20 ? "" : " is-bar"}" aria-hidden="true">${c.total <= 20
            ? Array.from({ length: c.total }, (_, i) => `<i${i < value ? ' class="is-on"' : ""}></i>`).join("")
            : `<i class="is-on" style="width:${(value / Math.max(...c.items.map((item) => item[1]))) * 100}%"></i>`}</span><span class="chart-value">${value} of ${c.total} ${esc(c.unit)}</span></dd></div>`).join("")}
          </dl>${c.note ? `<p class="chart-note">${esc(c.note)}</p>` : ""}</figure>` : "";
// Facts that come from someone else always name their source
const sources = (list) => list ? `<p class="sources">${list.length > 1 ? "Sources" : "Source"}: ${list.map(({ name, url }) => `<a href="${esc(url)}">${esc(name)}</a>`).join(", ")}</p>` : "";

const chapters = (project) => `
    <div class="pick chapters ${categoryOf[project.slug].slug}">${chaptersOf(project).map((c, i) => `
      <details name="chapters"${i ? "" : " open"}${draft && c.need ? ' class="is-waiting"' : ""}>
        <summary><h2>${esc(c.name)}</h2></summary>
        <div class="pane" id="${c.key}">${c.text ? `<p>${esc(c.text)}</p>` : ""}${c.points ? `<ul>${c.points.map((point) => `<li>${esc(point)}</li>`).join("")}</ul>` : ""}${steps(c.steps)}${chart(c.chart)}${sources(c.sources)}${
          c.need && draft ? `<p class="need" lang="vi"><strong>Chờ nội dung của bạn.</strong> ${esc(c.need)}</p>` : ""}</div>
      </details>`).join("")}
    </div>`;

// A video that lives somewhere else, such as Google Drive or YouTube. The site only links to it
const video = (v) => v ? `
    <section class="video glass">
      <div><h2>${esc(v.title)}</h2><p>${esc(v.text)}</p></div>
      <a class="button" href="${esc(v.url)}" target="_blank" rel="noopener">Watch on ${v.url.includes("drive.google") ? "Google Drive" : "YouTube"}</a>
    </section>` : "";
// The evidence behind a project: pages from the work itself, in the order the work was done.
// "work" in the project file lists the stages. The pictures are in public/work. A full deck called <slug>.pdf gets its own button
const imageSize = (file) => {
  const data = readFileSync(`public/work/${file}`);
  for (let at = 2; at < data.length; at += 2 + data.readUInt16BE(at + 2)) {
    const marker = data[at + 1];
    if (marker >= 0xc0 && marker <= 0xc3) {
      const [height, width] = [data.readUInt16BE(at + 5), data.readUInt16BE(at + 7)];
      return `${height > width ? 'class="is-tall" ' : ""}width="${width}" height="${height}"`;
    }
  }
  throw new Error(`${file} is not a JPEG picture`);
};
const submission = ({ slug, work }) => {
  if (!work) return "";
  const total = work.stages.reduce((sum, stage) => sum + stage.items.length, 0);
  return `
    <section class="submission glass" id="work">
      <div class="work-head">
        <div><h2>${esc(work.heading ?? "Inside the work")}</h2>
          <p>${esc(work.intro)} Open any page to read it in full size.</p></div>
        <div class="turn" hidden><span class="turn-count" aria-live="polite">1 of ${total}</span>
          <button type="button" data-turn="-1" aria-label="Previous page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg></button>
          <button type="button" data-turn="1" aria-label="Next page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></div>
      </div>
      <ol class="stages" aria-label="Stages of the work">${work.stages.map((stage, i) => `
        <li><a href="#stage-${i + 1}"${i ? "" : ' aria-current="true"'}>${esc(stage.name)}</a></li>`).join("")}
      </ol>
      <ul class="track-pages" tabindex="0" aria-label="Pages of the work">${work.stages.map((stage, i) => stage.items.map(({ file, caption }, k) => `
        <li${k ? "" : ` id="stage-${i + 1}"`} data-stage="${i}"><a href="../work/${esc(file)}" data-view data-name="${esc(stage.name)}"><img src="../work/${esc(file)}" alt="" ${imageSize(file)} loading="lazy"><span class="page-caption">${esc(caption)}</span></a>${stage.text ? `<p class="page-stage">${esc(stage.text)}</p>` : ""}</li>`).join("")).join("")}
      </ul>${existsSync(`public/work/${slug}.pdf`) ? `
      <a class="button" href="../work/${slug}.pdf">Open the full deck (PDF)</a>` : ""}
    </section>`;
};

// The certificate stands on its own, after the work it was given for
const recognition = (project) => project.recognition ? `
    <section class="recognition glass" id="recognition">
      <div><h2>Recognition</h2>
        <p class="figure">${esc(project.figure)}${project.title ? `<span>${esc(project.title)}</span>` : ""}</p>
        <p class="label">${esc(project.recognition.label ?? project.label)}</p>
        <p class="recognition-text">${esc(project.recognition.text)}</p></div>
      <figure><a href="../work/${esc(project.recognition.file)}" data-view data-name="Recognition" data-caption="${esc(project.recognition.text)}"><img src="../work/${esc(project.recognition.file)}" alt="${esc(`Certificate, ${project.client}`)}" ${imageSize(project.recognition.file)} loading="lazy"></a>
        <figcaption>${esc(project.recognition.note)}</figcaption></figure>
    </section>` : "";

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
${category.fields ? `
    <section class="range glass">
      <h2>What the cases called for</h2>
      <p>${esc(category.origin)}</p>
      <dl>${category.fields.map(([name, slugs]) => `
        <div><dt>${esc(name)}</dt><dd>${slugs.map((slug) => projectLink(slug, esc(bySlug[slug].client))).join(", ")}</dd></div>`).join("")}
      </dl>
    </section>` : ""}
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
    </dl>${numbersBand(project)}${chapters(project)}${video(project.video)}${submission(project)}${recognition(project)}${articles(project.articles)}${figures(project.images)}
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
