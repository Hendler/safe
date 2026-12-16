// Export each side of each cut independently. Seeking through the player
// at a cut would yield the next shot and lose the outgoing image.
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createCanvas, loadImage} from '@napi-rs/canvas'
import {byId, lineup} from '../src/game.js'
import {story} from '../src/film/story.js'
import {shotMetadata} from '../src/film/reviews.js'
import {gallery} from './storyboard.js'
import {paint} from '../src/film/render.js'
import {credit, pngParts} from '../src/film/credit.js'

const output = 'test-results/frames'
const width = 768, height = 512, durationSeconds = 6
// Reuse one surface and finish each encode before painting the next image.
// One canvas per frame can overwhelm the native PNG encoder on a full export.
const canvas = createCanvas(width, height)
const ctx = canvas.getContext('2d')
const sheets = new Map()

function timeline(id) {
  const sequence = story(id)
  if (sequence?.[0]?.at !== 0) throw new Error(`Missing opening shot for ${id}`)
  return sequence.map((shot, index) => {
    const metadata = shotMetadata(id, index, sequence)
    const {startSeconds, endSeconds} = metadata
    if (!(startSeconds < endSeconds && endSeconds <= durationSeconds)) {
      throw new Error(`Invalid shot timing for ${id} at shot ${index + 1}`)
    }
    return {shot, metadata}
  })
}

async function exportPlay(id, sequence) {
  const {title, setup, cue} = byId.get(id)
  await mkdir(join(output, id), {recursive: true})
  const shots = []
  for (const {shot, metadata} of sequence) {
    if (!sheets.has(shot.sheet)) {
      const file = new URL(`../src/film/${shot.sheet}.webp`, import.meta.url)
      if (sheets.size >= 8) sheets.delete(sheets.keys().next().value)
      sheets.set(shot.sheet, await loadImage(await readFile(file)))
    }
    const image = sheets.get(shot.sheet)
    for (const [local, filename] of [metadata.startFrame, metadata.endFrame].entries()) {
      ctx.clearRect(0, 0, width, height)
      paint(ctx, image, shot, local, false, true)
      await writeFile(join(output, filename), Buffer.concat(pngParts(canvas.toBuffer('image/png'))))
    }
    shots.push(metadata)
  }
  return {id, title, setup, cue, durationSeconds,
    firstFrame: shots[0].startFrame, lastFrame: shots.at(-1).endFrame, shots}
}

async function main(args) {
  if (args.includes('--help')) {
    console.log('npm run export:frames [-- first-1 tag-2]\nOmit play IDs to export all plays to ' + output)
    return
  }
  const ids = args.length ? [...new Set(args)] : lineup
  const unknown = ids.filter(id => !byId.has(id))
  if (unknown.length) throw new Error('Unknown play ID ' + unknown.join(', '))

  const sequences = ids.map(timeline)
  const plays = []
  for (const [index, id] of ids.entries()) {
    plays.push(await exportPlay(id, sequences[index]))
    console.log(`[${index + 1}/${ids.length}] ${id}`)
  }
  const manifest = join(output, 'manifest.json')
  await writeFile(manifest, JSON.stringify({credit, width, height, plays}, null, 2) + '\n')
  const index = join(output, 'index.html')
  await writeFile(index, gallery(plays))
  console.log(`Wrote ${manifest} and ${index}`)
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
