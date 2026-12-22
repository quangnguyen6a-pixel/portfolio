// Moving illustrations, one per project. A project picks one with "art" in its JSON file.
// They are drawn in their final state here. src/motion.css describes how they move.
const draw = (name, body) => `<svg class="art art-${name}" viewBox="0 0 200 200" aria-hidden="true">${body}</svg>`;

export const art = {
  // Dragon Capital: an eye that opens, looks around and sees growth
  eye: draw("eye", `
    <g class="lid">
      <path class="paper" d="M8 100Q100 2 192 100Q100 198 8 100Z"/>
      <g class="pupil"><circle class="accent" cx="100" cy="100" r="37"/>
        <path class="line white" pathLength="1" d="M78 114 94 97 105 106 123 84"/></g>
    </g>`),

  // Savills: a search is typed, then one result climbs to the top
  search: draw("search", `
    <rect class="paper" x="8" y="10" width="184" height="42"/>
    <rect class="ink typed" x="24" y="25" width="96" height="12"/>
    <rect class="paper drop one" x="8" y="114" width="150" height="28"/>
    <rect class="paper drop two" x="8" y="158" width="120" height="28"/>
    <rect class="accent climb" x="8" y="70" width="184" height="28"/>`),

  // Peaking Point: a brief writes itself and ends with a peak
  brief: draw("brief", `
    <rect class="paper sheet" x="32" y="8" width="136" height="184"/>
    <path class="line w1" pathLength="1" d="M52 38H148"/>
    <path class="line w2" pathLength="1" d="M52 60H148"/>
    <path class="line w3" pathLength="1" d="M52 82H112"/>
    <path class="accent peak" d="M50 172 86 112 106 142 119 124 150 172Z"/>`),

  // UMC: a heart beats and the line carries on
  pulse: draw("pulse", `
    <path class="accent heart" d="M100 182C40 134 14 106 14 70C14 40 36 22 60 22C78 22 92 32 100 48C108 32 122 22 140 22C164 22 186 40 186 70C186 106 160 134 100 182Z"/>
    <path class="line beat" pathLength="1" d="M0 98H58L74 62 96 136 116 80 126 98H200"/>`),

  // CANIFA: a shirt travels from home to a new market
  travel: draw("travel", `
    <circle class="paper from" cx="26" cy="66" r="14"/>
    <circle class="ink dot d1" cx="50" cy="40" r="5"/>
    <circle class="ink dot d2" cx="78" cy="26" r="5"/>
    <circle class="ink dot d3" cx="106" cy="28" r="5"/>
    <circle class="ink dot d4" cx="130" cy="44" r="5"/>
    <circle class="accent land" cx="132" cy="132" r="58"/>
    <path class="paper shirt" d="M112 98 92 110 102 132 112 127V166H152V127L162 132 172 110 152 98Q132 114 112 98Z"/>`),
};
