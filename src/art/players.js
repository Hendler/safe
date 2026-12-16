// Every player faces right in local space. Both uniforms share the same rig.
// Subtle edge tones on adjoining segments keep elbows and knees continuous.
const teams = {
  red: { main: '#dc2028', light:'#ff6d50', mid:'#ad1221', edge:'#630f29', stripe:'#ffecce',
    skin:['#bb663f','#ffe2ae','#f7b079','#b15a36','#733329'], hair:'#472a23' },
  blue: { main: '#155abe', light:'#75b4ff', mid:'#0e3d83', edge:'#0b214b', stripe:'#0a4488',
    skin:['#99502c','#f5b574','#d07a42','#894127','#5c2923'], hair:'#23181d' }
}
export function place(x, y, angle, shape, sx=1, sy=sx) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})">${shape}</g>`
}
export const use = id => `<use href="#${id}" xlink:href="#${id}"/>`
export const at = (point, angle, length) => {
  const a = angle * Math.PI / 180
  return [point[0] - length*Math.sin(a), point[1] + length*Math.cos(a)]
}

// Definitions are generated once and shared across every animation frame.
function gradient(id, colors, axes='x2="1" y2=".16"') {
  const stops = colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')
  const tag = axes.startsWith('cx') ? 'radialGradient' : 'linearGradient'
  return `<${tag} id="${id}" ${axes}>${stops}</${tag}>`
}

function head(team,c) {
  const helmet=team==='red'
  const [,sun,skin,shade,deep] = c.skin
  return `
    <g id="${team}-head" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-12-27Q-10-8-19-3Q-15 4 8 9L11-19Z" fill="url(#${team}-skin)" stroke="${deep}" stroke-width="1.3"/>
      <path d="M-11-19l19 4v15Q-4-9-12-9Z" fill="${deep}" opacity=".64"/>
      <path d="M-18-33C-18-65 22-64 25-39L24-32Q23-30 25-28L28-24Q29-22 25-22L24-20L25-18L24-16Q25-12 22-11C18-9 11-10 5-14L-8-23Z" fill="url(#${team}-face)" stroke="${deep}" stroke-width="1.3"/>
      <path d="M-2-38L24-37V-32L17-32L9-27L10-23L16-16L24-16Q25-11 22-11L16-10L10-13L0-21Z" fill="${shade}" opacity=".56"/>
      <path d="M22-31l3 4 2 4-4-1Z" fill="${sun}"/>
      <path d="M11-26Q14-28 19-27L21-26L15-23Z" fill="${sun}" opacity=".65"/>
      <path d="M13-33q3-2 9 1l-1 1-3-.3-6-.7ZM20-19l5-.5-1.5 1.6-4-.5ZM22-23l3 1-1 1Z" fill="${deep}"/>
      <path d="M15-30q3-2 7-1l-1 3q-3 0-6-2" fill="#fff6e7"/>
      <path d="M15-30l7-1M20-30v1" stroke="#231c24" fill="none" stroke-width="1.75"/>
      <circle cx="20" cy="-30" r=".55" fill="white"/>
      <path d="M14-25l5 1" stroke="#2a2530" stroke-width="2.1"/>
      <path fill="${c.hair}" d="M-22-38Q0-58 13-41L8-27L6-25L-1-28Q0-20-5-16L-11-15L-9-13Q-17-12-20-19L-18-16Q-24-18-25-23L-23-22L-27-31L-24-30Z"/>
      <path d="M-19-30q-1 6 5 10M-13-23l3 4M-23-24l3 4" stroke="#f9ba85" stroke-width="1" opacity=".25"/>
      <path d="M7-30Q3-36 0-31T5-22L8-22" fill="${skin}" stroke="${deep}" stroke-width="1.3"/>
      <path d="M2-29q2-4 4 1l-3 1 2 2" stroke="${shade}" stroke-width="1.4" fill="none"/>
      <path fill="${c.edge}" stroke="${c.edge}" stroke-width="1.4" d="M10-38Q22-42 41-39Q45-38 39-36Q25-34 13-36Z"/>
      <path d="M11-38Q22-42 41-39L34-38Z" fill="${c.light}"/>
      <path d="M-26-29C-33-67 18-73 25-46L26-39Q1-40-26-29Z" fill="url(#${team}-dome)" stroke="${c.edge}" stroke-width="1.8"/>
      <path d="M-26-31Q-14-53 26-42L26-39Q3-40-26-29Z" opacity=".46" fill="${c.mid}"/>
      <path d="M-4-61Q8-57 11-39M-4-61Q-15-54-18-36" stroke="${c.edge}" stroke-width="1" opacity=".64" fill="none"/>
      <path d="M-21-49Q-17-58-4-59Q-10-56-11-52Z" fill="#fff" opacity=".58"/>
      ${helmet ? `
        <path d="M-27-35L-26-25Q-24-22-13-24L-7-12Q-5-9 1-10L9-13L10-33L14-39Q-8-37-27-35" fill="url(#red-trim)" stroke="${c.edge}" stroke-width="1.7"/>
        <path d="M-25-35Q-5-40 10-40L5-37L-25-32ZM-11-33L3-35L7-17L-6-14Z" fill="#fb4a3e" opacity=".78"/>
        <path d="M-8-31L-4-17M-17-46L-11-47M-5-48L1-49" fill="none" stroke="${c.edge}" stroke-width="2.8"/>
        <circle cx="1" cy="-24" r="4.5" fill="#631529" stroke="#ff7750"/>
        <circle cx="1" cy="-24" r="3.2" fill="#150f1b"/>
        <path d="M11-52L20-46H15Z" fill="white" opacity=".66"/>` : `
        <ellipse cx="-4" cy="-61" rx="3.5" ry="1.45" fill="${c.edge}"/>
        <path d="M17-49l4 1 1 5-4 1-3-2Z" fill="#f4f6f4"/>
        <path d="M-23-32Q-2-40 24-40" fill="none" stroke="${c.light}" stroke-width=".75" stroke-dasharray="2 1"/>
        <circle cx="-4" cy="-52" r="1.2" fill="${c.edge}"/>`}
    </g>`
}

function jersey(team,c) {
  const red=team==='red'
  const shade=red?c.edge:'#42577d'
  const fabric=red?'red-shirt':'cloth'
  const piping=red?'#fff5d8':c.main
  return `
  <g id="${team}-body">
    <path d="M-29-1Q-37-6-31-14Q-38-18-33-27L-36-35Q-28-41-32-59C-38-77-38-97-21-106Q-15-112 2-108Q22-104 31-82Q37-70 30-56L25-33Q33-26 27-21L29-9L25-1Q-3 12-29-1Z" fill="url(#${fabric})" stroke="${shade}" stroke-width="1.8"/>
    <path fill="${shade}" opacity=".54" d="M-33-75Q-28-93-6-93L27-73Q10-56 20-39Q9-44 1-50L16-33Q-1-28 25-30L14-23L28-18Q7-8-31-9Q-34-12-23-17L-5-18Q-27-19-31-24L-14-30L-27-30L-17-37L-26-55Z"/>
    <path fill="${shade}" opacity=".58" d="M-32-19Q-16-25 10-22Q-25-12-32-19M-29-5L8-13L-14-6L28-13L20-3L-15 4Z"/>
    <path fill="#fff" opacity=".48" d="M-26-75Q-33-90-21-98Q-25-89-26-75M-31-31L-11-36L-28-30ZM-31-24Q-16-29 2-28L-18-26ZM-26-13L-6-14L-26-11ZM-14-10L9-16L2-13Z"/>
    <path d="M-23-104Q-13-115 4-107L19-99L17-92Q-7-93-23-104" fill="${c.skin[3]}"/>
    <path d="M-24-104Q-2-89 18-92" stroke="${c.edge}" stroke-width="6" fill="none"/>
    <path d="M-24-104Q-2-89 18-92" stroke="${piping}" stroke-width="2" fill="none"/>
    <path d="M19-92Q34-75 25-52L21-32L25-26L21-21L24-14" stroke="${piping}" stroke-width="2" fill="none"/>
    <path d="M-19-91Q-24-57-15-43L-19-37L-16-28L-19-19L-17-9" stroke="${shade}" stroke-width="1" stroke-dasharray="2 1" fill="none" opacity=".68"/>
    <path d="M-28-70l7 2 2 14-6-5zM-29-46q7-3 13-13l-7 12Z" fill="${piping}" opacity=".9"/>
    <path d="M-31-7Q-10-3 27-11L27-1Q-1 7-31 4Z" fill="url(#strap)" stroke="#18202e" stroke-width="1.2"/>
    <path d="M-18-5v9M8-6v9" stroke="#edf0f6" stroke-width="4.5"/>
    <path d="M18-8l7-1v6l-7 1Z" fill="none" stroke="#d3d6d4" stroke-width="1.6"/>
  </g>`
}

function legs(team,c) {
  return `
  <g id="${team}-thigh">
    <path d="M-24 1Q-22-16-6-18C10-20 25-16 24 8L22 34Q19 48 16 65L19 71Q16 73 18 82C15 101-12 102-16 88L-15 80Q-21 76-17 69L-23 42Q-28 22-24 1Z" fill="url(#trousers)" stroke="#465976" stroke-width="1.4"/>
    <path d="M-22 2C-13 9 9 9 22 1L12 12L18 15Q10 24 8 53L4 46L10 69L-1 64L12 74L-12 68Q-20 43-22 2" fill="#627697" opacity=".36"/>
    <path d="M-17 12Q-4 9 11 14L6 17L-6 18Q-13 26-12 47L-16 32Z M-14 64Q-7 69 15 72Q-6 70-17 74L1 78L-13 83L-16 78L-14 73Z" fill="#42567a" opacity=".46"/>
    <path d="M-20 5Q-17 10-5 12L6 6M-15 65L-4 68M-12 72L-4 74M-10 87Q-6 91 8 89" fill="none" stroke="#f8f9f7" stroke-width="1.7"/>
    <path d="M-11 4Q-14 19-9 42L-6 65L-9 71L-7 76L-8 88" stroke="${c.main}" stroke-width="3.1" fill="none"/>
    <path d="M-15 8Q-18 23-13 45L-10 65L-13 71L-11 76L-12 86" stroke="${c.edge}" stroke-dasharray="2 1" stroke-width=".8" fill="none"/>
  </g>
  <g id="${team}-shin">
    <path d="M-14 8Q-18 29-11 49Q-8 64-8 84H9Q7 64 13 39Q15 23 13 13Z" fill="url(#${team}-trim)" stroke="${c.edge}" stroke-width="1.4"/>
    <path d="M-13 10L11 12L13 33L4 30L-14 29Z" fill="${c.edge}" opacity=".66"/>
    <path d="M-14 37Q0 40 13 37M-13 44Q0 47 12 44" stroke="#fffce7" stroke-width="3.5" fill="none"/>
    <path d="M-8 52L-5 73M-4 52L-2 73M1 53L1 73M7 52L5 73" opacity=".19" stroke="#fff" stroke-width=".8"/>
    <path d="M-15-7Q-1-17 14-7L16 6Q13 11 17 14L15 24Q12 29-14 27Q-20 23-15 15Q-20 11-16 5Z" fill="url(#cloth)" stroke="#526682" stroke-width="1.5"/>
    <path d="M-15 4L4 9L-4 13Q4 16 15 14L8 18L15 23Q-6 28-14 26L-15 20L-4 19L-15 16Z" fill="#425679" opacity=".47"/>
    <path d="M-8 0L-6 10L-9 16L-6 26" stroke="${c.main}" stroke-width="3.2" fill="none"/>
    <path d="M-12 16Q-4 20 14 18" stroke="#fff" stroke-width="1.8" fill="none"/>
  </g>
  <g id="${team}-cleat">
    <path d="M-16-5Q-6 1 1-6L7-10L15-5Q23 5 36 5Q49 6 47 16Q46 21 21 21L9 18L-13 20Q-20 18-18 9Z" fill="url(#shoe)" stroke="#161d31" stroke-width="1.7"/>
    <path fill="${c.main}" d="M-16 1Q-9 8 3 4L15 9L4 8Q-1 7-8 13L-17 11Z"/>
    <path fill="#fff" opacity=".75" d="M-15 6L-7 9L0 7L-7 11ZM10 11Q22 5 33 9L25 9Z"/>
    <path d="M-15 15L-4 15Q6 12 15 16Q32 19 46 13" fill="none" stroke="#e9eef0" stroke-width="3.1"/>
    <path d="M-15 19l1 5h5l1-5M-4 19v5h4l1-5M19 20l1 4h5l1-4M32 20l1 3h5l1-4" fill="#101926" stroke="#19233a" stroke-width="1"/>
    <path d="M5-1L12-4M9 2L16-1M13 5L20 2" stroke="#fafbfa" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M28 7Q40 6 43 10L39 9Z" fill="#becdda"/>
  </g>`
}

// Blend the light across the bend instead of drawing an elbow seam.
// Use opposing highlights for the throwing and batting profiles.
function arms(team,c) {
  const red=team==='red'
  const shade=red?c.edge:'#435879'
  const fabric=red?'red-shirt':'blue-sleeve-cloth'
  const [,sun,,shadow,edge]=c.skin
  return `
  <g id="${team}-sleeve">
    <path d="M-13 9C-11 33-16 40-11 56Q-10 74-3 74Q10 74 10 63L11 50Q16 38 13 11Z" fill="url(#${team}-arm-skin)" stroke="${edge}" stroke-width="1.3"/>
    <path d="M-12 22L13 25L12 42Q5 37-12 46Z" fill="${edge}" opacity=".52"/>
    <path d="M-10 45Q-10 53-5 60L-9 56Z" fill="${sun}"/>
    <path d="M-17 4C-20-23 7-25 15-9Q20 3 18 18L21 25L17 36Q-5 34-17 41Q-21 36-18 27L-19 19Z" fill="url(#${fabric})" stroke="${shade}" stroke-width="1.55"/>
    <path d="M-12-9Q-6-17 4-15L0-13Q-10-8-13 12Z" fill="#fff" opacity=".47"/>
    <path d="M8-14C26 0 10 13 18 19L11 17L19 24L16 34L-16 38L-18 30L-6 33L3 27L-6 24Q18 24 8-14" fill="${shade}" opacity=".44"/>
    <path d="M-18 31Q-1 26 19 27M-17 36Q-2 31 18 32" stroke="${c.stripe}" stroke-width="2.4" fill="none"/>
    <path d="M-15 25Q-18 4-8-8M-12 21Q-13 11-11 5" stroke="#fff" stroke-dasharray="1 2" opacity=".32" fill="none"/>
  </g>
  <g id="${team}-arm">
    <path d="M-10-2Q-4-13 10-2Q15 7 11 25Q7 41 8 58L-7 58Q-7 32-10 21Q-12 12-10-2" fill="url(#${team}-arm-skin)"/>
    <path d="M-10-1Q-12 12-10 21Q-7 32-7 58L8 58Q7 41 11 25Q15 7 10 0" fill="none" stroke="${edge}" stroke-width="1.3"/>
    <path d="M-10 3Q-3-3 9 1L9 2Q-2 1-10 6Z" fill="${edge}" opacity=".26"/>
    <path d="M-9 1Q-11 15-6 26L-7 14L-5 11Z" fill="${sun}" opacity=".43"/>
    <path d="M10 3Q7 13 5 14L8 15L3 33L5 46L9 32L12 13Z" fill="${shadow}" opacity=".58"/>
    <path d="M-9 44Q-3 46 10 43L9 59Q-3 62-9 59Z" fill="url(#${team}-trim)" stroke="${c.edge}" stroke-width="1.4"/>
    <path d="M-8 54Q0 56 9 53" stroke="#fff" stroke-width="2.5" fill="none"/>
    <path d="M-6 46L-6 53M-2 46L-2 53M2 46L2 53M6 46L6 53" stroke="#fff" opacity=".16"/>
  </g>
  <g id="${team}-hand" stroke-linejoin="round">
    <path d="M-8 1L-11 6Q-13 11-11 16L-7 20Q-5 24-2 23Q1 26 4 23Q7 25 9 22Q13 23 13 19Q15 16 12 10L9 1Z" fill="url(#${red?'cloth':'blue-skin'})" stroke="${red?'#374664':edge}" stroke-width="1.55"/>
    <path d="M-10 16L-4 14L4 16L1 20L4 21L10 18L12 19L9 22L4 22L1 24L-5 22Z" fill="${red?'#687999':shadow}" opacity=".76"/>
    <path d="M-10 15L-5 9L3 11Q5 15-1 15L-3 20M4 16L4 22M9 15L9 21" stroke="${red?'#475a76':edge}" stroke-width="1.4" fill="none"/>
    ${red?'<path d="M-7 4L3 6L8 4L3 8Z" fill="#a70d24"/>':''}
  </g>`
}

function playerArt(team,c) {
  return `
    ${gradient(team+'-skin',c.skin)}
    ${gradient(team+'-arm-skin',team==='red'?c.skin:[...c.skin].reverse())}
    ${gradient(team+'-trim',[c.mid,c.light,c.main,c.mid,c.edge])}
    ${gradient(team+'-face',[c.skin[1],c.skin[2],c.skin[3]],'cx=".85" cy=".59" r=".68"')}
    ${gradient(team+'-dome',[c.light,c.main,c.mid,c.edge],'cx=".34" cy=".21" r=".85"')}
    ${head(team,c)}${jersey(team,c)}${legs(team,c)}${arms(team,c)}`
}

// The pocket is centered at the ball contact. The cuff tracks the wrist.
const glove = `
  ${gradient('glove-leather',['#ffbf71','#d17b38','#a85023','#63271a','#3c1914'],'x2=".46" y2="1"')}
  ${gradient('glove-pocket',['#301519','#501e12','#a0441a','#ffa65b'],'cx=".5" cy=".54" r=".62"')}
  <g id="mitt" stroke-linejoin="round" stroke-linecap="round">
    <path d="M-16 16Q-30 9-32-7L-37-24C-39-31-35-36-30-34L-26-31Q-32-44-21-44L-15-41Q-11-50-2-45Q6-41 9-32L21-18L25-22Q40-31 40-17L33 3Q29 14 17 19L14 27Q-2 32-13 26Z" fill="url(#glove-leather)" stroke="#39191a" stroke-width="2.5"/>
    <path d="M-28-22L-11-28L9-17Q21-13 22-7L27-14Q24 6 9 11Q-11 14-20 3Z" fill="url(#glove-pocket)" stroke="#512111" stroke-width="1.6"/>
    <path d="M-25-31L-16-12L-13-7M-15-41L-6-24L-3-16M-1-37L6-22L12-18M-32-22L-24-5L-20-2M21-15Q14 6 3 7M-13 8L-8 13" stroke="#662611" stroke-width="3" fill="none"/>
    <path d="M-28-28L-20-12M-12-40L-3-24M-21-38L-13-22M-32-29L-34-27M-4-41L2-32M34-21Q26-16 23-5" stroke="#ffbf71" stroke-width="2.4" fill="none"/>
    <path d="M-15 14Q3 20 20 16L15 27L-9 28Z" fill="#62261d" stroke="#36191b" stroke-width="1.5"/>
    <path d="M-11 17Q6 23 17 18L13 24H-7Z" fill="#9e4b26"/>
    <path d="M-32-28L-22-33L-24-38L-14-41L-13-35L-2-39M-14-35L-22-30L-31-27M24-9L35-6L22-2L32 3L18 6L25 11M-26 1L-19-3L-19 6L-12 3" stroke="#572110" stroke-width="3.7" fill="none"/>
    <path d="M-32-28L-22-33M-24-38L-14-41M-13-35L-2-39M-14-35L-22-30M24-9L35-6M22-2L32 3M18 6L25 11M-26 1L-19-3M-19 6L-12 3" stroke="#fdb667" stroke-width="2" fill="none"/>
    <path d="M-29-20Q-21 8-9 8M-8 24Q4 27 13 24M26-9Q32-16 37-18" stroke="#ffd78c" stroke-width="1.2" stroke-dasharray="1 2.2" fill="none"/>
  </g>`

const stitches = Array.from({length:10},(_,i)=>{
  const y = i*2.3-10.4
  const x = 3.25 + y*y*.045
  const angle = -y*4.2
  return `<path d="M-1.55-.55L0 .35L1.55-.55" transform="translate(${x} ${y}) rotate(${angle})"/>`
}).join('')

export const playerDefs = `<defs>
  ${gradient('red-shirt',['#ff6642','#f53328','#d2121b','#a20920','#6b0d26'])}
  ${gradient('blue-sleeve-cloth',['#8799b1','#cbd6df','#f4f6f3','#fffbf0','#d9e4eb'])}
  ${gradient('cloth',['#a5b3c8','#fffdf3','#f5f6f3','#d2d9e2','#8698b4'])}
  ${gradient('trousers',['#bac7d7','#fffef8','#e5eaf0','#d0dce7','#92a3bd'],'x2="1" y2=".08"')}
  ${gradient('strap',['#3e5267','#102037','#1e3047'],'x2="0" y2="1"')}
  ${gradient('shoe',['#6d8197','#25344b','#0b1325','#192839'],'x2=".11" y2="1"')}
  ${playerArt('red',teams.red)}${playerArt('blue',teams.blue)}
  ${glove}
  ${gradient('baseball',['#fff','#fffdf1','#f3efe0','#d6ccc2','#908889'],'cx=".31" cy=".23" r=".8"')}
  <g id="ball">
    <circle cy="1.6" r="15" fill="#192337" opacity=".35"/>
    <circle r="14.5" fill="url(#baseball)" stroke="#38313e" stroke-width="1.5"/>
    <path d="M-9-11Q2 0-9 11M9-11Q-2 0 9 11" stroke="#a4312f" stroke-width=".85" fill="none"/>
    <g stroke="#cc2e25" stroke-width="1.15" fill="none">${stitches}<g transform="rotate(180)">${stitches}</g></g>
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
