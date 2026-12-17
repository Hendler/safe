import {byId} from '../game.js'
import {academyFrames,academyPair} from '../academy/photos.js'
import { pitches } from './pitches.js'
import { defense } from './defense.js'
import { infield } from './infield.js'
import { midBatting } from './mid-batting.js'
import { midRuns } from './mid-runs.js'
import { midDefense } from './mid-defense.js'
import { midPitches } from './mid-pitches.js'
import { motion, ballAt } from './motion.js'
import { expand } from './timeline.js'

export function originals(id) {
  if(byId.get(id)?.beats) return academyFrames(byId.get(id))
  return pitches(id) ?? defense(id) ?? infield(id)
}

function between(id,index,shot,next) {
  if(byId.get(id)?.beats) return academyPair(byId.get(id),index)
  return midBatting(id,index) ?? midRuns(id,index,shot,next) ??
    midDefense(id,index,shot,next) ?? midPitches(id,index,shot,next)
}

// Carry the seam orientation through a change of pose or a freeze frame.
// An unrelated camera angle starts a fresh track. Shared spans already
// include travel since the beginning of their parent shot.
function continueSpin(previous,shot) {
  if(!previous?.ball || !shot.ball) return
  if(previous.ball===shot.ball) {
    shot.phase=previous.phase
    return
  }
  const [,x,y,r]=previous.ball.at(-1)
  const first=shot.ball[0]
  if(first[1]===x && first[2]===y && first[3]===r) {
    shot.phase=ballAt(previous,1).spin
  }
}

// These immutable timelines serve the player, previews and export. Reuse
// the integrated flight paths when the user returns to a play.
const films=new Map()
export function story(id) {
  if(films.has(id)) return films.get(id)
  const shots=originals(id)
  if(!shots) return
  for(const shot of shots) shot.motion=motion(id,shot)
  const frames=expand(id,shots,between)
  frames.forEach((shot,i)=>continueSpin(frames[i-1],shot))
  films.set(id,frames)
  return frames
}
