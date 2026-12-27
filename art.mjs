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

  // redBus: a bus drives in along the road between two stops
  route: draw("route", `
    <path class="line road" pathLength="1" d="M14 168H186"/>
    <circle class="ink" cx="14" cy="168" r="9"/><circle class="accent stop" cx="186" cy="168" r="12"/>
    <g class="bus">
      <path class="paper" d="M26 44H152L174 88V140H26Z"/>
      <path class="line" pathLength="1" d="M26 92H174M68 44V92M110 44V92"/>
      <circle class="accent" cx="62" cy="142" r="17"/><circle class="accent" cx="138" cy="142" r="17"/>
    </g>`),

  // Pathfindr: AI writes an answer, then a person checks it
  ask: draw("ask", `
    <path class="paper bubble" d="M10 16H172V122H74L42 154V122H10Z"/>
    <path class="line a1" pathLength="1" d="M34 48H146"/><path class="line a2" pathLength="1" d="M34 76H112"/>
    <circle class="accent check" cx="146" cy="138" r="46"/>
    <path class="line white tick" pathLength="1" d="M124 138 141 155 169 122"/>`),

  // HSBC: the three best teams
  podium: draw("podium", `
    <rect class="paper step s2" x="8" y="104" width="62" height="86"/>
    <rect class="paper step s3" x="130" y="130" width="62" height="60"/>
    <rect class="accent step s1" x="70" y="66" width="60" height="124"/>
    <circle class="paper head h2" cx="39" cy="74" r="15"/><circle class="paper head h1" cx="100" cy="36" r="15"/><circle class="paper head h3" cx="161" cy="100" r="15"/>`),

  // SIFE: a house lights up and opens its door
  house: draw("house", `
    <path class="paper sheet" d="M22 90 100 16 178 90V190H22Z"/>
    <rect class="ink dot d1" x="44" y="104" width="28" height="28"/><rect class="ink dot d2" x="128" y="104" width="28" height="28"/>
    <circle class="ink dot d3" cx="100" cy="68" r="12"/>
    <path class="accent peak" d="M78 190V146A22 22 0 0 1 122 146V190Z"/>`),

  // Heading for the Future: a whole meal, and the slice that comes away
  slice: draw("slice", `
    <circle class="paper pie" cx="94" cy="106" r="84"/>
    <path class="line cut" pathLength="1" d="M94 106V190M94 106H10M94 106 35 47M94 106 35 165M94 106 153 165"/>
    <circle class="ink" cx="66" cy="152" r="7"/><circle class="ink" cx="42" cy="86" r="7"/><circle class="ink" cx="122" cy="152" r="7"/>
    <path class="accent piece" d="M112 88V4A84 84 0 0 1 196 88Z"/>`),
};
