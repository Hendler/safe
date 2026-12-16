import { backdrop, sideline } from './sideline.js'
import { diamondBackdrop, diamond } from './diamond.js'

const overhead = id => id.startsWith('fair') || id.startsWith('fly')
export const environment = id => overhead(id) ? diamondBackdrop(id) : backdrop(id)
export const scene = (id,t,explained=false) => overhead(id) ? diamond(id,t,explained) : sideline(id,t,explained)

export function situation(id) {
  const bases={'fly-1':2,'fly-2':1,'fly-3':3,'third-2':1,'third-3':1}
  const runners=id.startsWith('tag')?1:bases[id]??0
  const outs=['fly-3','third-3'].includes(id)?2:1
  return {runners,outs}
}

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
  const targets={first:[545,344,1.27],tag:[517,395,1.55],catch:[500,331,1.16],third:[461,337,1.12]}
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
