import { pitches } from './pitches.js'
import { defense } from './defense.js'
import { infield } from './infield.js'

export function story(id) {
  return pitches(id) ?? defense(id) ?? infield(id)
}
