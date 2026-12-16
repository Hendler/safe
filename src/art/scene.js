import {boardSVG} from '../academy/board.js'
import { backdrop, sideline } from './sideline.js'
import { diamondBackdrop, diamond } from './diamond.js'
import { plateBackdrop, plate } from './plate.js'
import { chalkBackdrop, chalk } from './chalk.js'
import { byId } from '../game.js'

function renderer(id) {
  if (byId.get(id)?.beats) return [()=>'',boardSVG]
  if (/^(fair|fly|retouch|force|time)-/.test(id)) return [diamondBackdrop, diamond]
  if (/^(zone|hit|tip|drop|interference)-/.test(id)) return [plateBackdrop, plate]
  if (/^(plate|box|appeal)-/.test(id)) return [chalkBackdrop, chalk]
  return [backdrop, sideline]
}
export const environment = id => renderer(id)[0](id)
export const scene = (id,t,explained=false) => renderer(id)[1](id,t,explained)

export function situation(id,play=byId.get(id)) {
  const {occupied=[], outs=1}=play
  const runners=occupied.length
  const bases=occupied.map(n=>['','first','second','third'][n]).join(' and ')
  const label=runners===3?'Bases loaded':runners===2?'Runners on '+bases:runners?'Runner on '+bases:'Bases empty'
  return {runners,occupied,outs,label}
}

// Keep the ruling in sync across live replays and standalone lessons.
const cueTimes={
  first:.69, home:.78, 'home-1':.64, tag:.61, 'tag-2':.82, 'tag-3':.83,
  'catch-2':.68, 'catch-3':.86, retouch:.84, force:.8, time:.82,
  zone:.72, third:.71, hit:.67, plate:.85, box:.46, appeal:.82, tip:.76, drop:.92, 'drop-2':.83, interference:.77,
}
export const cueTime=id=>byId.get(id)?.beats?.length ? .8 : cueTimes[id]??cueTimes[id.split('-')[0]]??.58

// The runner at first and the throw have separate timelines. Freeze on the
// earlier event. Reserve a short hold at the end for other calls as well.
export function playTime(id,fraction) {
  const end=id.startsWith('first')?.703:1
  const progress=Math.min(1,fraction/.91)
  return end*progress*(1.32-.32*progress)
}

// Focus a teaching replay on the deciding contact. Overhead scenes handle
// their own cameras because the grounder can cross the entire frame.
export function camera(id,t) {
  const targets={first:[545,344,1.27],tag:[517,395,1.55],home:[520,387,1.46],catch:[500,331,1.16],third:[461,337,1.12]}
  const target=targets[id.split('-')[0]]
  if (!target) return '0 0 960 640'
  const [cx,cy,scale]=id==='catch-2'?[533,401,1.6]:target
  const f=Math.max(0,Math.min(1,(t-.23)/.45))
  const z=f*f*(3-2*f)
  const width=960/(1+z*(scale-1)), height=width*2/3
  return [480+(cx-480)*z-width/2,320+(cy-320)*z-height/2,width,height].join(' ')
}

export const svgAttrs='xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"'
export function drawing(id,t) {
  return `<svg class="field" aria-hidden="true" ${svgAttrs} viewBox="0 0 960 640">
    ${environment(id)}
    <g class="action">${scene(id,t)}</g></svg>`
}
