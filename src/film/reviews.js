import {byId, lineup} from '../game.js'
import {story} from './story.js'
import {photoVersions} from './photo-versions.js'
import {routes} from '../academy/paths.js'
import {credit} from './credit.js'

export const reviewKey = 'safe.film.reviews.v1'
const statuses = ['pending', 'revise', 'ready']
const durationSeconds = 6
// Bump when the baseball's appearance changes independently of its track.
const ballRendererVersion = 2
// Increment for changes to board geometry, motion or styling.
const boardRendererVersion = 1
const seconds = at => Math.round(at * durationSeconds * 1000) / 1000

// Both sides of a cut have the same time but refer to distinct PNGs.
export function shotMetadata(id, index, sequence = story(id)) {
  const shot = sequence[index]
  const prefix = `${id}/${id}-${String(index + 1).padStart(2, '0')}`
  return {
    label: shot.caption || `Shot ${index + 1}`,
    startSeconds: seconds(shot.at),
    endSeconds: seconds(sequence[index + 1]?.at ?? 1),
    startFrame: prefix + '-a-start.png',
    endFrame: prefix + '-b-end.png',
  }
}

// The renderer bypasses the source photo and zoom for diagrams. Older
// signatures included those unused fields from the opening shot.
function diagramFields({board,at,caption,beats}) {
  return {board,at,caption,beats}
}
function previousDiagram(signature) {
  try {
    const parts=JSON.parse(signature)
    if(Array.isArray(parts) && parts[3]?.board) {
      parts[3]=diagramFields(parts[3])
      return JSON.stringify(parts)
    }
  } catch { /* Invalid saved signatures need review. */ }
}

// The original shots keep their v1 storage keys even as their positions in
// the exported sequence change. Each insert belongs to the preceding shot.
const catalog = new Map(lineup.map(id => {
  const sequence = story(id)
  return [id, sequence.map(({source, step, ...shot}, index) => {
    // Six-photo introductions keep the old slot at the start of each
    // caption and on the diagram. New poses get independent notes.
    const slot = sequence.length===7 && sequence.at(-1).board
      ? [0,'extra:0','0:1','extra:1','0:2','extra:2',1][index]
      : step ? `${source}:${step}` : source
    // Include the outgoing cut. A changed photo, ball track or duration
    // needs a fresh decision, while the note still belongs to this slot.
    // Ignore insignificant variation in floating-point math across browsers.
    if (shot.phase != null) shot.phase = Number(shot.phase.toFixed(7))
    const play = byId.get(id)
    const visual = shot.board
      ? [boardRendererVersion, ballRendererVersion, routes(play), play.title, play.beats]
      : photoVersions[shot.sheet]
    const signature = [id, slot, visual, shot.board?diagramFields(shot):shot, sequence[index + 1]?.at ?? 1]
    if (shot.ball) signature.push(ballRendererVersion)
    return {
      key: `${id}:${slot}`,
      board: shot.board,
      signature: JSON.stringify(signature),
      metadata: shotMetadata(id, index, sequence),
    }
  })]
}))

function lookup(id, index) {
  if (Number.isInteger(index)) return catalog.get(id)?.[index]
}

export function getReview(reviews, id, index) {
  const shot = lookup(id, index)
  const saved = shot && reviews?.[shot.key]
  const current = saved && (saved.signature === shot.signature ||
    (shot.board && previousDiagram(saved.signature) === shot.signature))
  return {
    status: current && statuses.includes(saved.status) ? saved.status : 'pending',
    note: typeof saved?.note === 'string' ? saved.note.slice(0, 2000) : '',
  }
}

export function updateReview(reviews, id, index, changes) {
  const shot = lookup(id, index)
  if (!shot) return
  const review = getReview(reviews, id, index)
  if (statuses.includes(changes.status)) review.status = changes.status
  if (typeof changes.note === 'string') review.note = changes.note.slice(0, 2000)
  if (review.status === 'pending' && !review.note) delete reviews[shot.key]
  else reviews[shot.key] = {...review, signature: shot.signature}
}

export function restoreReviews(raw) {
  let saved
  try { saved = JSON.parse(raw) } catch { return {} }
  const reviews = {}
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return reviews
  for (const [id, shots] of catalog) {
    shots.forEach(({key}, index) => {
      if (Object.hasOwn(saved, key)) updateReview(reviews, id, index, getReview(saved, id, index))
    })
  }
  return reviews
}

export function reviewSummary(reviews, id) {
  const counts = {total: 0, ready: 0, revise: 0, pending: 0}
  for (const play of id === undefined ? lineup : [id]) {
    catalog.get(play)?.forEach((_, index) => {
      counts.total++
      counts[getReview(reviews, play, index).status]++
    })
  }
  return counts
}

export function reviewReport(reviews) {
  const plays = lineup.map(id => {
    const {title, setup, cue} = byId.get(id)
    const shots = catalog.get(id).map(({metadata}, index) => ({
      index, ...metadata, ...getReview(reviews, id, index),
    }))
    return {id, title, setup, cue, durationSeconds,
      firstFrame: shots[0].startFrame, lastFrame: shots.at(-1).endFrame, shots}
  })
  return {credit, width: 768, height: 512, summary: reviewSummary(reviews), plays}
}
