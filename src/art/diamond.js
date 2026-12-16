import { arm, at, leg, place, playerDefs, torso, use } from './players.js'

// Overhead views. Positions are on the playing surface until the ball's
// elevation is applied, so its shadow can show exactly where it crosses a bag.
const clamp = n => Math.min(1, Math.max(0, n))
const ease = n => clamp(n) ** 2 * (3 - 2 * clamp(n))
const mix = (a, b, t) => a + (b - a) * t
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const group = (x, y, content, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`
const stamp = (name, x, y, scale = 1) => group(x, y, `<use href="#field-${name}"/>`, scale)

// Seeded flecks keep the surface still when scrubbing or zooming.
function flecks(seed, length) {
  const random = max => {
    seed = (seed * 16807) % 2147483647
    return Math.floor(max * seed / 2147483647)
  }
  return repeat(152, () =>
    `M${random(193)} ${random(141)}l${1 + random(length)} -1 -1 2z`)
}

const materials = `
  <linearGradient id="field-lawn" x2=".25" y2="1">
    <stop stop-color="#31704c"/><stop offset=".58" stop-color="#71a64d"/>
    <stop offset="1" stop-color="#498242"/>
  </linearGradient>
  <linearGradient id="field-dirt" x2=".4" y2="1">
    <stop stop-color="#995935"/><stop offset=".28" stop-color="#c07d52"/>
    <stop offset=".68" stop-color="#cc8a55"/><stop offset="1" stop-color="#965338"/>
  </linearGradient>
  <radialGradient id="field-leather" cx=".3" cy=".26" r=".75">
    <stop stop-color="#fff"/><stop offset=".68" stop-color="#fffcdf"/>
    <stop offset="1" stop-color="#acc1cb"/>
  </radialGradient>
  <pattern id="field-grain" width="193" height="141" patternUnits="userSpaceOnUse">
    <path fill="#753728" opacity=".27" d="${flecks(11, 9)}"/>
    <path fill="#ffe2b3" opacity=".33" d="${flecks(91, 6)}"/>
    <path fill="#913d29" opacity=".23" d="M9 19l28 -5 -13 4zM90 117l20 -5 -6 3zM143 71l35 -5 -14 4z"/>
  </pattern>
  <pattern id="field-mow" width="204" height="138" patternUnits="userSpaceOnUse">
    <path fill="#f2ffa6" opacity=".09" d="M0 0H102L0 69ZM0 138L204 0V69L102 138Z"/>
    <path fill="#0f4931" opacity=".155" d="M0 0V69L102 138H204ZM102 0L204 69V0Z"/>
    <path fill="#254325" opacity=".23" d="${flecks(17, 3)}"/>
    <path fill="#edf791" opacity=".2" d="${flecks(134, 2)}"/>
    <path fill="#d3ee72" opacity=".15" d="M11 21l5 1 6-4 -3 5 -5 2zM99 99l6 1 8-4 -5 6h-8zM141 73l4 2 6-3 -4 5h-4z"/>
  </pattern>
  <radialGradient id="field-shadow">
    <stop stop-color="#121d1d" stop-opacity=".63"/><stop offset=".66" stop-color="#261d17" stop-opacity=".37"/>
    <stop offset="1" stop-color="#281b14" stop-opacity="0"/>
  </radialGradient>
  <g id="field-grass">
    <path d="M-180 -150h1160v810h-1160z" fill="url(#field-lawn)"/>
    <path d="M-180 -150h1160v810h-1160z" fill="url(#field-mow)"/>
  </g>
  <g id="field-scuff" fill="none" stroke-linecap="round">
    <path stroke="#94381b" opacity=".26" stroke-width="3" d="M-41 14Q-19 1 36-10M-11 7L18-1M12-9l8-2M-17 12l18-5"/>
    <path stroke="#ffd182" opacity=".46" stroke-width="2" d="M-40 17l30-11M0 6l18-5M26-5l9-2M-21 15l23-6"/>
  </g>
  <g id="field-bag">
    <path fill="#743925" opacity=".56" d="M-19 0L0 -10 29 3 10 16H1Z"/>
    <path fill="#b7b8ac" d="M-18-4L0-16 18-4V1L0 13 -18 1Z"/>
    <path fill="#e1dcca" d="M-18-4L0 7V13L-18 1Z"/>
    <path fill="#fffce8" d="M-18-4L0-16 18-4 0 8Z"/>
  </g>
  <g id="field-ball">
    <circle r="15" fill="url(#field-leather)" stroke="#3a3133" stroke-width="1.5"/>
    <g fill="none" stroke="#c73829">
      <path d="M-9-12Q4 0-9 12M9-12Q-4 0 9 12" stroke-width="1.6"/>
      <path d="M-9-8l4-2M-6-4l4-1M-5 0h5M-6 4l4 1M-9 8l4 2M9-8l-4-2M6-4l-4-1M5 0H0M6 4l-4 1M9 8l-4 2" stroke-width="1.3"/>
    </g>
  </g>
`

const dirt = shape => `
  <path d="${shape}" fill="url(#field-dirt)" stroke="#355833" stroke-width="5"/>
  <path d="${shape}" fill="url(#field-grain)" stroke="#f0aa76" stroke-width="2" stroke-opacity=".55"/>`

// First base is in fair territory with its outer edge on the line y=563−x/2.
const baseline = `
  ${stamp('grass', 0, 0)}
  ${dirt('M-20 407L425 184Q461 163 408 99L68-150H980V277L-20 777Z')}
  <path fill="#d4a576" opacity=".34" d="M-10 497L632 172Q684 155 708 188L763 228L-10 620Z"/>
  <path fill="#a4492d" opacity=".15" d="M390-12L519 113L454 77L538 147L273-12M2 494L218 381L133 436L337 341L-10 522"/>
  <g fill="none" stroke="#fff8da" stroke-linejoin="round">
    <path stroke-width="13" d="M-20 573L980 73"/>
    <path stroke-width="9" d="M-10 700L720 335M760 422L964 320M760 422L802 461"/>
  </g>
  <path stroke="#fffcdf" stroke-width="17" opacity=".55" stroke-dasharray="9 4 21 18 4 14" d="M-20 573L980 73"/>
  <path fill="url(#field-grain)" d="M-20 562L980 62V84L-20 584Z"/>
  <path fill="#833c23" opacity=".5" d="M596 198L671 171L737 213L660 250H641Z"/>
  <path fill="#e3ded0" d="M595 189L640 233L710 198V208L640 243L595 199Z"/>
  <path fill="#aaaead" d="M640 232L710 198V208L640 243Z"/>
  <path fill="#fffce5" d="M595 189L665 154L710 198L640 233Z"/>
  <path fill="#f2ecd4" d="M605 191L661 164L698 197L642 225Z"/>
  <path fill="#fffbdf" d="M611 189L661 166L691 197L643 221Z"/>
  ${[[603, 245], [665, 251], [551, 321], [528, 186], [256, 485], [328, 370], [748, 178]]
      .map(([x, y]) => stamp('scuff', x, y)).join('')}
`

// Square projected onto an oblique plane. The three nested paths describe the
// outfield arc, skinned basepaths and mound.
const infield = `
  ${stamp('grass', 0, 0)}
  ${dirt('M127 290Q480 -244 833 290L551 481C539 565 421 565 409 481Z M480 172L307 291Q288 304 308 318L480 434L652 318Q672 304 653 291Z M430 304a50 33 0 1 1 100 0a50 33 0 1 1-100 0Z')}
  <path fill="none" stroke="#783820" opacity=".15" stroke-width="15" d="M480 490L774 291 480 92 186 291Z"/>
  <path fill="none" stroke="#e1a773" opacity=".38" stroke-width="14" d="M480 476L753 292 480 106 207 292Z"/>
  <path stroke="#fffcdf" fill="none" stroke-width="5" d="M-12 157L480 490L972 157M526 480L659 390"/>
  <path stroke="#fffcdf" stroke-width="3" fill="none" d="M438 456H462V503H438ZM498 456H522V503H498ZM461 507V545H499V507M111 289l-10 8M111 289L24 230M849 289l10 8M849 289L936 230"/>
  <path fill="#934123" opacity=".32" d="M468 307l33 5-7 4-28-6M203 293L176 300L184 284ZM737 297L790 285L780 303Z"/>
  <path fill="#fffce7" d="M480 490l-12-8v-9h24v9zM466 305h28v6h-28z"/>
  ${stamp('bag', 753, 292)}${stamp('bag', 480, 93)}${stamp('bag', 207, 292)}
  ${[[480, 322], [221, 300], [722, 302], [422, 458], [540, 462], [501, 92]]
    .map(([x, y]) => stamp('scuff', x, y, .68)).join('')}
`

// The same joints and uniforms appear in close-ups and in the field view.
// A planted foot sweeps backward relative to the hip, then lifts on recovery.
function player(x, y, { size = 1, face = 1, runner = false, run = 0, phase = 0, reach = 0, catcher = false, grounder = false } = {}) {
  const team = runner ? 'red' : 'blue'
  const swing = Math.sin(phase)
  const lean = mix(grounder ? 14 : -5 * reach, 16, run)
  const gaze = grounder ? 17 : 8 * run - 28 * reach
  const hip = [0, -155 - 9 * Math.abs(swing) * run]
  const [sx, sy] = at(hip, lean, -85)

  function step(side) {
    const stride = side * swing
    const lift = run * Math.max(0, side * Math.cos(phase))
    const ankle = [mix(62 * side, 91 * stride, run), -22 - 62 * lift]
    const dx = ankle[0], dy = ankle[1] - hip[1]
    const length = Math.hypot(dx, dy)
    const bend = Math.sqrt(Math.max(0, 82 ** 2 - (length / 2) ** 2)) / length
    const knee = [
      mix(58 * side, dx / 2 + bend * dy, run),
      mix(-94, hip[1] + dy / 2 - bend * dx, run)
    ]
    return leg(team, hip, knee, ankle, lift * 42 - 5 * stride * run)
  }

  function swingArm(side) {
    const drive = side * swing
    const shoulder = [sx + 17 * side, sy]
    const elbow = at(shoulder, 42 * drive + 15, 62)
    const wrist = at(elbow, 56 * drive - 79, 60)
    const far = side === -1
    const elbowPose = far ? [-53, -194] : [69 + 22 * reach, -199 - 75 * reach]
    const wristPose = far ? [-60, -144] : [88 - 10 * reach, -154 - 168 * reach]
    const blend = (rest, moving) => rest.map((n, i) => mix(n, moving[i], run))
    const hand = blend(wristPose, wrist)
    return arm(team, shoulder, blend(elbowPose, elbow), hand, runner || far)
      + (runner || far ? '' : place(hand[0], hand[1] - 7, 18 * reach, use('mitt'), 1.12))
  }

  const gear = catcher ? `
    <path d="M-27-251L4-243L31-255L24-174L0-162L-28-177Z" fill="#17263c"/>
    <path stroke="#17263c" fill="none" stroke-width="6" d="M-12-302L30-318L44-287L0-267ZM12-309L23-276M-5-283L39-302"/>` : ''
  return group(x, y, `
    <path fill="#1b1d27" opacity=".3" d="M-22 0Q-24-5-16-4L15 1L22-2L44 5L56 5L57 9Q76 17 56 17L31 14L13 14L16 9Z"/>
    <ellipse rx="39" ry="9" fill="url(#field-shadow)"/>
    ${place(0, 0, 0, swingArm(-1) + step(-1) + step(1) + torso(team, hip, lean, gaze)
      + gear + swingArm(1), .26 * face, .26)}`, size)
}

function halo(x, y, r, t, empty = false) {
  const color = empty ? '#fffcef' : '#ffdf40'
  return `<g transform="translate(${x} ${y})" fill="none" ${empty ? 'stroke-dasharray="10 6"' : ''}>
    <circle r="${r}" stroke="#392d29" stroke-width="8" opacity=".65"/>
    <circle r="${r}" stroke="${color}" stroke-width="5"/>
    <circle r="${r + 22 * t}" stroke="${color}" stroke-width="3" opacity="${1 - t}"/>
  </g>`
}

function note(x, y, label) {
  const width = 27 + label.length * 15
  return group(x, y, `
    <rect x="${-width / 2}" y="-22" width="${width}" height="44" rx="8" fill="#10283f"/>
    <text y="8" font-family="Inter, Arial, sans-serif" text-anchor="middle" font-weight="800"
      font-size="22" letter-spacing="1" fill="#fffde9">${label}</text>`)
}

function ball({ x, y, height }, rotation, scale, previous) {
  const dx = previous.x - x, dy = previous.y - previous.height - y + height
  const speed = clamp(Math.hypot(dx, dy) / 46)
  return `
    <ellipse cx="${x}" cy="${y}" rx="${20 * scale}" ry="${8 * scale}" fill="url(#field-shadow)"
      opacity="${.93 - .53 * clamp(height / 80)}"/>
    <g transform="translate(${x} ${y - height - 13 * scale})">
      <g transform="rotate(${Math.atan2(dy, dx) * 180 / Math.PI}) scale(${speed} 1)" fill="#fffde6" opacity="${speed}">
        <path d="M4-10L79 0L4 10Z" opacity=".47"/>
        <path d="M18-11L61-7L23-7ZM34 8L67 8L29 12Z" opacity=".85"/>
      </g>
      ${place(0, 0, rotation, use('field-ball'), scale)}
    </g>`
}

function trace(position, start, end, explained) {
  const points = repeat(26, i => {
    const { x, y } = position(mix(start, end, i / 25))
    return `${x},${y} `
  })
  return `<g fill="none" stroke-linecap="round" stroke-dasharray="6 13">
    <polyline points="${points}" stroke="#793e23" stroke-width="8" opacity=".54"/>
    <polyline points="${points}" stroke="${explained ? '#ffdf40' : '#fffdeb'}" stroke-width="4"/>
  </g>`
}

function roller(id, t, explained) {
  const overBag = id === 'fair-3'
  const onLine = id === 'fair-1'
  const progress = overBag ? t : 1 - (1 - clamp(t / .7)) ** 1.75
  const zoom = ease(t / .76)
  // Each bounce loses energy. The next flight is shorter and lower.
  function skip(p) {
    let duration = .31
    while (duration > .025) {
      if (p <= duration) return 440 * p * (duration - p)
      p -= duration
      duration *= .64
    }
    return 0
  }
  const position = p => {
    if (overBag) {
      // A second hop from .47 to .93. Mid-flight the ball passes the center
      // of first at (652.5, 203.5), before its shadow crosses the chalk.
      const hop = p < .47 ? p / .47 : p < .93 ? (p - .47) / .46 : (p - .93) / .2
      const height = 4 * hop * (1 - hop) * (p < .47 ? 83 : p < .93 ? 74 : 14)
      const x = 68 + 835 * p - 35 * (Math.max(0, p - .7) / .3) ** 2
      return { x, y: 203.5 - 56 * (p - .7), height }
    }
    const x = 135 + (onLine ? 351 : 320) * p
    const offset = onLine ? 42 * (1 - p) + 53 * Math.sin(Math.PI * p) : -77 - 43 * p + 193 * p * p
    return { x, y: 563 - x / 2 + offset, height: skip(p) }
  }
  const point = position(progress)
  const { x, y, height } = point
  const approach = ease(t / .55)
  const runX = -112 + (overBag ? 655 : 389) * t
  const pulse = clamp((t - .62) / .38)
  const focus = overBag ? [652.5, 203.5] : [x, y]
  return group(overBag ? -128 * zoom : -95 * zoom, overBag ? 77 * zoom : -40 * zoom, `
    ${stamp('baseline', 0, 0)}
    ${player((overBag ? 440 : 534) - 6 * approach, overBag ? 135 - 15 * approach : 140 + 35 * approach, {
      size: overBag ? 1.18 : 1.34, face: overBag && t > .46 ? 1 : -1, reach: .12 * approach,
      run: .42 * (1 - ease(t / .48)), phase: 5 * approach, grounder: true,
    })}
    ${trace(position, explained ? 0 : Math.max(0, progress - .34), progress, explained)}
    ${explained && t > .58 ? halo(...focus, overBag ? 48 : 35, pulse) : ''}
    ${explained && t > .62 && overBag ? note(652, 54, 'OVER BAG') : ''}
    ${explained && t > .62 && !overBag ? note(onLine ? x : x + 139, onLine ? y - 82 : y - 13, onLine ? 'ON LINE' : 'OUTSIDE') : ''}
    ${overBag && height > 2 ? `<path d="M${x} ${y}v${-height}" stroke="#fffce6" stroke-width="3" stroke-dasharray="5 5"/>` : ''}
    ${ball(point, (x - 92) * 3, 1, overBag ? position(Math.max(0, t - .04)) : point)}
    ${player(runX, 657 - runX / 2, { runner: true, run: 1, size: 1.6, phase: runX / 34 })}
  `, 1 + (overBag ? .15 : .19) * zoom)
}

function lead(x, y, face, dy, size, move) {
  const at = [x + 19 * face * move, y + 12 * dy * move]
  if (move === 1) return stamp(face === 1 ? 'runner-right' : 'runner-left', ...at, size)
  return player(...at, { runner: true, size, face, run: .44 * Math.sin(Math.PI * move), phase: 5 * move })
}

function popup(id, t, explained) {
  const second = id !== 'fly-2'
  const loaded = id === 'fly-3'
  const set = ease(t / .57)
  const move = ease(t / .31)
  const runnerX = 438 + t * 215
  const shortX = 330 - 34 * set
  const shortY = 157 + 49 * set
  const position = p => ({
    x: 480 - 166 * p,
    y: 480 - 274 * p,
    height: 728 * p * (1 - p) + 93 * p,
  })
  const point = position(t)
  const pulse = clamp((t - .48) / .52)
  return `
    ${player(shortX, shortY, { size: .87, run: .7 * (1 - set), phase: -5 * set, reach: ease((t - .25) / .51) })}
    ${lead(762, 295, -1, -1, .94, move)}
    ${second ? lead(480, 98, -1, 1, .78, move) : ''}
    ${loaded ? lead(202, 295, 1, 1, .94, move) : ''}
    ${player(runnerX, 500 - t * 119, { runner: true, run: 1, phase: t * 15, size: 1.1 - .12 * t })}
    ${explained && t > .48 ? `
      ${halo(749, 261, 53, pulse)}
      ${halo(466, 84, 48, pulse, !second)}
      ${loaded ? halo(217, 271, 52, pulse) : ''}
      ${!second ? note(470, 165, 'EMPTY') : ''}
      ${loaded ? note(480, 170, '2 OUTS') : ''}
    ` : ''}
    ${trace(position, Math.max(0, t - .47), t, explained)}
    ${ball(point, 735 * t, .76 + .45 * Math.sin(Math.PI * t), position(Math.max(0, t - .073)))}
  `
}

const baselineArt = playerDefs + `<defs>${materials}<g id="field-baseline">${baseline}</g></defs>`
const popupArt = playerDefs + `
  <defs>
    ${materials}
    <g id="field-runner-left">${player(0, 0, { runner: true, face: -1 })}</g>
    <g id="field-runner-right">${player(0, 0, { runner: true })}</g>
  </defs>
  ${infield}
  ${player(605, 147, { size: .71, face: -1, reach: .3 })}
  ${player(237, 217, { size: .8, reach: .5 })}
  ${player(709, 226, { size: .83, face: -1, reach: .45 })}
  ${player(480, 322, { face: -1, size: .94, reach: .6 })}
  ${player(479, 578, { size: .94, reach: .67, face: -1, catcher: true })}`

// A throw follows the horizontal line between its release and reception
// points. Gravity acts only on elevation, so the ground shadow stays true.
const progress = (t, start, end) => clamp((t - start) / (end - start))
function flight(start, end, p, peak) {
  return {
    x: mix(start[0], end[0], p),
    y: mix(start[1], end[1], p),
    height: mix(start[2], end[2], p) + 4 * peak * p * (1 - p),
  }
}

function liveBall(path, t, explained) {
  const here = path(t)
  const prev = path(Math.max(0, t - .04))
  return (explained ? trace(path, Math.max(0, t - .19), t, true) : '')
    + ball(here, t * 780, .77 + here.height / 630, prev)
}

// Accelerate from rest then carry the stride through the base. A runner
// stopping or reversing decelerates, keeping the planted foot on the bag.
function sprint(from, to, fraction, stop = false) {
  const p = stop ? ease(fraction) : fraction < .2 ? fraction * fraction / .36 : (fraction - .1) / .9
  const x = mix(from[0], to[0], p), y = mix(from[1], to[1], p)
  const size = .68 + y / 1250
  const distance = Math.hypot(x - from[0], y - from[1])
  const run = ease(fraction / .16) * (stop ? ease((1 - fraction) / .2) : 1)
  return player(x, y, {
    size, runner: true, run, face: Math.sign(to[0] - from[0]),
    phase: distance / 18,
  })
}

// Record events in the same order they occurred. This also leaves a readable
// account of the timing when the user has chosen reduced motion.
function sequence(t, events, explained, right = false) {
  return group(right ? 517 : 18, 335, events.filter(([when]) => t >= when)
    .sort(([a], [b]) => a - b)
    .map(([when, label], index) => group(0, 45 * index, `
      <rect width="293" height="41" rx="7" fill="#0e2034" opacity=".91"/>
      <circle cx="23" cy="20.5" r="14" fill="${explained ? '#ffe274' : '#e8eff3'}"/>
      <text x="23" y="28" text-anchor="middle" font-family="Arial, sans-serif" font-size="21" font-weight="700" fill="#102136">${index + 1}</text>
      <text x="47" y="29" fill="#ffffff" font-family="Arial, sans-serif" font-size="24" font-weight="700">${label}</text>
    `, .94 + .06 * ease((t - when) / .055))).join(''))
}

// Offset the camera towards left field to keep the catch and the runner
// visible together, including on a phone under the score display.
function retouch(id, t, explained) {
  const bobble = id === 'retouch-2', back = id === 'retouch-3'
  const leave = bobble ? .46 : .085
  const touch = .365, secure = bobble ? .62 : touch
  const release = secure + .095
  const appeal = release + .25
  const turning = back && t > .354
  const returned = .619
  const fielderX = 172 + 69 * ease(t / touch)
  const receive = ease(progress(t, release - .19, appeal - .04))
  const events = [[leave, 'Leaves third'], [touch, 'Fly touched'], [appeal, 'Appeal at third']]
  if (back) events.push([returned, 'Retouches third'])
  if (bobble) events.push([secure, 'Catch secured'])
  function path(p) {
    const glove = [257, 131, 59]
    if (p < touch) return flight([565, 380, 95], glove, p / touch, 74)
    if (p < secure) return flight(glove, glove, progress(p, touch, secure), 44)
    if (p < release) return flight(glove, [258, 131, 37], ease(progress(p, secure, release)), 0)
    return flight([258, 131, 37], [212, 291, 37], progress(p, release, appeal), 42)
  }
  const runner = back
    ? (turning ? sprint([282, 344], [223, 292], progress(t, .354, returned), true)
        : sprint([223, 292], [282, 344], progress(t, leave, .354), true))
    : sprint([223, 292], [473, 479], progress(t, leave, 1.11))
  return `
    ${player(fielderX, 131, { size: .77, run: .75 * (1 - ease(t / touch)), phase: t * 14,
      reach: ease(t / .31) - .7 * ease(progress(t, secure, release)) })}
    ${player(151 + 43 * receive, 291, { size: .84, reach: .3, phase: receive * 3, run: .6 * Math.sin(Math.PI * receive) })}
    ${runner}
    ${liveBall(path, t, explained)}
    ${explained && t >= touch && t < release ? halo(257, 63, 36, progress(t, touch, secure + .19)) : ''}
    ${explained && t >= leave ? halo(207, 292, 37, progress(t, leave, leave + .31)) : ''}
    ${sequence(t, events, explained, true)}
  `
}

function race(id, t, explained) {
  const scoring = id.startsWith('time')
  const steal = scoring && id !== 'time-3'
  const pivot = id === 'force-2', late = id === 'force-3'
  const homeFirst = id !== 'time-2'
  const plate = homeFirst ? .625 : .934
  const release = steal ? .245 : pivot ? .54 : late ? .65 : scoring ? .52 : .35
  const caught = release + (steal ? .365 : .217)
  const out = steal ? .769 : caught
  const transfer = ease(progress(t, .225, .462))
  const sweep = steal ? ease(progress(t, caught, out)) : 0
  const fieldX = 681 + (pivot ? 60 * transfer : 0)
  const fieldY = 247 + (pivot ? 45 * transfer : 0)
  const arrival = late ? .585 : pivot ? .932 : 1.55
  const events = scoring ? [[plate, 'Home touched'], [out, steal ? 'Tag at second' : 'Ball at second']]
    : [[caught, 'Ball at second']]
  if (pivot) events.push([.462, 'Out at first'])
  if (!pivot && !late && !scoring) events.unshift([.225, 'Grounder fielded'])
  if (pivot || late) events.push([arrival, 'Runner at second'])
  function path(p) {
    if (steal) {
      if (p < release) return flight([537, 541, 35], [537, 541, 63], ease(p / release), 0)
      if (p < caught) return flight([537, 541, 63], [529, 130, 48], progress(p, release, caught), 65)
      return flight([529, 130, 48], [548, 139, 22], ease(progress(p, caught, out)), 0)
    }
    const step = pivot ? ease(progress(p, .225, .462)) : 0
    if (p < .18) return flight([480, 480, 5], [619, 312, 0], p / .18, 10)
    if (p < .225) return flight([619, 312, 0], [661, 247, 19], progress(p, .18, .225), 4)
    if (p < release) return { x: 661 + 60 * step, y: 247 + 45 * step, height: 19 + 33 * ease(progress(p, .225, release)) }
    return flight([pivot ? 721 : 661, pivot ? 292 : 247, 52], [441, 93, 35], progress(p, release, caught), 30)
  }
  const fielding = ease(progress(t, .225, release))
  // Move the glove toward the runner on the steals. On a force it stays
  // on the far side of the bag, well away from the advancing runner.
  const receiver = steal
    ? player(511 + 17 * sweep, 130 + 9 * sweep, { size: .84, reach: .57 - .76 * sweep, grounder: sweep > .5 })
    : player(458, 93, { size: .78, reach: .32, face: -1 })
  return `
    ${receiver}
    ${steal
      ? player(557, 541, { size: .95, face: -1, catcher: true, reach: .14 + .6 * ease(t / release) })
      : player(fieldX, fieldY, { size: .87, face: -1, reach: -.22 + .89 * fielding, grounder: t < .31,
          run: pivot ? .45 * Math.sin(Math.PI * transfer) : 0, phase: transfer * 5 })}
    ${steal
      ? sprint([743, 292], [556, 152], progress(t, .01, out), true)
      : sprint([743, 292], [501, 94], progress(t, .01, arrival), true)}
    ${!steal ? sprint([493, 480], [746, 301], progress(t, .045, pivot ? 1.39 : 1.19)) : ''}
    ${scoring ? sprint([218, 293], [493, 481], progress(t, homeFirst ? .01 : .236, plate), true) : ''}
    ${liveBall(path, t, explained)}
    ${explained && t >= out ? halo(steal ? 548 : 462, steal ? 106 : 76, 44, progress(t, out, 1)) : ''}
    ${explained && pivot && t >= .462 ? halo(753, 292, 36, progress(t, .462, .86)) : ''}
    ${explained && scoring && t >= plate ? halo(480, 481, 34, progress(t, plate, 1)) : ''}
    ${sequence(t, events, explained)}
  `
}

const raceArt = playerDefs + `<defs>${materials}</defs>` + group(0, 34, infield)
const retouchArt = playerDefs + `<defs>${materials}</defs>` + group(125, 34, infield +
  player(607, 157, { size: .76, face: -1, reach: .33 })
  + player(692, 248, { size: .86, face: -1 })
  + player(483, 306, { size: .9, face: -1, reach: .3 }))
const forceArt = raceArt + group(0, 34,
  player(248, 213, { size: .83, reach: .3 })
  + player(385, 153, { size: .77, reach: .18 })
  + player(460, 320, { size: .91, reach: .23 }))

export function diamondBackdrop(id) {
  if (id.startsWith('fair-')) return baselineArt
  if (id.startsWith('fly-')) return popupArt
  return id.startsWith('retouch-') ? retouchArt : forceArt
}

export function diamond(id, t, explained) {
  if (id.startsWith('fair-')) return roller(id, t, explained)
  if (id.startsWith('fly-')) return popup(id, t, explained)
  return id.startsWith('retouch-')
    ? group(125, 34, retouch(id, t, explained))
    : group(0, 34, race(id, t, explained))
}
