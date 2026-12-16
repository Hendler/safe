// Local coordinates are in field pixels, facing right. Each segment pivots at
// its proximal joint. Outlines and shading live once in the SVG's definitions.
const ink = '#17263c'
const teams = {
  red: { main: '#ec3731', edge: '#861d2f', mid: '#bd2029', light: '#ff7460', stripe: '#ffedc4', skin:'#ffc28d', shade:'#c66743', hair:'#492732' },
  blue: { main: '#2062bb', edge: '#102959', mid: '#154489', light: '#599cf5', stripe: '#18448e', skin:'#d99160', shade:'#994c3b', hair:'#302135' },
}

export function place(x, y, angle, shape, sx=1, sy=sx) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})">${shape}</g>`
}
export const use = id => `<use href="#${id}" xlink:href="#${id}"/>`
export const at = (point, angle, length) => {
  const a = angle * Math.PI / 180
  return [point[0] - length*Math.sin(a), point[1] + length*Math.cos(a)]
}

function playerArt(team, c) {
  const red = team === 'red'
  const jersey = red ? c.main : '#fffdf1'
  const dark = red ? c.mid : '#b5c6dc'
  const outline = `stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`
  return `
  <g id="${team}-head">
    <path d="M-18 -33L-19 -3L-25 3L-2 20L10 5L10 -22Z" fill="${c.shade}" ${outline}/>
    <path d="M-25 -54C-22 -81 30 -80 32 -49L31 -37L37 -27L32 -24L32 -14Q31 -7 26 -7L17 -7Q12 -7 7 -12L-6 -21L-22 -21Z" fill="${c.skin}" ${outline}/>
    <path d="M32 -49L30 -38L17 -40L9 -32L12 -20L21 -9L12 -11L-6 -20L-22 -24L-24 -57Z" fill="${c.shade}"/>
    <path d="M-34 -45Q-35 -66 -9 -67L21 -52L12 -34L8 -26L1 -29L-6 -18L-14 -18L-14 -13L-26 -20L-24 -15L-35 -25L-30 -26L-37 -34L-31 -36Z" fill="${c.hair}" ${outline}/>
    <path d="M5 -34C-7 -46 -15 -27 0 -22" fill="${c.skin}" stroke="${ink}" stroke-width="2.5"/>
    <path d="M-4 -31L0 -29" fill="none" stroke="${c.shade}" stroke-width="3" stroke-linecap="round"/>
    <path d="M16 -40L29 -37L29 -39L17 -44Z M24 -17Q27 -20 32 -19L32 -17Z" fill="${ink}"/>
    <path d="M19 -35L29 -34Q27 -26 19 -35" fill="white"/>
    <ellipse cx="26" cy="-33" rx="2.3" ry="3.3" fill="${ink}"/>
    <path d="M19 -28L26 -26" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M16 -57C28 -56 51 -56 54 -51Q55 -47 42 -46L21 -46Z" fill="${c.mid}" ${outline}/>
    <path d="M-36 -41C-42 -94 21 -95 32 -59L34 -49Q-5 -50 -36 -41Z" fill="${c.main}" ${outline}/>
    <path d="M-32 -46Q-36 -63 -23 -72Q-30 -57 -7 -55L30 -53Q0 -52 -32 -46Z" fill="${c.mid}"/>
    <path d="M-18 -73Q-1 -86 19 -72Q-2 -77 -18 -66Z" fill="${c.light}"/>
    <path d="M-4 -79Q7 -76 11 -52" stroke="${c.edge}" stroke-width="2" fill="none" opacity=".65"/>
    ${red ? `<path d="M-37 -48L-36 -30Q-34 -26 -24 -27L-15 -29L-9 -15Q-6 -9 4 -12L11 -15L11 -43L15 -49" fill="${c.mid}" ${outline}/>
      <path d="M-13 -43L6 -46L6 -19L-4 -17Z" fill="${c.main}"/>
      <circle cx="-2" cy="-32" r="6" fill="${c.edge}"/><circle cx="-2" cy="-32" r="4" fill="${ink}"/>
      <path d="M-26 -56L-20 -57M-14 -58L-8 -59" stroke="${c.edge}" stroke-width="3" stroke-linecap="round"/>` :
      `<ellipse cx="-5" cy="-81" rx="5" ry="2.7" fill="${c.edge}"/>
       <path d="M17 -65L26 -62L23 -57L18 -57Z" fill="white"/>`}
  </g>
  <g id="${team}-body">
    <path d="M-37 0L-40 -7L-34 -21L-42 -29L-36 -35L-41 -77Q-46 -106 -16 -111L9 -109L26 -101Q47 -86 36 -52L29 -32L34 -25L29 -12L32 1L-2 15Z" fill="${jersey}" ${outline}/>
    <path d="M-36 -79L-28 -94L-14 -81L27 -86L29 -63L16 -48L14 -28L31 -25L27 -14L-14 -9L-36 -8L-32 -20L-4 -23L-35 -29L-30 -35L-35 -46Z" fill="${dark}"/>
    <path d="M-34 -8L-9 -14L-26 -16L7 -21L-29 -21M-38 -30L-17 -36L-30 -38Z" fill="${red?c.edge:'#8196b6'}"/>
    <path d="M-26 -106L-10 -110L9 -108L19 -104L23 -91Q-9 -94 -26 -106Z" fill="${c.skin}" ${outline}/>
    <path d="M-25 -103Q-8 -91 20 -88" fill="none" stroke="${c.stripe}" stroke-width="4"/>
    ${red ? `<path d="M-28 -80L-2 -81L-2 -73L-14 -42L-24 -41L-13 -72L-28 -71Z" fill="#fffae8" stroke="${c.edge}" stroke-width="1.8"/>
        <path d="M34 -76L30 -51L23 -39L22 -54Z" fill="${c.light}"/>` :
      `<path d="M18 -91Q34 -62 16 -22L18 -10" fill="none" stroke="${c.main}" stroke-width="3"/>
      <path d="M-6 -76H13V-70H0V-63L12 -64L14 -46H-5L-6 -51L7 -52L7 -58H-6Z" fill="${c.stripe}"/>`}
    <path d="M-35 -5Q-6 -2 31 -9L31 4Q-8 13 -35 7Z" fill="#25344b" ${outline}/>
    <path d="M-16 -4V8M13 -5V6M25 -7V4" stroke="#e6edf3" stroke-width="5"/>
  </g>
  <g id="${team}-thigh">
    <path d="M-27 3Q-27 -16 -7 -17L20 -10Q27 -9 26 6L20 62L24 71L16 88Q-5 103 -20 85L-22 75L-19 67L-24 54Z" fill="#fffef5" ${outline}/>
    <path d="M-25 2L-6 7L17 11L-9 15L-3 26L-10 24L-4 57L10 68L-4 68L11 76L3 91L-15 89L-20 77L-16 67L-21 56Z" fill="#afbed2"/>
    <path d="M-16 9L-13 32L-11 58L-8 68L-12 76L-9 87" stroke="${c.main}" stroke-width="4.5" fill="none"/>
    <path d="M-23 4L14 9L18 -6" stroke="${ink}" stroke-width="3.4" fill="none"/>
  </g>
  <g id="${team}-shin">
    <path d="M-17 0L-16 31L-10 83L12 83L17 0Z" fill="${c.main}" ${outline}/>
    <path d="M-16 7L6 13L-3 29L0 78L-9 80Z" fill="${c.mid}"/>
    <path d="M-14 40H14M-13 49H14" stroke="#fffde5" stroke-width="4"/>
    <path d="M-18 -6Q-8 -16 15 -10L20 -1L17 8L21 14L16 27L-17 29L-21 20L-17 13L-21 4Z" fill="#fffef5" ${outline}/>
    <path d="M-16 -3L-2 7L13 7L-7 12L17 16L10 24L-16 26L-19 19L-14 14Z" fill="#afbed2"/>
    <path d="M-10 1L-7 24" stroke="${c.main}" stroke-width="4"/>
  </g>
  <g id="${team}-cleat">
    <path d="M-16 -6Q-8 2 1 -5L10 -10L27 3L40 6Q51 10 46 18Q30 25 -17 18L-19 10Z" fill="#17253c" ${outline}/>
    <path d="M-17 7L-9 10L2 6L17 10L0 12L-8 15L-17 13Z" fill="${c.main}"/>
    <path d="M-14 16Q16 20 46 15" stroke="#fffbed" fill="none" stroke-width="4"/>
    <path d="M-13 20V24M-3 20V24M22 21V24M35 20V23" stroke="${ink}" stroke-width="5"/>
    <path d="M6 0L15 -2M11 5L21 2" stroke="#f3f8ff" stroke-width="2.5"/>
  </g>
  <g id="${team}-sleeve">
    <path d="M-16 -2L18 -2L14 66L-13 66Z" fill="${c.skin}" ${outline}/>
    <path d="M-16 30L17 42L5 48L-6 67L-13 67Z" fill="${c.shade}"/>
    <path d="M-19 3C-24 -32 20 -32 21 -2L20 14L24 23L20 37L-19 42L-24 33L-19 27Z" fill="${jersey}" ${outline}/>
    <path d="M-15 -10Q-21 9 14 21L-5 21L12 28L-15 36L-21 33L-16 26Z" fill="${dark}"/>
    <path d="M-19 33L21 29" fill="none" stroke="${c.stripe}" stroke-width="4.5"/>
  </g>
  <g id="${team}-arm">
    <path d="M-13 -2Q-4 -12 13 -5L16 10L11 60H-10L-15 13Z" fill="${c.skin}" ${outline}/>
    <path d="M-12 -2L-2 15L-2 55H-9Z" fill="${c.shade}"/>
    <path d="M-13 42L13 40L11 59L-11 60Z" fill="${c.mid}" stroke="${ink}" stroke-width="2"/>
    <path d="M-11 54L11 53" stroke="white" stroke-width="3"/>
  </g>
  <g id="${team}-hand">
    <path d="M-8 -1L-13 8L-11 18L-6 23L3 24L13 21L14 9L9 -2Z" fill="${red?'#fffef5':c.skin}" ${outline}/>
    <path d="M-11 13L-4 7L4 9L0 14L-1 22L-8 20Z" fill="${red?'#c3cfe2':c.shade}" stroke="${ink}" stroke-width="2"/>
    <path d="M4 16L4 22M9 15L9 21" stroke="${ink}" stroke-width="1.8"/>
  </g>`
}

export const playerDefs = `<defs>
${playerArt('red',teams.red)}${playerArt('blue',teams.blue)}
<g id="mitt" stroke-linejoin="round" stroke-linecap="round">
  <path d="M-16 14Q-27 10 -32 -8L-37 -27Q-39 -39 -30 -38L-25 -36Q-24 -48 -15 -44L-10 -40Q-4 -49 3 -41L13 -24L22 -19Q36 -32 40 -18L31 5Q28 15 16 21L14 28L-11 27Z" fill="#ab5327" stroke="#302132" stroke-width="4"/>
  <path d="M-27 -26L-9 -16L12 -18L28 -12L22 3L10 14L-12 9Z" fill="#643425"/>
  <path d="M-23 -34L-13 -12M-10 -39L-1 -17M2 -31L7 -21M-31 -22L-20 -1M22 -10L27 -15" fill="none" stroke="#4a2832" stroke-width="3"/>
  <path d="M-14 12L-6 20L18 21L14 28L-11 27Z" fill="#703937"/>
  <path d="M-33 -27L-21 -30M-24 -30L-12 -35M-10 -34L2 -36M-25 1L-19 -1M21 -12L33 -7M19 -5L30 1M16 3L27 9" fill="none" stroke="#ffc16c" stroke-width="3.6"/>
</g>
<g id="ball">
  <circle cy="2" r="15" fill="#192337" opacity=".4"/>
  <circle r="14.5" fill="#e3e4e0" stroke="#253048" stroke-width="1.8"/>
  <circle cy="-2" cx="-2" r="12" fill="#fffdf0"/>
  <path d="M-9 -11Q3 0 -9 11M9 -11Q-3 0 9 11" fill="none" stroke="#cf3231" stroke-width="2.8" stroke-dasharray="1.4 1.1"/>
</g>
</defs>`

// Each limb takes joint positions so hands and feet can follow the ball
// and bases precisely, independent of body angle and camera movement.
export function bone(start, end, id, length) {
  const dx=end[0]-start[0], dy=end[1]-start[1]
  return place(...start, Math.atan2(-dx,dy)*180/Math.PI, use(id), 1, Math.hypot(dx,dy)/length)
}
export function leg(team, hip, knee, ankle, toe) {
  return bone(knee,ankle,team+'-shin',82) + bone(hip,knee,team+'-thigh',84)
    + place(...ankle,toe,use(team+'-cleat'))
}
export function arm(team, shoulder, elbow, wrist, hand=true) {
  return bone(shoulder,elbow,team+'-sleeve',64) + bone(elbow,wrist,team+'-arm',58)
    + (hand ? place(...wrist,Math.atan2(elbow[0]-wrist[0],wrist[1]-elbow[1])*180/Math.PI,use(team+'-hand')) : '')
}
export function torso(team, hip, lean, gaze) {
  return place(...hip,lean,use(team+'-body')) + place(...at(hip,lean,-106),gaze,use(team+'-head'))
}
