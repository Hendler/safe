import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {byId, lineup} from '../src/game.js'
import {originals, story} from '../src/film/story.js'
import {ballAt, position} from '../src/film/motion.js'
import {drawBall} from '../src/film/baseball.js'
import {G, radius} from '../src/three/physics.js'

const photo = shot => [shot.sheet, shot.cell].join(':')
const near = (actual, expected, tolerance = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < tolerance, actual + ' vs ' + expected)

test('every original cut keeps its timing and gains two different in-between poses', () => {
  const original = {anchors:0, added:0}, academy = {anchors:0, added:0}
  for (const id of lineup) {
    const base = originals(id), shots = story(id)
    const counts = byId.get(id).beats ? academy : original
    if (counts === academy) assert.equal(base.length, ['check-2', 'illegal-2'].includes(id) ? 3 : 2, id)
    assert.equal(shots.length, 3 * base.length - 2, id)
    for (const [index, shot] of base.entries()) {
      const [a, b, c, d] = shots.slice(3 * index)
      counts.anchors++
      assert.equal(photo(a), photo(shot), id)
      assert.equal(a.at, shot.at)
      assert.equal(a.source, index)
      assert.equal(a.step, 0)
      if (index === base.length - 1) continue
      assert.ok(a.at < b.at && b.at < c.at && c.at < d.at, id)
      assert.deepEqual([b.step, c.step], [1, 2])
      assert.notEqual(photo(b), photo(c), id)
      for (const frame of [b, c]) {
        counts.added++
        assert.equal(frame.source, index)
        assert.notEqual(photo(frame), photo(a), id)
        assert.notEqual(photo(frame), photo(d), id)
        const [x, y, w, h] = frame.crop ?? [0, 0, 768, 512]
        assert.ok(x >= 0 && y >= 0 && x + w <= 768 && y + h <= 512 && w > 0, id)
        assert.equal(w * 2, h * 3)
      }
    }
  }
  assert.deepEqual(original, {anchors:200, added:292})
  assert.deepEqual(academy, {anchors:254, added:256})
})

test('same-camera inserts preserve the position, scale and spin of the continuous track', () => {
  let cuts = 0
  for (const id of lineup) {
    const sequence = story(id)
    for (const [i, shot] of sequence.entries()) {
      const next = sequence[i + 1]
      if (!shot.ball || shot.ball !== next?.ball) continue
      cuts++
      assert.deepEqual(ballAt(shot, 1), ballAt(next, 0), id)
    }
  }
  assert.ok(cuts > 100)
})

test('a pose change or a freeze preserves the seam angle at the same contact point', () => {
  let transitions = 0
  for (const id of lineup) {
    const sequence = story(id)
    for (const [i, frame] of sequence.entries()) {
      const next = sequence[i + 1]
      if (!frame.ball || !next?.ball || frame.ball === next.ball) continue
      const a = ballAt(frame, 1), b = ballAt(next, 0)
      if (a.x !== b.x || a.y !== b.y || a.r !== b.r) continue
      transitions++
      near(a.spin, b.spin)
    }
  }
  assert.ok(transitions > 40)
  for (const id of ['fair-1', 'fair-2']) {
    const shots = story(id)
    const stopped = ballAt(shots.at(-1), 1)
    assert.ok(stopped.spin > 0)
    near(stopped.spin, ballAt(shots.at(-2), 1).spin)
  }
})

test('3D flights reach authored contacts, stay above the floor and survive reverse seeking', () => {
  for (const id of lineup) for (const shot of story(id)) {
    if (!shot.ball) continue
    const [start, end] = shot.ballSpan ?? [0, 1]
    for (const span of shot.motion?.flights ?? []) {
      for (const time of span.slice(0, 2)) {
        if (time < start || time > end) continue
        const {x, y, r} = ballAt(shot, (time - start) / (end - start))
        const expected = position(shot.ball, time)
        ;[x, y, r].forEach((value, i) => near(value, expected[i]))
      }
    }
    const first = ballAt(shot, .57)
    for (let tick = 0; tick <= 60; tick++) {
      const {x, y, r, spin} = ballAt(shot, tick / 60)
      assert.ok([x, y, r, spin].every(Number.isFinite) && r > 4 && r < 48, id)
      if (shot.motion?.floor) assert.ok(y + r <= shot.motion.floor + .001, id)
    }
    assert.deepEqual(ballAt(shot, .57), first, id)
  }
})

test('a dropped ball accelerates into the dirt and rebounds, a held or stopped ball stays still', () => {
  const drop = story('drop-2').at(-1)
  const start = ballAt(drop, 0), mid = ballAt(drop, .41), hit = ballAt(drop, .82)
  const seconds = drop.motion.flights[0][2]
  const sag = ((start.y + hit.y) / 2 - mid.y) * radius / mid.r
  near(sag, G * seconds ** 2 / 8, .003)
  near(hit.clearance, 0)
  assert.ok(ballAt(drop, .93).clearance > 6)
  const caught = story('first-1').at(-1)
  assert.ok(ballAt(caught, 0).r > ballAt(caught, .22).r)
  assert.deepEqual(ballAt(caught, .44), ballAt(caught, 1))
  const stopped = story('plate-1').at(-1)
  assert.deepEqual(ballAt(stopped, .85), ballAt(stopped, 1))
})

test('the baseball has lit leather and turning stitches, with repeatable frame sampling', () => {
  const canvas = createCanvas(144, 144), ctx = canvas.getContext('2d')
  function snapshot(spin) {
    ctx.clearRect(0, 0, 144, 144)
    drawBall(ctx, {x:72, y:72, r:64, spin})
    return ctx.getImageData(0, 0, 144, 144).data
  }
  const image = snapshot(0)
  const value = (x, y) => image[(y * 144 + x) * 4 + 1]
  assert.ok(value(40, 40) > value(104, 104))
  let red = 0
  for (let i = 0; i < image.length; i += 4) {
    if (image[i] > image[i + 1] + 50 && image[i + 3] > 220) red++
  }
  assert.ok(red > 50)
  assert.ok(!Buffer.from(image).equals(Buffer.from(snapshot(1))))
  assert.deepEqual(image, snapshot(Math.PI * 2))
})
