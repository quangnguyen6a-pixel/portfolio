// Moving illustrations, one per project. A project picks one with "art" in its JSON file.
// Each is a pane of glass with colour behind it, like the rest of the site.
// They are drawn in their final state here. src/motion.css describes how they move.

// pane:  the shape of the glass (one or more SVG shapes)
// back:  colour behind the glass. It is drawn twice: sharp around the pane, and soft through it
// front: what lies on the glass
// under: anything that stands apart from the pane, such as a road
const draw = (name, { pane, back = "", front = "", under = "" }) => {
  const id = (part) => `art-${name}-${part}`;
  // Every drawing has its own gradients, so several can share a page
  const paint = (body) => body.replace(/@(\w+)/g, (_, part) => `url(#${id(part)})`);
  const all = 'filterUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="320"';
  return paint(`<svg class="art art-${name}" viewBox="0 0 200 200" aria-hidden="true"><defs>
    <linearGradient id="${id("hue")}" x1="0" y1="0" x2="1" y2="1"><stop class="hue-1"/><stop class="hue-2" offset="0.55"/><stop class="hue-3" offset="1"/></linearGradient>
    <linearGradient id="${id("glow")}" x1="0" y1="0" x2="1" y2="1"><stop class="glow-1"/><stop class="glow-2" offset="1"/></linearGradient>
    <linearGradient id="${id("glass")}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity="0.86"/><stop offset="1" stop-color="#fff" stop-opacity="0.34"/></linearGradient>
    <linearGradient id="${id("edge")}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.65"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <linearGradient id="${id("light")}"><stop stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="${id("frost")}" ${all}><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="${id("shade")}" ${all}><feGaussianBlur stdDeviation="7"/></filter>
    <clipPath id="${id("inside")}">${pane}</clipPath>
    <mask id="${id("outside")}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="320"><rect x="-60" y="-60" width="320" height="320" fill="#fff"/><g fill="#000">${pane}</g></mask>
  </defs>${under}
  <g class="body">
    <g mask="@outside"><g class="shade" filter="@shade">${pane}</g>${back}</g>
    <g clip-path="@inside"><g filter="@frost">${back}</g></g>
    <g class="pane" fill="@glass" stroke="@edge">${pane}</g>
    <g clip-path="@inside"><g class="sheen"><path fill="@light" d="M-90 -20H-30L-70 220H-130Z"/></g></g>
    ${front}
  </g></svg>`);
};

// A part that arrives after the glass. The number is its place in the order
const part = (order, body, depth = "near") => `<g class="${depth}"><g class="arrive" style="--n:${order}">${body}</g></g>`;
const behind = (order, body) => `<g class="far"><g class="emerge" style="--n:${order}">${body}</g></g>`;
const act = (name, body) => `<g class="act ${name}">${body}</g>`;

export const art = {
  // Dragon Capital: an eye that opens, follows the visitor and sees growth
  eye: draw("eye", {
    pane: `<path d="M9 107Q3 100 9 93C36 60 66 44 100 44S164 60 191 93Q197 100 191 107C164 140 134 156 100 156S36 140 9 107Z"/>`,
    back: behind(1, `<circle fill="@glow" cx="150" cy="62" r="40"/>`) + behind(2, `<circle fill="@hue" cx="42" cy="142" r="24"/>`),
    front: `<g class="follow">${act("look", part(1, `<circle fill="@hue" cx="100" cy="100" r="40"/><circle class="rim" cx="100" cy="100" r="39"/>
      <path class="line white write" pathLength="1" d="M78 114 94 98 105 108 123 86"/>`, "still"))}</g>`,
  }),

  // Savills: a search is typed, then one result climbs to the top
  search: draw("search", {
    pane: `<rect x="8" y="12" width="184" height="42" rx="21"/><rect x="8" y="68" width="184" height="120" rx="22"/>`,
    back: behind(1, `<circle fill="@glow" cx="172" cy="56" r="36"/>`) + behind(2, `<circle fill="@hue" cx="30" cy="172" r="34"/>`),
    front: part(1, `<circle class="line thin" cx="31" cy="32" r="7.5"/><path class="line thin" d="M36.5 37.5 42 43"/>`)
      + `<g class="typed"><rect class="ink" x="54" y="28.5" width="84" height="9" rx="4.5"/></g>`
      + act("climb", part(4, `<rect fill="@hue" x="24" y="84" width="152" height="24" rx="12"/><rect class="light" x="37" y="92.5" width="62" height="7" rx="3.5"/>`))
      + act("drop", part(2, `<rect class="soft" x="24" y="120" width="124" height="20" rx="10"/>`))
      + act("drop", part(3, `<rect class="soft" x="24" y="152" width="92" height="20" rx="10"/>`)),
  }),

  // Peaking Point: a brief writes itself, and the sun comes up over a peak
  brief: draw("brief", {
    pane: `<rect x="28" y="12" width="136" height="178" rx="20"/>`,
    back: behind(1, act("sun", `<circle fill="@glow" cx="154" cy="40" r="36"/>`)) + behind(2, `<circle fill="@hue" cx="32" cy="160" r="26"/>`),
    front: `<g class="typed"><rect class="ink" x="48" y="36" width="72" height="9" rx="4.5"/></g>`
      + part(2, `<rect class="soft" x="48" y="58" width="96" height="9" rx="4.5"/>`) + part(3, `<rect class="soft" x="48" y="76" width="58" height="9" rx="4.5"/>`)
      + act("grow", part(4, `<path class="round" fill="@hue" stroke="@hue" d="M52 166 86 112 106 140 118 124 140 166Z"/>`)),
  }),

  // UMC: a heart beats behind the glass and the line carries on
  pulse: draw("pulse", {
    pane: `<rect x="4" y="76" width="192" height="62" rx="24"/>`,
    back: behind(1, act("beat", `<path class="round" fill="@hue" stroke="@hue" d="M100 178C44 134 20 106 20 72C20 44 40 28 62 28C80 28 93 38 100 53C107 38 120 28 138 28C160 28 180 44 180 72C180 106 156 134 100 178Z"/>`)),
    front: `<path class="line write" pathLength="1" d="M20 107H62L76 88 94 126 112 94 122 107H180"/>`,
  }),

  // CANIFA: a shirt travels from home to a new market
  travel: draw("travel", {
    pane: `<rect x="68" y="78" width="112" height="112" rx="28"/>`,
    back: behind(2, `<circle fill="@hue" cx="146" cy="92" r="50"/>`),
    under: part(0, `<circle fill="@glow" cx="26" cy="92" r="19"/><circle class="rim" cx="26" cy="92" r="18"/>`, "far")
      + [[29, 60], [42, 37], [64, 22], [90, 20]].map(([x, y], i) => part(i + 1, `<circle class="ink" cx="${x}" cy="${y}" r="4"/>`)).join(""),
    front: act("travels", `<path class="round" fill="@hue" stroke="@hue" d="M108 104 90 114 98 133 107 129V164H141V129L150 133 158 114 140 104Q124 117 108 104Z"/>`),
  }),

  // redBus: a glass bus drives in along the road
  route: draw("route", {
    under: `<path class="line road write" pathLength="1" d="M14 172H172"/>` + part(5, `<circle fill="@glow" cx="184" cy="172" r="11"/><circle class="rim" cx="184" cy="172" r="10"/>`),
    pane: `<path d="M40 48H134Q147 48 152 60L168 96Q171 102 171 109V132Q171 146 157 146H36Q22 146 22 132V66Q22 48 40 48Z"/>`,
    back: behind(3, `<circle fill="@glow" cx="146" cy="50" r="34"/>`) + behind(4, `<circle fill="@hue" cx="30" cy="120" r="26"/>`),
    front: `<rect fill="@hue" x="36" y="64" width="32" height="32" rx="9"/><rect fill="@hue" x="76" y="64" width="32" height="32" rx="9"/><path fill="@hue" d="M125 64H130Q136 64 138.5 69.5L148 91Q150 96 145 96H125Q116 96 116 87V73Q116 64 125 64Z"/>
      <rect class="soft" x="36" y="112" width="72" height="8" rx="4"/>
      <circle class="ink" cx="62" cy="146" r="17"/><circle class="hub" cx="62" cy="146" r="7"/><circle class="ink" cx="134" cy="146" r="17"/><circle class="hub" cx="134" cy="146" r="7"/>`,
  }),

  // Pathfindr: AI writes an answer, then a person checks it
  ask: draw("ask", {
    pane: `<path d="M34 18H150Q174 18 174 42V102Q174 126 150 126H78L52 149Q44 155 44 145V126H34Q10 126 10 102V42Q10 18 34 18Z"/>`,
    back: behind(1, `<circle fill="@glow" cx="34" cy="36" r="32"/>`) + behind(2, `<circle fill="@hue" cx="150" cy="138" r="37"/>`),
    front: `<g class="typed"><rect class="ink" x="36" y="46" width="104" height="9" rx="4.5"/></g>`
      + part(2, `<rect class="soft" x="36" y="68" width="82" height="9" rx="4.5"/>`) + part(3, `<rect class="soft" x="36" y="90" width="48" height="9" rx="4.5"/>`)
      + act("nod", part(4, `<circle fill="@hue" cx="150" cy="138" r="38"/><circle class="rim" cx="150" cy="138" r="37"/><path class="line white write late" pathLength="1" d="M133 139 145 151 168 126"/>`)),
  }),

  // HSBC: the three best teams
  podium: draw("podium", {
    pane: `<rect x="6" y="112" width="72" height="76" rx="18"/><rect x="122" y="132" width="72" height="56" rx="18"/>`,
    back: behind(1, act("lift", `<rect fill="@hue" x="60" y="72" width="80" height="116" rx="20"/>`)),
    front: part(3, `<circle class="pearl" cx="158" cy="108" r="14"/>`) + part(4, `<circle class="pearl" cx="42" cy="88" r="14"/>`)
      + act("hop", part(5, `<circle fill="@glow" cx="100" cy="42" r="19"/><circle class="rim" cx="100" cy="42" r="18"/>`)),
  }),

  // SIFE: a house lights up and opens its door
  house: draw("house", {
    pane: `<path d="M88 20Q100 10 112 20L170 68Q180 77 180 90V170Q180 190 160 190H40Q20 190 20 170V90Q20 77 30 68Z"/>`,
    back: behind(1, act("sun", `<circle fill="@glow" cx="158" cy="48" r="34"/>`)) + behind(2, `<circle fill="@hue" cx="24" cy="160" r="28"/>`),
    front: `<rect class="soft" x="44" y="94" width="30" height="30" rx="9"/><rect class="soft" x="126" y="94" width="30" height="30" rx="9"/><circle class="soft" cx="100" cy="62" r="12"/>
      <g class="act glow"><rect fill="@glow" x="44" y="94" width="30" height="30" rx="9"/><rect fill="@glow" x="126" y="94" width="30" height="30" rx="9"/><circle fill="@glow" cx="100" cy="62" r="12"/></g>`
      + part(2, `<path fill="@hue" d="M78 190V150A22 22 0 0 1 122 150V190Z"/><circle class="light" cx="112" cy="162" r="3"/>`),
  }),

  // Heading for the Future: a whole meal, and the slice that comes away
  slice: draw("slice", {
    pane: `<path d="M86 28Q94 28 94 36V98Q94 106 102 106H164Q172 106 172 114A78 78 0 1 1 86 28Z"/>`,
    back: behind(1, `<circle fill="@glow" cx="34" cy="60" r="32"/>`) + behind(3, `<circle fill="@hue" cx="160" cy="164" r="26"/>`),
    front: part(1, `<path class="line cut" d="M88 112 36 164M94 122V180M78 106H22"/>`)
      + part(2, `<circle class="ink" cx="52" cy="82" r="6"/><circle class="ink" cx="50" cy="126" r="6"/><circle class="ink" cx="76" cy="152" r="6"/><circle class="ink" cx="126" cy="142" r="6"/>`)
      + act("serve", part(3, `<path fill="@hue" d="M112 80V24Q112 14 122 15A78 78 0 0 1 185 78Q186 88 176 88H120Q112 88 112 80Z"/><circle class="light" cx="138" cy="62" r="6"/>`)),
  }),
};
