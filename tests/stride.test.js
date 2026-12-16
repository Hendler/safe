import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {createCanvas, loadImage} from '@napi-rs/canvas'
import {story} from '../src/film/story.js'
import {paint} from '../src/film/render.js'
import {trackTime} from '../src/film/timeline.js'
import {ballAt} from '../src/film/motion.js'

const plays = ['first-1', 'first-2', 'first-3']

test('the lead foot advances through the last five poses on each play at first', async () => {
  const ctx = createCanvas(768, 512).getContext('2d')
  const sheets = new Map()
  for (const id of plays) {
    let previous = 0
    for (const shot of story(id).slice(-5)) {
      if (!sheets.has(shot.sheet)) {
        const url = new URL(`../src/film/${shot.sheet}.webp`, import.meta.url)
        sheets.set(shot.sheet, await loadImage(fileURLToPath(url)))
      }
      paint(ctx, sheets.get(shot.sheet), shot, 0)
      // Track the red sock above the cleat, excluding the trailing leg.
      const {data, width} = ctx.getImageData(210, 335, 150, 115)
      let count = 0, sum = 0
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2]
        if (r > 78 && r > 2.4*g && r > 1.9*b && g < 60 && b > .8*g) {
          count++
          sum += i/4 % width
        }
      }
      assert.ok(count > 100, id + ' lead sock is visible')
      const x = sum / count
      assert.ok(x >= previous - 2, id + ' foot moved backward at ' + shot.at)
      previous = x
    }
  }
})

// Include the camera transform. World coordinates alone can agree while
// the ball jumps on screen when a zoom changes its pivot.
function screen(shot, local) {
  const {x, y, r} = ballAt(shot, local)
  const [a, b, cx, cy] = shot.zoom
  const u = trackTime(shot.zoomSpan, local)
  const scale = a + (b - a) * u*u*(3 - 2*u)
  return [cx + scale*(x - cx), cy + scale*(y - cy), scale*r]
}

test('ball position, radius and velocity remain continuous from the wide angle to the catch', () => {
  for (const id of plays) {
    const shots = story(id).slice(-7)
    for (let i = 1; i < shots.length; i++) {
      const before = shots[i - 1], after = shots[i]
      const cut = screen(before, 1)
      assert.deepEqual(cut, screen(after, 0), id)
      // Compare equal one-millisecond steps either side of the cut.
      const left = screen(before, 1 - 1 / (6000 * (after.at - before.at)))
      const right = screen(after, 1 / (6000 * ((shots[i + 1]?.at ?? 1) - after.at)))
      for (let j = 0; j < 3; j++) {
        const difference = Math.abs((right[j] - cut[j]) - (cut[j] - left[j]))
        assert.ok(difference < .002, id + ' velocity discontinuity at ' + after.at)
      }
    }
  }
})
