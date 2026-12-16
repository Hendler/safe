// Front view. Arm drawings are for the umpire's right arm (viewer left).
// Each drawing includes its own sleeve so the cuffs follow the pose.
const navy = '#122638';
const skin = '#fdb879';
const shade = '#db7951';
const blue = '#8fd4f4';
const fold = '#509cc9';

const head = `
  <path fill="${skin}" d="M61 35h18l1 8-10 8-10-8z"/>
  <path fill="${shade}" stroke="none" d="M62 37h16l1 5-9 8-6-6z"/>
  <path fill="${skin}" d="M59 24c-4-2-5 1-3 5l3 2 2 5 6 5h6l6-5 2-5 3-2q3-8-3-5l1-8H58z"/>
  <path fill="${shade}" stroke="none" d="M59 21h22l-1 10-3 5-5 4h-5l-4-4 7 1 6-4 1-7-7-1-9 2z"/>
  <path fill="${navy}" stroke="none" d="M57 18h26l-1 6-2 4-1-7H61l-1 7-2-4zM62 25l6 .5-1 1-5-.5zm16 0-6 .5 1 1 5-.5z"/>
  <path stroke-width="2.2" d="M65 27.5v1M75 27.5v1"/>
  <path stroke="#a44936" stroke-width="1.1" fill="none" d="M69 28l-1 3h3"/>
  <path fill="${navy}" d="M66.5 34q3.5-1 7 0l-1.5 1h-4z"/>
  <path fill="#284867" d="M57 18Q56 6 69 6q15 0 14 12z"/>
  <path stroke="none" fill="${navy}" d="M70 6q7 4 6 12h7Q83 6 70 6"/>
  <path fill="none" stroke="#526e8a" stroke-width=".9" d="M60 14q1-5 7-6M63 15l3-6"/>
  <path fill="#f9f8ec" stroke="none" d="M70 9l1 2 2 .2-1.5 1.6.4 2.2-1.9-1-1.9 1 .4-2.2-1.5-1.6 2-.2Z"/>
  <path fill="${navy}" d="M68 6q2-2 4 0zM57 17q13-3 26 0l2 3q-2 3-6 2-9-2-18 0-4 1-6-2z"/>
  <path fill="none" stroke="#466787" stroke-width=".9" d="M57 18q13-3 26 0"/>
`;

const shirt = `
  <path fill="${blue}" d="M46 44l15-4 9 9 9-9 15 4-3 30 1 4-3 3H51l-3-3 1-4z"/>
  <path stroke="none" fill="${fold}" d="M46 49l7 8 4 14-5-4 8 11 5 2H51l-2-3 1-3zM94 48l-5 5-1 16-7 7 5-1-13 5h16l2-3-1-3zM59 42l11 14 11-14z"/>
  <path stroke="none" fill="#c2edff" d="M48 45l10-3 4 7-6-3-6 2zM92 45l-10-3-4 7 6-3 6 2z"/>
  <path fill="#274661" d="M61 39l9 9 9-9 4 4-2 8-5-3-6 6-6-6-5 3-2-8z"/>
  <path fill="none" stroke="#fff9ef" stroke-width="1" d="M58 44l1.5 5 5-3M82 44l-1.5 5-5-3"/>
  <path fill="#73bde6" stroke="#356684" stroke-width=".9" d="M76 56h10v9l-5 2-5-2z"/>
  <path stroke="#284867" d="M76 57h10"/>
  <path stroke="#5198bf" d="M70 54v9"/>
  <path fill="none" stroke="${navy}" stroke-width="1.8" d="M70 56h0M70 61h0"/>
  <path fill="${navy}" d="M51 80h38v5H51z"/>
  <path fill="#ffc766" d="M65 80h10v5H65z"/>
  <path stroke="#6d8b9c" d="M56 81v3M84 81v3"/>
`;

const down = `
  <path fill="${skin}" d="M39 59l-2 12q-1 7 4 13h10l-3-15 1-9z"/>
  <path fill="${shade}" stroke="none" d="M40 62l7 8 3 13h-5l-4-10 1-6-3 1z"/>
  <path fill="${blue}" d="M51 43q-8 0-10 6l-5 15 13 3 3-12"/>
  <path stroke="none" fill="${fold}" d="M50 49l-3 12-4-1 5-7z"/>
  <path fill="#264964" d="M37 59l13 3-1 5-13-3z"/>
  <path stroke="white" stroke-width=".9" d="M37 62l12 3"/>
`;

const levelSleeve = `
  <path fill="${blue}" d="M52 43q-5-2-15 0l-1 15 13 3"/>
  <path stroke="none" fill="${fold}" d="M38 53l4 2 6-4-2 5 4 5-12-4z"/>
  <path fill="#264964" d="M35 42h5l-1 17-5-1z"/>
  <path stroke="#fff9ef" stroke-width=".9" d="M37 43l-1 15"/>
`;

const flat = `
  <path fill="${skin}" d="M37 45l-20 1-6-1-8 2q-3 2 1 3h6q-3 2 0 3l7-1 10 3h10z"/>
  <path stroke="none" fill="${shade}" d="M10 51l7-1 16 1 3-5v8h-9l-10-3-7 1z"/>
  ${levelSleeve}
`;

const point = `
  <path fill="${skin}" d="M37 45l-17 1-5-2H4q-4 1-1 3l8 1q-3 2 0 3 0 4 6 3l4-1 8 2h8z"/>
  <path stroke="#ab5237" fill="none" stroke-width="1" d="M10 48h5m-4 3h4"/>
  <path stroke="none" fill="${shade}" d="M20 52l4-2 11 1v3h-6z"/>
  ${levelSleeve}
`;

const raisedSleeve = `
  <path fill="${blue}" d="M52 43q-5-3-13-6l-7 14 16 8"/>
  <path stroke="none" fill="${fold}" d="M35 51l13 7-3-6 2-4-5 4z"/>
  <path fill="#264964" d="M37 36l5 2-7 16-5-3z"/>
  <path stroke="#fff9ef" stroke-width=".9" d="M39 38l-6 14"/>
`;

const up = `
  <path fill="${skin}" d="M25 19l-2 22q-1 8 10 10l6-12-5-3-1-17z"/>
  <path stroke="none" fill="${shade}" d="M29 21h3l1 16 5 3-5 10-7-4 4-1 1-8z"/>
  ${raisedSleeve}
`;

const fist = `
  ${up}
  <path fill="${skin}" d="M25 21l-4-6 1-6q2-3 4-1 2-3 4-1 3-2 4 1 4 0 3 5l-1 4-3 5"/>
  <path stroke="#aa5534" stroke-width="1.1" fill="none" d="M26 8l-1 5m5-6-1 6m5-5-1 5M22 14l6 1"/>
  <path fill="#ffa767" d="M36 17l1-4h-8q-2 3 3 3l-1 2"/>
  <path stroke="none" fill="${shade}" d="M24 17l7 2 4-2-2 4-7-1z"/>
`;

const palm = `
  ${up}
  <path fill="${skin}" d="M25 21l-4-7-2-7q1-3 3 0l2 5-1-9q2-2 3 0l1 8V2q2-2 3 0l1 9 1-7q2-2 3 1l-1 10 3-3q4-2 3 1l-7 9"/>
  <path fill="${shade}" stroke="none" d="M24 14l4 2 5-1-3 3 3 2h-7z"/>
`;

const fly = `
  ${up}
  <path fill="${skin}" d="M25 22l-5-7q-1-4 3-4 1-3 5-1l3 1 2-9q3-2 4 1l-1 12-3 7"/>
  <path fill="none" stroke="#af543b" stroke-width="1.2" d="M23 11l2 5m2-6 1 6m3-5 1 4M22 15l5 2 8-2"/>
`;

const poses = {
  'Safe': [flat, flat],
  'No catch': [flat, flat],
  'Out': [fist, down],
  'Batter out': [fist, down],
  'Strike': [fist, down],
  'First base': [down, point],
  'Award first': [down, point],
  'May run': [flat, flat],
  'Keep batting': [palm, palm],
  'Catch': [fist, down],
  'No, batter out': [fist, down],
  'Fair': [point, down],
  'Yes, may run': [point, down],
  'Foul': [palm, palm],
  'Infield fly': [fly, down],
  'No infield fly': [down, down],
};

// Use a score display for run decisions and a lineup card for the
// manager’s option. Neither has a corresponding safe/out arm signal.
function scoreSymbol(choice) {
  const board=choice==='Manager chooses' ?
    '<rect x="44" y="10" width="52" height="68" rx="6" fill="#eaf4ff"/><path fill="#509cc9" d="M58 6h24v12H58z"/><path d="M53 32h5m7 0h21M53 45h5m7 0h21M53 58h5m7 0h21" stroke-width="4"/>' :
    `<rect x="39" y="9" width="62" height="70" rx="8" fill="#183452"/><path d="M47 15h46" stroke="#509cc9"/><text x="70" y="62" text-anchor="middle" fill="#ffdf79" stroke="none" font-size="48" font-weight="800">${choice==='Run counts'?'1':'0'}</text>`
  return `<svg aria-hidden="true" viewBox="0 0 140 88" stroke="${navy}" stroke-width="3" stroke-linecap="round">${board}</svg>`
}
export function signal(choice) {
  if (['Manager chooses','Run counts','No run'].includes(choice)) return scoreSymbol(choice)
  const [right, left] = poses[choice] ?? [down, down];
  return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 88">
    <g stroke="${navy}" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">
      ${shirt}
      ${right}
      <g transform="translate(140 0) scale(-1 1)">${left}</g>
      ${head}
    </g>
  </svg>`;
}
