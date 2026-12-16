// Telephoto from the mound. The front of the plate is 170 units wide
// (10 units per inch). The ball, batter and zone share that scale.
const clamp = n => Math.max(0, Math.min(1, n))
const ramp = (t, a, b) => clamp((t-a)/(b-a))
const ease = u => u*u*(3-2*u)
const mix = (a,b,u) => a+(b-a)*u
const between = (a,b,u) => [mix(a[0],b[0],u),mix(a[1],b[1],u)]
const range = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
const ref = name => `<use xlink:href="#hp-${name}"/>`
const group = (x,y,shape,angle=0,sx=1,sy=sx) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})">${shape}</g>`
const at = (x,y,name,...rest) => group(x,y,ref(name),...rest)
const ink = '#172537'
const gold = '#ffe263'
const stroke = `stroke="${ink}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`
const shade = (name,stops,end='x2="1" y2=".5"') =>
  `<linearGradient id="hp-${name}" ${end}>${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`
const vertical = 'x2="0" y2="1"'
const color = name => `url(#hp-${name})`

const tones = [
  shade('wall',['1f5359','123d4a','102d3b'],vertical),
  shade('field',['88b242','9dc94e','759d38'],vertical),
  shade('sand',['b87647','df975f','ecab73','d58d58','b9764c'],vertical),
  shade('shirt',['ff6a45','ee3127','c91d26','86192c']),
  shade('helmet',['eb3420','ff6651','cb1c27','7a1828'],vertical),
  shade('denim',['f9f7ed','fffefd','e0e5eb','9cacc5']),
  shade('skin',['ffc58a','e9995e','b2593a']),
  shade('blue',['4c93e5','215ab1','163873','102950']),
  shade('guard',['245598','173363','10213d'],vertical),
  shade('metal',['e6f2f7','738899','4a5b70','cfdfdf'],vertical),
  shade('glove',['e9a15c','a9562a','612b21']),
  shade('leather',['954626','572c25','281b21'],vertical),
  shade('batPaint',['d59a4e','fff2be','f9d58a','cb823a','7d421d'],vertical),
  `<radialGradient id="hp-spin" cx=".35" cy=".28" r=".75">
    <stop stop-color="white"/><stop offset=".56" stop-color="#fffeec"/>
    <stop offset=".89" stop-color="#d7d4c8"/><stop offset="1" stop-color="#abb2b1"/>
  </radialGradient>`,
].join('')

// The stands sit behind a chain-link backstop. Small crowd silhouettes and
// infield scuffs are seeded once, so none of the texture swims during a pitch.
function park() {
  let seed = 7168
  const random = () => (seed = seed * 48271 % 2147483647) / 2147483647
  const fans = ['#b74a3f','#f8dfa5','#265a76','#ebeee0','#2b736a','#edab4c','#873b36','#3975ab']
  const stands = range(5,r=>`
    <path d="M0 ${r*48}h960" stroke="#adc3b8" stroke-width="9" opacity=".36"/>
    ${range(22,i=>random()<.14?'':group(i*47+r%2*21,47*r+random()*6,`
      <path fill="${fans[Math.floor(random()*fans.length)]}" d="M-18 12Q-20-18-14-18L-4-23H4L14-18Q21-14 18 12Z"/>
      <ellipse cy="-28" rx="8" ry="10" fill="${random()>.4?'#e5ac7c':'#9d694d'}"/>
      <path fill="${fans[Math.floor(random()*fans.length)]}" d="M-11-31Q-8-41 3-39Q10-38 10-31L15-29L9-29Z"/>`,0,random()*.21+.84))}
  `)
  return `
    <defs>
      <pattern id="hp-wire" width="28" height="42" patternUnits="userSpaceOnUse">
        <path d="M0 0L28 42M0 42L28 0" fill="none" stroke="#0f283a" stroke-width="2"/>
      </pattern>
      <pattern id="hp-grit" width="112" height="72" patternUnits="userSpaceOnUse">
        ${range(56,i=>`<path d="M${Math.floor(random()*112)} ${Math.floor(random()*72)}l${1+random()*5} -1 1 2h-3Z" fill="${i%3?'#9f542e':'#ffe2a3'}"/>`)}
      </pattern>
    </defs>
    <rect width="960" height="265" fill="#344f5a"/>
    <g opacity=".67">${stands}</g>
    <path d="M0 7h960V-3H0ZM0 221h960V192H0Z" fill="#334854"/>
    <path d="M0 179h960M0 160h960M56 0v207M728 0v210M911 0v215" stroke="#314f54" stroke-width="10"/>
    <path d="M0 175h960M0 156h960M52 0v196M724 0v210M907 0v215" stroke="#adc3bf" stroke-width="2"/>
    <rect width="960" height="213" fill="url(#hp-wire)" opacity=".48"/>
    <rect width="960" height="202" fill="#244652" opacity=".33"/>
    <rect y="201" width="960" height="146" fill="url(#hp-wall)"/>
    <path d="M0 202h960" stroke="#508383" stroke-width="6"/>
    ${range(6,i=>`<path d="M${82+i*164} 206v140" stroke="#0d2c3a" stroke-width="5"/><path d="M${85+i*164} 206v140" stroke="#39727b" stroke-width="2"/>`)}
    <path d="M0 344h960" stroke="#122c33" stroke-width="12"/>
    <path d="M0 349h960v47H0Z" fill="url(#hp-field)"/>
    <path d="M0 349h960v6H0ZM0 366h960v10H0Z" fill="#1c653d" opacity=".34"/>
    <path d="M0 390Q480 346 960 390V640H0Z" fill="url(#hp-sand)"/>
    <path d="M0 390Q480 346 960 390V640H0Z" fill="url(#hp-grit)" opacity=".42"/>
    <g fill="none" stroke-linecap="round">
      ${range(42,()=>`<path d="M${Math.floor(random()*960)} ${395+Math.floor(random()*260)}q28 3 ${Math.floor(34+random()*88)} -2" stroke="${random()>.5?'#934024':'#ffe69f'}" stroke-width="${1+random()*2.5}" opacity=".19"/>`)}
      <path d="M0 416H353L327 611H0M960 416H600L627 611H960" stroke="#fff4ce" opacity=".86" stroke-width="8"/>
      <path d="M0 418H350L324 611M607 426L631 611" stroke="#dab186" stroke-width="3" opacity=".49" stroke-dasharray="2 9 5 15"/>
    </g>
    <path fill="#9f5539" d="M391 483L478 456L565 483V514L391 515Z"/>
    <path fill="url(#hp-denim)" d="M393 482L478 458L563 482V510H393Z"/>
    <path fill="#fff9e4" d="M393 510H563V514H393Z"/>
    <path d="M392 482l45-8 -17 8 20 6-32-1 -15 12M564 509l-13-15 -32-1 16 6-26 3 22 2-4 6" fill="#c3906a" opacity=".5"/>
  `
}

const batterArt = `
  <g id="hp-jersey">
    <path d="M189 163Q201 155 222 155L263 156Q309 166 308 191L279 243L289 258L282 261L285 281Q251 306 167 286L163 269L170 252L157 194Q156 171 189 163Z" fill="url(#hp-shirt)" ${stroke}/>
    <path d="M171 248L180 251L163 183L183 178L222 212L287 205L277 241L268 233L204 232L228 245L207 249L257 263L173 266Z" fill="#8d1329" opacity=".72"/>
    <path d="M170 264L198 257L173 255L212 244L180 245L164 220L176 249M221 280L274 265L255 265L287 256L266 278Z" fill="#78132c"/>
    <path d="M181 171L201 160L223 161L244 183L222 175L184 181Z" fill="#ff7857"/>
    <path d="M219 160Q241 187 270 186L278 169L268 148L229 132Z" fill="url(#hp-skin)" ${stroke}/>
    <path d="M210 159Q254 209 279 180" stroke="#ffdfac" stroke-width="5" fill="none"/>
    <path d="M262 193L250 245L264 282" stroke="#821625" stroke-width="3" fill="none"/>
    <path d="M184 273L270 280" stroke="#ff5b42" stroke-width="3"/>
    <path d="M191 211L219 208L220 215L209 245L198 245L210 217L192 219Z" fill="#ffefdb"/>
    <path d="M164 276Q217 291 285 275L284 293Q229 306 167 293Z" fill="#232e44" ${stroke}/>
    <path d="M197 281L194 298M248 282L249 298" stroke="#e0e2e3" stroke-width="8"/>
    <path d="M263 279L279 277L278 294L264 297Z" fill="#b3c2c5" stroke="#4d5767" stroke-width="2"/>
  </g>
  <g id="hp-face">
    <path d="M-33-39Q2-65 38-34L43-9L40-2L46 10L40 14L37 25L31 34L10 34L-10 22L-33 11Z" fill="url(#hp-skin)" ${stroke}/>
    <path d="M-13-22L39-16L40-5L21-8L13 0L8 12L19 27L32 28L19 34L1 29L-15 14Z" fill="#9b4230" opacity=".66"/>
    <path d="M-44-18L-45 14L-40 12L-38 21L-29 20L-29 26L-11 17L-4 4L1-24Z" fill="#452c36" ${stroke}/>
    <path d="M20-6L33-3L35-7L20-11Z" fill="${ink}"/>
    <path d="M21-1L34 0Q29 8 21-1" fill="#fff7e0"/>
    <ellipse cx="25" cy="1" rx="3.2" ry="3.6" fill="${ink}"/>
    <path d="M22 8L32 9M26 21L37 21" stroke="#573038" stroke-width="3.5"/>
    <path d="M-42-24L-5-47L45-37L68-31Q80-24 60-21L-7-14Z" fill="#7f1224" ${stroke}/>
    <path d="M-51-10Q-55-66-7-69Q27-71 39-36L42-28L14-22L12 14Q11 28-18 24L-28 12L-47 12Z" fill="url(#hp-helmet)" ${stroke}/>
    <path d="M-50-12Q-44-40-36-46Q-43-21-23-20L27-31L66-30Q78-26 59-24L10-20L4 16L-12 19L-23-9L-42-3Z" fill="#b71926"/>
    <path d="M-36-46Q-13-79 18-52Q-9-61-36-33ZM-17-19L9-25L5-18L-15-13Z" fill="#ff9880"/>
    <path d="M-29-28L-22-32M-13-34L-6-36M15-54L28-45" stroke="#7e172a" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-6" cy="2" r="9" fill="#6e162d"/>
    <circle cx="-6" cy="2" r="6" fill="${ink}"/>
  </g>
  <g id="hp-knuckles">
    <path d="M-15 0L-12-13Q-8-20 2-15Q13-17 15-9L17 8L10 14L-8 15L-17 5Z" fill="url(#hp-denim)" ${stroke}/>
    <path d="M-5-14V-2M3-15V-4M10-13L11-4" stroke="#65798d" stroke-width="2.4"/>
    <path d="M-11-2L-4 7H13L6 13L-6 12Z" fill="#a1adbf"/>
  </g>
  <g id="hp-bat">
    <path d="M-34-6L49-7Q103-7 159-13H223Q240-13 240 0Q240 13 223 13H159Q103 7 49 7L-34 6Z" fill="url(#hp-batPaint)" ${stroke}/>
    <path d="M-35-7H39V7H-35Z" fill="#334051"/>
    <path d="M-36-6H39" stroke="#dae5ea" stroke-width="2" stroke-dasharray="4 2"/>
    <path d="M-35-11V11M43-8V8" stroke="${ink}" stroke-width="7"/>
    <path d="M106-8V8M113-8V8M204-12V12" stroke="#a63924" stroke-width="5"/>
    <path d="M120-6H223" stroke="#fff3c1" stroke-width="3"/>
    <ellipse cx="165" rx="16" ry="6" fill="#97512e"/>
  </g>`

const catcherArt = `
  <g id="hp-pad">
    <path d="M-15 46L-23 69Q-29 75-41 75Q-62 79-56 95L-17 101L14 94L13 69L8 49Z" fill="#101f31" ${stroke}/>
    <path d="M-50 93L-22 96L10 91" stroke="#cbd9e4" stroke-width="4" fill="none"/>
    <path d="M-30 5L17 7L12 62L7 74L-13 73L-26 62Z" fill="url(#hp-denim)" ${stroke}/>
    <path d="M-31 13L-11 26L20 14L17 68L3 82L-18 81L-23 66Z" fill="url(#hp-guard)" ${stroke}/>
    <path d="M-25 21L-8 29L14 23L12 61L-2 74L-11 72L-20 58Z" fill="url(#hp-blue)" stroke="#345780" stroke-width="2"/>
    <path d="M-21 36L-9 43L13 35M-19 48L-7 55L13 46M-18 59L-7 66L12 56" stroke="#0d2449" stroke-width="4" fill="none"/>
    <path d="M-36-14Q-31-47 5-35L28-23L35 10L21 20L-21 22L-38 10Z" fill="url(#hp-guard)" ${stroke}/>
    <path d="M-28-8Q-25-31-7-29L15-22L24-5L21 11L-12 14L-25 8Z" fill="url(#hp-blue)" stroke="#74a4da" stroke-width="2"/>
    <path d="M-20-8L-6-19L8-18L-3-13L-11 1Z" fill="#74a4da"/>
  </g>
  <g id="hp-crouch">
    <ellipse cx="504" cy="453" rx="160" ry="17" fill="#65362b" opacity=".32"/>
    <path d="M492 383Q423 387 382 327Q385 304 415 302L493 333L584 306Q618 310 628 332L561 380Q531 400 492 383Z" fill="url(#hp-denim)" ${stroke}/>
    <path d="M387 345Q461 388 492 367Q569 393 624 324L562 384Q502 405 437 379Z" fill="#6b7e92"/>
    ${at(404,351,'pad',8)}
    ${at(600,351,'pad',-10,-1,1)}
    <path d="M442 253Q465 229 548 241L574 263L560 354L442 358Z" fill="url(#hp-denim)" ${stroke}/>
    <path d="M449 260L479 226H535L560 259L543 330L560 341L547 371H450L437 344L455 329Z" fill="url(#hp-guard)" ${stroke}/>
    ${range(5,i=>`<path d="M453 ${270+i*17}L489 ${279+i*17}L549 ${267+i*17}" stroke="#3b6192" stroke-width="10" stroke-linecap="round" fill="none"/>`)}
    <path d="M490 268L492 363" stroke="#102845" stroke-width="6"/>
    <path d="M452 247L478 233Q502 277 530 239L560 252L551 271L502 288L458 273Z" fill="#203a60" stroke="#7598b7" stroke-width="2"/>
    <path d="M484 261H517L502 276Z" fill="#d2deea"/>
    <path d="M445 242Q410 245 414 291L433 305L459 278L464 245Z" fill="url(#hp-denim)" ${stroke}/>
    <path d="M415 273L444 289" stroke="#235cb6" stroke-width="6"/>
    <path d="M421 264Q432 232 464 237L472 253L450 277Z" fill="url(#hp-blue)" ${stroke}/>
  </g>
  <g id="hp-mask">
    <path d="M-45-6Q-50-64-3-64Q42-65 46-18L40 25L19 50L-12 51L-41 19Z" fill="url(#hp-blue)" ${stroke}/>
    <path d="M-34-29Q-35-49-16-55L17-55L30-37L14-45L-24-42Z" fill="#7ca4e8"/>
    <path d="M-25-43H-12M9-43H23" stroke="#142239" stroke-width="5"/>
    <path d="M-35-18L-27-31H26L34-18L24 20L8 40H-11L-27 16Z" fill="url(#hp-skin)" stroke="#131d33" stroke-width="7"/>
    <path d="M-29-18L-5-14M8-14L30-18M-10 22L9 22" stroke="#442535" stroke-width="4"/>
    <path d="M-23-9L-6-7Q-14 1-23-9M9-7L26-9Q17 1 9-7" fill="white"/>
    <path d="M-15-10V-4M17-10V-4" stroke="#10182b" stroke-width="5"/>
    ${['#121c2f','#b3c4ca'].map((c,i)=>`<path d="M-43-22Q0-32 42-22L37 12L17 42H-14L-37 13Z M-35 0H34M-32 16H33M-21 30H21M-2-26L-4 42M-26 2L-13 40M24 2L13 40M-41-14H-33M32-14H42" fill="none" stroke="${c}" stroke-width="${i?2.5:6}" stroke-linejoin="round"/>`).join('')}
    <path d="M-17 41H19L12 55H-10Z" fill="url(#hp-guard)" ${stroke}/>
  </g>`

const equipment = `
  <g id="hp-shoe">
    <path d="M-24-10L-12-4L9-10Q23 1 39 5Q54 9 48 22L-21 23L-26 13Z" fill="url(#hp-guard)" ${stroke}/>
    <path d="M-17 3L14 7L-10 13M25 5L42 10L21 10Z" fill="#f74031"/>
    <path d="M-22 17Q14 22 48 16M12-4L8 3M20 0L16 6" fill="none" stroke="#fffded" stroke-width="3"/>
    <path d="M-15 23V27M-4 23V27M25 23V27M39 23V27" stroke="${ink}" stroke-width="6"/>
  </g>
  <g id="hp-pants">
    <path d="M-32-6Q-18-19 24-14L29 4L26 42L28 75L23 94L-26 92L-32 81L-25 70L-31 64Z" fill="url(#hp-denim)" ${stroke}/>
    <path d="M-28 4L12 13L-5 19L8 23L-18 22L-8 58L12 63L-11 68L11 88H-19L-25 76L-19 67L-26 64Z" fill="#a3b5ca"/>
    <path d="M-22-1L-18 58L-15 69L-18 76L-13 89" stroke="#d1262c" stroke-width="5" fill="none"/>
    <path d="M-26 10L4 13L13 6" stroke="#667a95" stroke-width="2.5" fill="none"/>
  </g>
  <g id="hp-sock">
    <path d="M-22 7L-20 51L-14 100H14L21 47L20 0Z" fill="url(#hp-shirt)" ${stroke}/>
    <path d="M-20 57H18M-19 68H17" stroke="#fef7e6" stroke-width="6"/>
    <path d="M-28-9L4-15L23-9L27 13L21 19L25 25L21 40L-20 39L-25 27L-21 21L-28 15Z" fill="url(#hp-denim)" ${stroke}/>
    <path d="M-23 4L12 14L1 16L19 26L-13 23L4 35L-18 33L-22 25L-15 19Z" fill="#96afc6"/>
    <path d="M-16-4L-13 37" stroke="#d1262c" stroke-width="5"/>
  </g>
  <g id="hp-sleeve">
    <path d="M-27-4Q-25-20-6-23Q21-23 28-5L25 24L29 34L24 52Q5 60-26 52L-29 41L-26 32Z" fill="url(#hp-shirt)" ${stroke}/>
    <path d="M-19-7Q-18-17 2-16L15-10L-5-10L-17 0Z" fill="#ff8571"/>
    <path d="M-25 37L7 33L-16 23L-17 29Z" fill="#93132b"/>
    <path d="M-27 44Q0 52 26 44" stroke="#ffe6b1" stroke-width="5" fill="none"/>
  </g>
  <g id="hp-mitt">
    <path d="M-49 8Q-76-34-44-51L-26-55L-16-63Q-9-66 3-62L22-56Q45-60 51-42Q62-28 52-9Q51 13 42 26L15 42H-13Z" fill="url(#hp-glove)" ${stroke}/>
    <path d="M-41-31Q-25-55 12-46Q49-42 39-17L33 11L7 32L-20 22L-41 2Z" fill="url(#hp-leather)" stroke="#472333" stroke-width="3"/>
    <path d="M-17-39L0-54L31-40L20-19L-13-21Z" fill="#b95d31" stroke="#52322b" stroke-width="3"/>
    <path d="M-6-44L-7-21M6-51L18-21M-15-34L24-30" stroke="#5d2826" stroke-width="4"/>
    <path d="M-48-13Q-58-38-28-46Q-17-64 18-50Q49-52 47-22Q50 11 32 13" stroke="#472421" stroke-width="9" fill="none" stroke-dasharray="6 4"/>
    <path d="M-48-15Q-58-38-28-48Q-17-66 18-52Q49-53 48-24Q50 9 33 12" stroke="#dda061" stroke-width="5" fill="none" stroke-dasharray="5 5"/>
    <path d="M-43-16Q-38 16-20 18L-11 30L10 41L-7 49Q-45 46-56 4Q-63-18-49-23Z" fill="url(#hp-glove)" stroke="#371d23" stroke-width="3"/>
    <path d="M-52-10Q-39 38-6 39" stroke="#f9bd76" stroke-width="5" stroke-dasharray="5 4" fill="none"/>
    <path d="M12 37L26 51L41 46L42 20Z" fill="#85412d" ${stroke}/>
  </g>
  <g id="hp-seam" fill="none" stroke="#bd2530">
    <path d="M-9-11Q2 0-9 11M9-11Q-2 0 9 11" stroke-width="1.1"/>
    <path d="M-9.5-10Q2 0-9.5 10M9.5-10Q-2 0 9.5 10" stroke-width="3.5" stroke-dasharray="1.2 1.3"/>
  </g>
  <g id="hp-ball">
    <circle r="14.5" fill="url(#hp-spin)" stroke="#423337" stroke-width="1.3"/>
    <path d="M-7-9Q-4-12 2-12" stroke="white" stroke-width="2.5" fill="none"/>
  </g>`

const backstop=park()
export function plateBackdrop(id) {
  return `<defs>${tones}${batterArt}${catcherArt}${equipment}${detail(id)}</defs>${backstop}${ref('crouch')}`
}

function limb(a,b,sprite,length) {
  const dx=b[0]-a[0], dy=b[1]-a[1]
  return at(...a,sprite,Math.atan2(-dx,dy)*180/Math.PI,1,Math.hypot(dx,dy)/length)
}
function forearm(a,b,jersey=false) {
  const dx=b[0]-a[0], dy=b[1]-a[1]
  return group(...a,`
    <path d="M-17-6Q0-23 17-7L20 8L13 72L-14 70L-20 21Z" fill="${color(jersey?'blue':'skin')}" ${stroke}/>
    <path d="M-14 48Q1 52 16 48L13 69Q0 74-14 68Z" fill="${jersey?'#10294a':'#a11726'}" stroke="${ink}" stroke-width="2"/>
    <path d="M-15 57Q0 61 15 57" fill="none" stroke="white" stroke-width="3"/>`,
    Math.atan2(-dx,dy)*180/Math.PI,1,Math.hypot(dx,dy)/70)
}
function legs(dx,load,turn) {
  const lead=[298+dx*.6-7*load,372+6*load], back=[166+turn*31+dx*.75,370+5*load]
  const shoeX=300+Math.min(dx,0), backX=136+9*turn+dx*.75
  return `
    <ellipse cx="215" cy="500" rx="178" ry="15" fill="#753827" opacity=".31"/>
    <ellipse cx="${shoeX}" cy="495" rx="48" ry="8" fill="#683928" opacity=".4"/>
    ${limb([249+dx,298+load*6],lead,'pants',83)}
    ${limb(lead,[shoeX,470],'sock',99)}
    ${at(shoeX,470,'shoe',0,.89,1)}
    ${limb([198+dx,298+load*5],back,'pants',84)}
    ${limb(back,[backX,472-turn*8],'sock',99)}
    ${at(backX,472-turn*8,'shoe',turn*13,.85-.12*Math.sin(turn*Math.PI),1)}
  `
}

// Bat positions interpolate through the load, acceleration, contact and
// follow-through. The barrel foreshortens as it swings straight at the lens.
function key(t,frames) {
  for(let i=1;i<frames.length;i++) {
    const [a,...start]=frames[i-1], [b,...stop]=frames[i]
    if(t<=b) return start.map((v,j)=>mix(v,stop[j],ramp(t,a,b)))
  }
  return frames.at(-1).slice(1)
}

function batter(id,t) {
  const interference=id.startsWith('interference')
  const bunt=id==='tip-3', hitHand=id==='hit-2', crowd=id==='hit-3'
  const swing=hitHand || interference || id==='tip-1' || id==='tip-2'
  const contact=hitHand?.69:interference?.62:.545
  const turn=swing ? ease(ramp(t,contact-.24,contact+.03)) : bunt ? ease(ramp(t,.07,.41)) : 0
  const load=Math.sin(Math.PI*clamp(t/.6))
  const retreat=id==='hit-1'?ease(ramp(t,.38,.69)):0
  const dx=(crowd?55:0)-retreat*29
  const lean=turn*15+load*3+(crowd?21:0)-retreat*22
  const dy=load*6+turn*7
  const baseX=dx+lean
  const grip = [193+baseX-13*load,156+dy+6*load]
  const handHeight=interference?249:260
  // Grip x/y, barrel angle, projected length.
  let [x,y,angle,length] = swing ? key(t,[
    [0, ...grip, -147, .81],
    [contact-.22, 173, 169,-139,.78],
    [contact-.115,213,206,-163,.67],
    [contact-.07,250,224,-180,.45],
    [contact-.039,282,246,-212,.12],
    [contact-.029,291,252,-309,.11],
    [contact,327,handHeight,-356,.92],
    [contact+.06,335,239,-372,1.05],
    [contact+.15,312,192,-385,.94],
    [contact+.31,283,158,-409,.66],
    [1,275,164,-413,.66],
  ]) : bunt ? key(t,[
    [0,...grip,-147,.81],[.14,239,192,-172,.55],[.21,279,232,-195,.12],
    [.24,290,261,-333,.13],[.38,328,279,-363,1],[.55,328,279,-363,1],[.76,310,287,-366,.92],
  ]) : [...grip,-149-load*3,.82]
  if(hitHand && t>contact) {
    const release=ease(ramp(t,contact,contact+.075))
    x=327-9*release
    y=handHeight+9*release
    angle=-356+8*release
    length=.92
  }
  const rad=angle*Math.PI/180
  const gripAt=n=>[x+n*Math.cos(rad),y+n*Math.sin(rad)]
  const back=gripAt(14), front=gripAt(bunt?99*turn-14:-14)
  const elbow = crowd ? [408,221+dy] : between([289+baseX,231+dy],[319,bunt?268:238],turn)
  const rearElbow=between([132+baseX,224+dy],[250+turn*14,264-69*ramp(t,contact,contact+.22)],turn)
  const backShoulder=[181+baseX,187+dy], shoulder=[279+baseX,183+dy]
  // As the bat points toward the mound its end cap stays round even when
  // practically the entire length of the barrel is hidden by perspective.
  const cap=length<.79 ? group(...gripAt(232*length),
    '<circle r="12" fill="#b57138" stroke="#38283a" stroke-width="2.5"/><circle r="7" fill="#7e4929" stroke="#ffe7ae" stroke-width="2"/>',
    angle,Math.sqrt(1-length**2),1) : ''
  return legs(dx,load,turn) +
    `<g transform="translate(${baseX} ${dy}) rotate(${lean*.22} 224 287)">${ref('jersey')}</g>` +
    at(252+baseX+lean*.43,124+dy,'face',-5+10*t-turn*9) +
    limb(backShoulder,rearElbow,'sleeve',70) + forearm(rearElbow,back) +
    limb(shoulder,elbow,'sleeve',77) + forearm(elbow,front) +
    at(x,y,'bat',angle,length,1) +
    at(...back,'knuckles',angle) + at(...front,'knuckles',angle) + cap
}

// Positions are measured when the pitch crosses the plate, or earlier if it
// hits the batter. Keep enough separation to distinguish edge calls on phones.
const targets = {
  'zone-1':[568,272], 'zone-2':[615,287], 'zone-3':[456,386],
  'hit-1':[290,415], 'hit-2':[315,260], 'hit-3':[406,220],
  'tip-1':[478,296], 'tip-2':[448,294], 'tip-3':[500,294],
  'drop-1':[430,287], 'drop-2':[482,278], 'drop-3':[530,303],
  'interference-1':[560,339], 'interference-2':[502,230], 'interference-3':[481,244],
}

function pitch(target,u) {
  const [x,y]=target
  // Perspective divide at each frame. Scale, break, and the downward arc
  // all use the same distance from the camera.
  const scale=2.25/(1+1.25*u)
  const breakX=(x-478)*.34
  return [
    478+scale*mix(46,x-478,u)-breakX*u*(1-u),
    256+scale*mix(-63,y-256,u)-135*scale*u*(1-u),
    scale,
  ]
}

function baseball([x,y,size],rotation) {
  return group(x,y,ref('ball')+at(0,0,'seam',rotation),0,size)
}

function dropToDirt(start,end,u) {
  const [x,y] = between(start,end,u)
  return [x,y-(end[1]-start[1]+25)*u*(1-u)]
}

function play(id,t) {
  const target=targets[id]
  const tip=id.startsWith('tip'), drop=id.startsWith('drop')
  const zone=id.startsWith('zone'), hit=id.startsWith('hit')
  const blocking=id.startsWith('interference')
  const contact = hit?.69:zone?.73:tip?.545:drop?.54:.665
  const glove = tip && id!=='tip-3' ? [target[0]+4,target[1]+16] :
    blocking ? [438,285] : hit || id==='tip-3' ? [500,323] : target
  const receive=tip?.69:blocking?.59:contact
  let mitt=between([516,312],glove,ease(ramp(t,.09,receive)))
  const u=ramp(t,0,contact)
  let [x,y,size]=pitch(target,u)
  let grip=0, transfer=0, dirt, hand
  const grab=ease(ramp(t,receive,receive+.06))
  if(blocking) {
    mitt=between(mitt,[424,346],ease(ramp(t,.62,.72)))
    if(id!=='interference-1') {
      const v=ramp(t,contact,.96)
      x+=v*(id==='interference-2'?649:284)
      y-=v*(id==='interference-2'?165:560)
      size+=v*2
    } else {
      const v=ramp(t,contact,.89)
      ;[x,y]=dropToDirt(target,[622,439],v)
    }
  } else if(zone) {
    grip=.88*grab
    // Show the actual crossing even if the mitt frames the pitch afterward.
    const frame=ease(ramp(t,.8,.96))
    const pull=id==='zone-2'?-14:0
    x+=pull*frame
    y+=7*grab
    mitt=[mitt[0]+pull*frame,mitt[1]+7*grab]
  } else if (tip && t>contact) {
    if(id==='tip-3') {
      // The bunt drops behind home, skips, then rolls to a stop.
      const v=ramp(t,.545,.80)
      const roll=ramp(t,.8,1)
      ;[x,y]=dropToDirt(target,[694,453],v)
      x+=75*roll*(2-roll)
      y-=19*Math.abs(Math.sin(roll*2*Math.PI))*(1-roll)+6*roll
      dirt=[694,465,.8]
    } else {
      ;[x,y]=between(target,glove,ramp(t,contact,.69))
      if(id==='tip-1') {
        grip=grab
        y+=10*grab
        mitt[1]+=10*grab
      } else {
        ;[x,y]=dropToDirt([x,y],[379,450],ramp(t,.69,.95))
        dirt=[379,463,.95]
      }
    }
  } else if(drop && t>contact) {
    if(id==='drop-1') {
      ;[x,y]=dropToDirt(target,[376,460],ramp(t,.54,.94))
      dirt=[376,474,.94]
    }
    if(id==='drop-2') {
      transfer=ease(ramp(t,.61,.74))
      const take=ease(ramp(t,.74,.82))
      hand=between([417,344],[464,280],transfer)
      hand[0]-=56*take
      mitt[1]+=31*take
      grip=grab*(1-take)
      ;[x,y]=dropToDirt([target[0]-56*take,target[1]],[375,459],ramp(t,.82,.99))
      dirt=[375,472,.99]
    }
    if(id==='drop-3') {
      const v=ramp(t,.54,.9)
      x+=v*46
      y-=295*v*(1-v)
      mitt[0]+=46*ease(v)
      grip=ease(ramp(t,.9,.975))
    }
  }
  return {x,y,size,mitt,grip,transfer,hand,dirt,contact}
}

function catcher({mitt,grip,transfer,hand},t) {
  const [x,y]=mitt
  const elbow=[576+(x-500)*.27,330+(y-302)*.32]
  const recoil=3*grip
  return at(499+(x-500)*.13,210+recoil,'mask',(x-500)*.06+3*t) +
    group(556,248,`<path d="M-9-8Q17-21 34 0L50 48L25 73L-2 51Z" fill="url(#hp-denim)" ${stroke}/>
      <path d="M-10-9Q27-19 41 7L19 32L-9 17Z" fill="url(#hp-blue)" ${stroke}/>
      <path d="M19 54L41 36" stroke="#2163bb" stroke-width="6"/>`) +
    forearm(elbow,[x+22,y+27],true) +
    at(x,y,'mitt',-8+grip*15,1-.34*grip,1-.08*grip) +
    (hand ? `<g opacity="${transfer}">` + forearm([414,291],hand,true) +
      group(...hand,`<path d="M-17-18Q-10-26-4-19Q4-23 8-17L21-9L14 11L10 20L-7 17L-19 7Z" fill="url(#hp-skin)" ${stroke}/>
        <path d="M-10-12L0-3M0-15L7-8M11-14L13-8" stroke="#9f523a" stroke-width="3"/>`,11)+'</g>'  : '')
}

function guide(id,t,explained) {
  if (!id.startsWith('zone') && id!=='hit-3' && !id.startsWith('drop')) return ''
  const inspect=explained && t>.46
  return `<g fill="none" opacity="${inspect?1:.82}">
    <path d="M393 196H563V359H393Z" stroke="#17263c" stroke-width="7" opacity=".56"/>
    <path d="M393 196H563V359H393Z" stroke="white" stroke-width="3.4"/>
    <path d="M450 196V359M506 196V359M393 250H563M393 305H563" stroke="white" stroke-width="1.3" opacity=".43" stroke-dasharray="6 6"/>
    ${inspect?`<path d="M393 359V481M563 359V481" stroke="white" stroke-dasharray="7 6" stroke-width="2.5"/>`:''}
    ${inspect && id==='zone-3'?'<path d="M295 359H563" stroke="#ffe263" stroke-width="5" stroke-dasharray="10 4"/>':''}
  </g>`
}

function circle(x,y,r=33) {
  return `<circle cx="${x}" cy="${y}" r="${r}" stroke="#192637" stroke-width="10" fill="none" opacity=".56"/>
    <circle cx="${x}" cy="${y}" r="${r}" stroke="${gold}" stroke-width="6" fill="none"/>`
}

// The diamond shows the result before enforcement of interference. A runner
// passing a base and the final out are different pieces of information.
function outcome(id,t,explained) {
  if(t<.69 || !id.startsWith('interference') || id==='interference-1') return ''
  const double=id==='interference-2'
  const v=ease(ramp(t,.71,.98))
  const bases=[[0,45],[52,0],[0,-45],[-52,0],[0,45]]
  const runner = (index,legs) => {
    const start=index+(v>.5 && legs===2?1:0)
    const p=between(bases[start],bases[start+1],legs*v-(start-index))
    return `<circle cx="${p[0]}" cy="${p[1]}" r="12.5" fill="#ffcf47" stroke="#a74322" stroke-width="3"/>`
  }
  return group(802,explained?416:270,`
    <rect x="-105" y="-86" width="210" height="178" rx="17" fill="#0b2036" fill-opacity=".94"/>
    <path d="M0 45L52 0L0-45L-52 0Z" fill="#377148" stroke="white" stroke-width="3"/>
    ${bases.slice(0,4).map(([x,y])=>`<path d="M${x-10} ${y}l10-10 10 10-10 10Z" fill="white"/>`).join('')}
    ${double ? runner(0,2)+runner(1,2): runner(3,1)}
    <text y="78" fill="white" text-anchor="middle" font-size="23" font-weight="bold" font-family="sans-serif">${double?'Double':'Fly out + run'}</text>
  `)
}

function replay(id,t,{x,y,mitt,contact}) {
  if (t<contact-.15) return ''
  const [cx,cy]=targets[id]
  if (id.startsWith('zone')) {
    const low=id==='zone-3', edge=low?359:563
    // Magnify the location over the plate, separate from catcher framing.
    const side=low?0:(edge-cx)*2.05
    const bottom=low?(edge-cy)*2.05:0
    const cut=low?`M-80 -84H80V${bottom}H-80Z`:`M-80 -84H${side}V84H-80Z`
    return `<g opacity="${ease(ramp(t,.59,.75))}">
      ${circle(cx,cy,28)}
      <path d="M${cx+31} ${cy}L704 280" stroke="${gold}" stroke-width="3.5" stroke-dasharray="7 5"/>
      ${group(793,278,`
        <rect x="-94" y="-94" width="188" height="188" rx="17" fill="#11233a" stroke="#ffdf78" stroke-width="4"/>
        <path d="${cut}" fill="#2e5371"/>
        ${low?`<path d="M-80 ${bottom}H80" stroke="#fff" stroke-width="5"/>`:`<path d="M${side} -84V84" stroke="#fff" stroke-width="5"/>`}
        ${group(0,0,ref('ball')+at(0,0,'seam',30),0,2.05)}
      `)}
    </g>`
  }
  if(id.startsWith('interference')) return t<.715 ? circle(438,258,43):''
  if(id.startsWith('hit')) return circle(cx,cy,37)
  if(t>contact) {
    const points=range(15,i=>{
      const state=play(id,mix(contact,t,i/14))
      return `${state.x},${state.y} `
    })
    return `<polyline points="${points}" fill="none" stroke="#fff395" stroke-width="5" stroke-dasharray="6 5"/>`+
      circle(x,y,30)
  }
  return circle(...mitt)
}

export function plate(id,t,explained) {
  const state=play(id,t)
  const {x,y,size,dirt,contact}=state
  const dust=dirt?group(dirt[0],dirt[1],range(8,i=>{
    const v=ramp(t,dirt[2],1)
    return `<ellipse cx="${(i-4)*9*v}" cy="${-Math.abs(Math.sin(i*9)*24)*v+7*v*v}" rx="4" ry="2" fill="#94512b" opacity="${v}"/>`
  })):''
  const impact = id.startsWith('interference') ? [438,257,.616] : id.startsWith('tip') ? [...targets[id],contact] : null
  const flash = impact ? group(impact[0],impact[1],`<path d="M-44-31L-22-17M10-36L21-55M31-21L50-39M-42 9L-26 7M23 17L46 26" stroke="#ffea8d" stroke-linecap="round" stroke-width="6" opacity="${Math.max(0,1-Math.abs(impact[2]-t)/.05)}"/>`) : ''
  const trail = t<contact ? range(4,i=>{
    const [a,b,r]=pitch(targets[id],clamp(t/contact-.02*(4-i)))
    return `<circle cx="${a}" cy="${b}" r="${13*r}" fill="#fffce2" opacity="${(i+1)*.043}"/>`
  }):''
  const ground = dirt ? `<ellipse cx="${x}" cy="${dirt[1]}" rx="18" ry="5" fill="#723721" opacity="${.44*ease(ramp(y,310,460))}"/>` : ''
  const onset=id==='drop-2'?.76:id.startsWith('interference')?.60:contact
  const stop = id.startsWith('hit') || id.startsWith('zone') ? contact :
    id==='tip-1' ? .69 : id==='drop-3' ? .9 : dirt && id!=='tip-3' ? dirt[2] : 1
  const spin = Math.min(t,contact)*1420 + Math.max(0,Math.min(t,stop)-contact)*370
  const lens=explained && !id.startsWith('zone') && t>onset ?
    `<g opacity="${ease(ramp(t,onset,onset+.1))}">${ref('lens')}</g>` : ''
  return ground+catcher(state,t)+batter(id,t)+guide(id,t,explained)+
    dust+trail+flash+
    baseball([x,y,size],spin)+
    (explained?replay(id,t,state):'')+lens+outcome(id,t,explained)
}

// The picture-in-picture is a crop of the same pose used in the play. Cache
// that decisive moment once in the backdrop, including for standalone clips.
function detail(id) {
  if (!targets[id] || id.startsWith('zone')) return ''
  const interference=id.startsWith('interference')
  const moment=interference?.62:id==='drop-2'?.783:id==='drop-3'?.72:play(id,0).contact
  const state=play(id,moment)
  const [x,y]=interference?[438,253]:id==='drop-3'?[554,264]:[state.x,state.y-8]
  const zoom=id.startsWith('hit')?2.15:id.startsWith('drop')?1.58:1.82
  const view=catcher(state,moment)+batter(id,moment)+guide(id,moment,false)
    +baseball([state.x,state.y,state.size],moment*1420)
  return `
    <clipPath id="hp-window"><circle r="99"/></clipPath>
    <g id="hp-lens" transform="translate(802 ${interference?212:274})">
      <circle r="104" fill="#0f2b43" stroke="#15273f" stroke-width="7"/>
      <g clip-path="url(#hp-window)">
        <path d="M-105 18L105-64V105H-105Z" fill="#1e4857"/>
        <g transform="scale(${zoom}) translate(${-x} ${-y})">${view}</g>
      </g>
      <circle r="101" fill="none" stroke="#ffe263" stroke-width="6"/>
    </g>`
}
