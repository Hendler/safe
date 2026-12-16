import { clamp, mix, ramp, ease } from './motion.js'
import { place, use, playerDefs } from './players.js'

// View straight down on home. Distances on the ground are in 10 px/inch.
// Foot shadows and the pitch's projected center move independently of height.
const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('')
const stamp = (name, x, y, angle=0, scale=1) =>
  place(x, y, angle, use('chalk-'+name), scale)
const plate = 'M395 250H565V335L480 420L395 335Z'

// A deterministic texture so the ground doesn't flicker during playback.
function flecks(seed, count) {
  const random = limit => Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * limit)
  return repeat(count, () => `M${random(181)} ${random(149)}l${random(5)+1} -${random(3)+1} 2 2 -3 1Z`)
}

const materials = `
  <radialGradient id="chalk-earth" cx=".32" cy=".34" r=".8">
    <stop stop-color="#f7be73"/><stop offset=".26" stop-color="#e5a05b"/>
    <stop offset=".72" stop-color="#bd7143"/><stop offset="1" stop-color="#82442f"/>
  </radialGradient>
  <pattern id="chalk-grain" width="181" height="149" patternUnits="userSpaceOnUse">
    <path fill="#ffdf93" opacity=".46" d="${flecks(892, 198)}"/>
    <path fill="#652e1b" opacity=".26" d="${flecks(255, 228)}"/>
    <path fill="#642a1a" opacity=".14" d="M44 33l24-7-13 7ZM2 121l25-9-6 5 22-3-29 9ZM81 75l31-12-19 11ZM151 143l22-7-14 7z"/>
  </pattern>
  <linearGradient id="chalk-rubber" x2=".42" y2="1">
    <stop stop-color="#f7efd5"/><stop offset=".27" stop-color="#fffef2"/>
    <stop offset=".76" stop-color="#fff9da"/><stop offset="1" stop-color="#d8b997"/>
  </linearGradient>
  <radialGradient id="chalk-shadow" cx=".5" cy=".5" r=".5">
    <stop stop-color="#251518" stop-opacity=".75"/><stop offset=".66" stop-color="#321717" stop-opacity=".45"/>
    <stop offset="1" stop-color="#63251c" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="chalk-boot" x2=".25" y2=".93">
    <stop stop-color="#29394e"/><stop offset=".21" stop-color="#60738c"/>
    <stop offset=".44" stop-color="#233249"/><stop offset=".83" stop-color="#091323"/>
    <stop offset="1" stop-color="#24354c"/>
  </linearGradient>
  <linearGradient id="chalk-maple" x2="0" y2="1">
    <stop stop-color="#a45920"/><stop offset=".26" stop-color="#fff5c3"/>
    <stop offset=".54" stop-color="#efbe77"/><stop offset="1" stop-color="#8a451d"/>
  </linearGradient>
  <g id="chalk-wear" fill="none" stroke-linecap="round">
    <path stroke-width="5" stroke="#71381c" opacity=".26" d="M-69 4Q-44 11 36-5M-41 15Q-21 14 65-6M-50-6L44-16"/>
    <path stroke-width="3" stroke="#ffcf7e" opacity=".69" d="M-63 8Q-43 13-7 6M-33 17Q-15 18 69-4M-39-5L21-11"/>
  </g>
  <g id="chalk-plate">
    <path d="${plate}" fill="#723a27" stroke="#7b452e" stroke-width="10" opacity=".66"/>
    <path d="${plate}" fill="url(#chalk-rubber)" stroke="#573629" stroke-width="4"/>
    <path d="M402 258H557V331L480 408L403 331Z" fill="none" stroke="#b09773" stroke-width="1.6" opacity=".55"/>
    <path fill="#ad7744" opacity=".23" d="M405 257L453 258L406 262ZM395 301L446 269L417 291L422 293L395 310ZM558 308L549 329L509 370L550 337L519 371L565 335V296ZM468 398L513 354L496 379L509 375L480 408Z"/>
    <path d="${plate}" fill="url(#chalk-grain)" opacity=".24"/>
  </g>
`

const shoeShape='M-52-12Q-45-23-21-21Q-2-20 15-23C33-26 56-17 57-2C59 11 45 21 23 22Q11 24-5 20L-37 20Q-59 18-52-12Z'

function shoe(team) {
  return `
    <g id="chalk-${team}">
      <path fill="url(#chalk-boot)" stroke="#111827" stroke-width="5" d="${shoeShape}"/>
      <path fill="none" stroke="#efefdc" stroke-width="2.3" d="${shoeShape}"/>
      <path fill="url(#${team}-trim)" d="M-49 9Q-5 7 28 20L-35 17L-47 13ZM-39-17L-6-15L19-21L-16-13Z"/>
      <path d="M12-16C17-21 33-19 44-13Q53-9 53-3Q37-15 13-9Z" fill="#a6b9c9" opacity=".63"/>
      <path d="M20-19Q44-1 25 18" stroke="#718496" stroke-width="2" fill="none"/>
      <path d="M21-13Q39 0 24 14" stroke="#d6dbe3" stroke-dasharray="2 3" fill="none"/>
      <path d="M-17-14Q7-18 23-12V12L-19 14Z" fill="#1c2637"/>
      <path d="M-5-11L2 10L8-11L15 10L19-10M-3 10L3-10L9 10L15-10" fill="none" stroke="#fffdf1" stroke-width="2.7"/>
      <ellipse cx="-28" cy="-1" rx="21" ry="18" fill="#131824"/>
      <ellipse cx="-30" cy="-1" rx="17" ry="15.5" fill="url(#${team}-trim)"/>
      <path d="M-49-15Q-27-26-16-4Q-13 14-38 18L-45 12Q-25 9-26-4Q-26-13-49-15Z" fill="url(#cloth)" stroke="#cdd0d2"/>
      <path d="M-47-10Q-32-8-33-1Q-34 8-44 9Q-37 5-41 1Z" fill="url(#${team}-trim)"/>
      <path d="M-49-9L-43-7M-51-5L-45-4M-49 5L-42 4" stroke="#fff" stroke-width="1.4"/>
    </g>`
}

const props = `
  <g id="chalk-print">
    <path d="${shoeShape}" fill="#754325" opacity=".25"/>
    <path fill="#632c17" d="M-42-11h8v6h-8ZM-24-12h8v6h-8ZM-41 6h8v6h-8ZM-24 6h8v6h-8ZM3-15h8v6H3ZM5 9h8v6H5ZM24-15h8v6h-8ZM24 8h8v6h-8ZM40-4h7v8h-7Z"/>
  </g>
  <g id="chalk-bat">
    <path d="M-43-6H68Q147-10 187-13H257Q268-11 268 0Q268 10 257 13H187Q140 9 68 6H-43Z" fill="url(#chalk-maple)" stroke="#6a4027" stroke-width="2.4"/>
    <path d="M94-4L241-10M85 2L155 4M133 6L242 9M190-2L251-4M165 2L222 4" stroke="#9f571e" opacity=".52" fill="none"/>
    <path d="M-49-13h8v5H58V8H-41v5h-8Z" fill="#172232" stroke="#131b21" stroke-width="2"/>
    <path d="M-38 0H56" stroke="#6b7480" stroke-width="10" stroke-dasharray="2 5"/>
    <path d="M208-13V13M222-13V13" stroke="#a42024" stroke-width="6"/>
    <path d="M202-9H235" stroke="#fff5bb" opacity=".52" stroke-width="2"/>
    <path d="M258-12Q266 1 258 12" stroke="#773b12" fill="none" stroke-width="2"/>
    ${[-16,15].map(x=>place(x,0,0,`
      <path d="M-14-14Q-4-21 12-14L15 11Q7 20-12 19Z" fill="url(#cloth)" stroke="#324056" stroke-width="2"/>
      <path d="M-11-8H13M-11-1H13M-10 6H12" fill="none" stroke="#8a95a9" stroke-width="1.8"/>
      <path d="M-12 17L1-6Q11-6 9 1L4 18Z" fill="#fff2da" stroke="#3a4b62" stroke-width="1.5"/>
      <path d="M-13 15L11 12V20H-12Z" fill="#b1141b"/>`)).join('')}
  </g>
  ${shoe('red')}${shoe('blue')}
`

function chalkMarks(front) {
  const far=front+720
  const paths=`M-5 ${far}V${front}H355V${far}M605 ${far}V${front}H965V${far}`
  return `<g stroke="#fffbe0" fill="none" stroke-linejoin="round">
    <path d="${paths}" stroke-width="21" opacity=".88"/>
    <path d="${paths}" stroke-width="25" stroke-dasharray="9 5 23 4 14 7" opacity=".5"/>
    <path d="${paths}" stroke-width="13" opacity=".67"/>
  </g>`
}

function ground(front) {
  return `
    <path fill="url(#chalk-earth)" d="M0 0h960v640H0Z"/>
    <path d="M0 0H960V640H0Z" fill="url(#chalk-grain)"/>
    <path d="M486 384Q720 451 900 245M329 224Q116 162 26 401M0 420Q80 232 130 218" stroke="#974c28" opacity=".12" stroke-width="38" fill="none"/>
    ${chalkMarks(front)}
    ${front<0 ? `<path d="M55-5L355 295M605 295L905-5" fill="none" stroke="#fff7ce" stroke-width="13" opacity=".42" stroke-dasharray="19 8"/>` : ''}
    <path d="M0 0H960V640H0Z" fill="url(#chalk-grain)" opacity=".47"/>
    ${[[177,146,-15],[101,151,-29],[218,421,-8],[261,162,-21],[703,278,18],[735,431,10],[817,348,49],[127,481,-21],[366,373,25],[491,457,-12],[545,498,-8],[292,151,-31]].map(a=>stamp('wear', ...a)).join('')}
    ${stamp('plate',0,front+67)}
  `
}

const definitions = playerDefs+`<defs>${materials}${props}</defs>`
export function chalkBackdrop(id) {
  const shifted=id==='box-2'||id==='box-3'
  return definitions+ground(shifted?209:-67)
}

function note(x,y,label) {
  const w=label.length*16+32
  return place(x,y,0,`
    <rect x="${-w/2}" y="-23" width="${w}" height="46" rx="8" fill="#11263c"/>
    <text y="9" fill="#fffef3" font-size="24" font-weight="800" text-anchor="middle"
      font-family="Inter, Arial, sans-serif">${label}</text>`)
}

function focus(x,y,r,p) {
  return place(x,y,0,`
    <g fill="none">
      <circle r="${r}" stroke="#2e1f21" stroke-width="9" opacity=".74"/>
      <circle r="${r}" stroke="#ffe568" stroke-width="5"/>
      <circle r="${r+p*33}" stroke="#ffe568" stroke-width="4" opacity="${1-p}"/>
    </g>`)
}

function shoeAt(team,x,y,angle,h=0) {
  const shadow=place(x+5+h*.5,y+5+h*.75,angle,`
    <ellipse rx="70" ry="34" fill="url(#chalk-shadow)" opacity="${1-h*.004}"/>
    <path d="${shoeShape}" fill="#33202b" opacity="${.51-h*.004}"/>`)
  return shadow+stamp(team,x,y,angle,1+h*.0016)
}

function baseball(x,y,h,spin) {
  return place(x+4+h*.46,y+4+h*.59,0,`
    <ellipse rx="26" ry="23" fill="url(#chalk-shadow)" opacity="${1-.004*h}"/>`)
    +place(x,y,spin,use('ball'),1.18+h*.002)
}

function bat(x,y,rotation) {
  return place(x+44,y+68,rotation,`
    <path d="M-42-8L267-16V16L-42 8Z" fill="#351924" opacity=".24"/>`)
    +stamp('bat',x,y,rotation)
}

// The scale of the bounce is visible in the travel of the shadow. Once it
// lands, rolling resistance brings the ball to rest before the replay ends.
function grounder(v,t,explained) {
  const contact=.2, hit=.32, stop=.86
  const roll=ramp(t,hit,stop)
  const approach=ramp(t,0,contact)
  const dropped=ramp(t,contact,hit)
  function track(q) {
    const a=1-(1-q)**2
    if(v===1) return [480+36*Math.sin(a*2.4),318-210*a]
    if(v===2) return [480+351*a,318-198*a+81*a*a]
    // Backspin briefly carries the ball up the middle, then back onto home.
    return [480+30*a,318-97*Math.sin(Math.PI*a)+5*a]
  }
  const [x,y]=t<hit ? [480, mix(-36,354,approach)-36*dropped] : track(roll)
  const hop=roll<.32 ? 35*4*(roll/.32)*(1-roll/.32) :
    roll<.51 ? 12*4*((roll-.32)/.19)*(1-(roll-.32)/.19) : 0
  const h=t<hit ? 93*(1-dropped*dropped) : hop
  const swing=t<contact ? 122*(1-approach*approach) : -136*(1-(1-ramp(t,contact,.43))**2)
  const out=ease(t,.31,.59)
  const trail=repeat(25,i=>track(roll*i/24).map(Math.round).join(',')+' ')
  const settle=ramp(t,.8,1)
  const reveal=explained&&t>=hit
  return `
    ${t>=hit ? `<g fill="none" stroke-dasharray="6 10" stroke-linecap="round">
      <polyline points="${trail}" stroke="#602f1c" stroke-width="8" opacity=".56"/>
      <polyline points="${trail}" stroke="${reveal?'#ffe568':'#fffbe9'}" stroke-width="4"/>
    </g>` : ''}
    ${reveal ? `<path d="M60 0L480 420L900 0" fill="none" stroke="#ffe568" stroke-width="5" stroke-dasharray="15 9"/>
      ${v!==3||t<.72?focus(480,318,35,ramp(t,hit,.54)):''}
      ${t<.72?note(694,368,'HITS HOME'):''}` : ''}
    <g opacity="${1-out}">
      ${shoeAt('red',215,224,-23-31*out)}
      ${shoeAt('red',215,462,-8-54*ease(t,.1,.36),36*Math.sin(out*Math.PI))}
      ${bat(244-80*out,387-75*out,swing)}
    </g>
    ${baseball(x,y,h,approach*430+dropped*128+(1-(1-roll)**2)*(v===3?-586:766))}
    ${reveal&&t>.72 ? focus(x,y,35,settle)+note(v===2?779:482,v===3?218:y+84,v===2?'OUTSIDE LINE':v===3?'ON HOME':'INSIDE LINES') : ''}
  `
}

// Stretch time at contact, holding every object together. The third version
// keeps the front foot airborne at that instant and plants it after contact.
function box(v,t,explained) {
  const heel=v===1, late=v===3
  const pitch=ramp(t,0,.42), follow=ramp(t,.65,.96)
  const step=late ? .77*ease(t,.11,.42)+.23*ease(t,.65,.83) : ease(t,.08,.36)
  const h=95*Math.sin(Math.PI*step)
  const x=heel?mix(252,394,step):mix(215,245,step)
  const y=heel?mix(335,297,step):mix(279,106,step)
  const angle=heel?-12+16*step:-14-11*step
  const by=heel?389:287
  const rotation=111*(1-pitch*pitch)-159*(2*follow-follow*follow)
  const focusAt=heel?[351,295,38]:[238,late?146:114,77]
  const contact=t>=.42
  const next=t>=.68
  const cue=heel?'HEEL ON LINE':late?'AIRBORNE AT CONTACT':'PLANTED OUTSIDE'
  const player=shoeAt('red',x,y,angle,h)
    +shoeAt('red',224,heel?488:405,-6-46*ease(t,.18,.9))
  const snapshot=late&&next ? `<g opacity=".76" fill="none" stroke-dasharray="7 4" stroke-width="4" stroke="#fff">
    ${place(238,146,-22,`<path d="${shoeShape}"/>`,1.106)}
    </g>` : ''
  return player
    +bat(237-158*follow,by-100*follow,rotation)
    +baseball(480+228*follow,mix(-32,by-33,pitch)-497*follow,94,pitch*690+follow*741)
    +(contact&&explained&&t<.7?focus(480,by-26,43,ramp(t,.42,.68)):'')
    +snapshot
    +(contact&&!next ? note(701,by-20,'BAT CONTACT') : '')
    +(late&&t>=.83 ? note(701,by-20,'THEN LANDS') : '')
    +(contact&&explained ? focus(...focusAt,ramp(t,.42,.76))
        +note(heel?353:544,heel?191:161,cue) : '')
}

function step(from,to,t,start,end) {
  const q=ease(t,start,end)
  const h=88*Math.sin(q*Math.PI)
  return shoeAt('red',mix(from[0],to[0],q),mix(from[1],to[1],q),34+h*.14,h)
}

// Alternate foot plants and retain the deciding print as the runner exits.
// The catcher already has possession before reaching down to touch home.
function appeal(v,t,explained) {
  const appeals=v!==1
  const touched=v===3
  const plant=touched?[369,302]:[321,v===1?333:301]
  const exit=v===1?[688,733]:[862,658]
  const first=t<.42 ? step([-84,-34],plant,t,.06,.295) : step(plant,exit,t,.42,.74)
  const second=t<.595 ? step([143,126],[652,449],t,.205,.488)
    : step([652,449],[1033,679],t,.595,.86)
  const trace=t>=.3 ? `<g opacity=".8">${stamp('print',...plant,34)}</g>` : ''
  const path=t>.45&&explained ? `<path d="M120 114L${plant.join(' ')}L${exit.join(' ')}" stroke="#fffbd8" stroke-width="4"
    opacity=".65" stroke-dasharray="6 13" fill="none"/>` : ''
  const approach=ease(t,.56,.84)
  const gloveX=appeals?mix(883,531,approach):873-28*approach
  const gloveY=appeals?mix(350,296,approach):304-56*approach
  const gloveH=appeals?1-approach:1
  const catchArt=shoeAt('blue',855-(appeals?111:0)*approach,446+23*approach,-155)
    +place(gloveX+7+58*gloveH,gloveY+9+52*gloveH,0,
      '<ellipse rx="88" ry="59" fill="url(#chalk-shadow)"/>')
    +place(gloveX,gloveY,-72,use('mitt'),1.67+.34*gloveH)
    +place(gloveX,gloveY,-12,use('ball'),1.17)
  return trace+path+catchArt+first+second
    +(t>.84?note(720,139,appeals?'APPEAL':'NO APPEAL'):'')
    +(explained&&t>.295?focus(plant[0]+41,plant[1]+22,38,ramp(t,.295,.53))+
      note(275,190,touched?'TOUCH':'MISSED HOME'):'')
    +(explained&&t>=.82&&appeals?focus(gloveX,gloveY,68,ramp(t,.82,1)):'')
}

export function chalk(id,t,explained=false) {
  const [topic,variant]=id.split('-')
  return {plate:grounder, box, appeal}[topic](Number(variant),clamp(t),explained)
}
