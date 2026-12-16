// Export each side of each cut independently. Seeking through the player
// at a cut would yield the next shot and lose the outgoing image.
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createCanvas, loadImage} from '@napi-rs/canvas'
import {byId, lineup} from '../src/game.js'
import {story} from '../src/film/story.js'
import {gallery} from './storyboard.js'
import {paint} from '../src/film/render.js'

const output = 'test-results/frames'
const width = 768, height = 512, durationSeconds = 6
const seconds = at => Math.round(at * durationSeconds * 1000) / 1000
const sheets = new Map()

function timeline(id) {
  const sequence = story(id)
  if (sequence?.[0]?.at !== 0) throw new Error(`Missing opening shot for ${id}`)
  return sequence.map((shot, index) => {
    const startSeconds = seconds(shot.at)
    const endSeconds = seconds(sequence[index + 1]?.at ?? 1)
    if (!(startSeconds < endSeconds && endSeconds <= durationSeconds)) {
      throw new Error(`Invalid shot timing for ${id} at shot ${index + 1}`)
    }
    return {shot, startSeconds, endSeconds}
  })
}

async function exportPlay(id, sequence) {
  const {title, setup, cue} = byId.get(id)
  await mkdir(join(output, id), {recursive: true})
  // Limit concurrent PNG encoding to one play at a time.
  const shots = await Promise.all(sequence.map(async ({shot, startSeconds, endSeconds}, index) => {
    if (!sheets.has(shot.sheet)) {
      const file = new URL(`../src/film/${shot.sheet}.webp`, import.meta.url)
      sheets.set(shot.sheet, readFile(file).then(data => loadImage(data)))
    }
    const image = await sheets.get(shot.sheet)
    const prefix = `${id}/${id}-${String(index + 1).padStart(2, '0')}`
    async function frame(local, suffix) {
      const filename = `${prefix}-${suffix}.png`
      const canvas = createCanvas(width, height)
      paint(canvas.getContext('2d'), image, shot, local, false, true)
      await writeFile(join(output, filename), await canvas.encode('png'))
      return filename
    }
    const [startFrame, endFrame] = await Promise.all([frame(0, 'a-start'), frame(1, 'b-end')])
    return {label: shot.caption || `Shot ${index + 1}`, startSeconds, endSeconds, startFrame, endFrame}
  }))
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
  await writeFile(manifest, JSON.stringify({width, height, plays}, null, 2) + '\n')
  const index = join(output, 'index.html')
  await writeFile(index, gallery(plays))
  console.log(`Wrote ${manifest} and ${index}`)
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
