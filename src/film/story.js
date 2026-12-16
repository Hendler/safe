import { pitches } from './pitches.js'
import { defense } from './defense.js'
import { infield } from './infield.js'
import { midBatting } from './mid-batting.js'
import { midRuns } from './mid-runs.js'
import { midDefense } from './mid-defense.js'
import { midPitches } from './mid-pitches.js'
import { motion } from './motion.js'
import { expand } from './timeline.js'

export function originals(id) {
  return pitches(id) ?? defense(id) ?? infield(id)
}

function between(id,index,shot,next) {
  return midBatting(id,index) ?? midRuns(id,index,shot,next) ??
    midDefense(id,index,shot,next) ?? midPitches(id,index,shot,next)
}

export function story(id) {
  const shots=originals(id)
  if(!shots) return
  for(const shot of shots) shot.motion=motion(id,shot)
  return expand(id,shots,between)
}
