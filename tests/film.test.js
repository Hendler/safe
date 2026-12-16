import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {createCanvas, loadImage} from '@napi-rs/canvas'
import {byId, lineup} from '../src/game.js'
import {story} from '../src/film/story.js'
import {sample, position, paint} from '../src/film/render.js'

const loadSheet = name => loadImage(fileURLToPath(new URL(`../src/film/${name}.webp`, import.meta.url)))

test('every lesson opens at zero, cuts on the exact boundary and holds the final shot', () => {
  assert.equal(new Set(lineup).size, 180)
  for (const id of lineup) {
    const shots = story(id)
    const {beats} = byId.get(id)
    if (beats) assert.deepEqual(shots.slice(0, 3).map(shot => shot.caption), beats, id)
    assert.equal(shots?.[0]?.at, 0, id)
    assert.equal(sample(shots, -.1).local, 0, id)
    for (const [index, shot] of shots.entries()) {
      const label = `${id} shot ${index + 1}`
      const next = shots[index + 1]?.at ?? 1
      assert.ok(shot.at < next && next <= 1, label)
      assert.deepEqual(sample(shots, shot.at), {index, shot, local:0}, label)
      const before = sample(shots, next - 1e-8)
      assert.equal(before.shot, shot, label)
      assert.ok(before.local > .999 && before.local < 1, label)
    }
    const end = {index:shots.length - 1, shot:shots.at(-1), local:1}
    assert.deepEqual(sample(shots, 1), end, id)
    assert.deepEqual(sample(shots, 1.1), end, id)
  }
})

test('ball tracks interpolate in local shot time and hold outside the keyed interval', () => {
  const keys = [[.2, 20, 50, 12], [.8, 80, 20, 8]]
  assert.deepEqual(position(keys, 0), [20, 50, 12])
  assert.deepEqual(position(keys, .5).map(Math.round), [50, 35, 10])
  assert.deepEqual(position(keys, 1), [80, 20, 8])
  for (const id of lineup) for (const {ball} of story(id)) {
    if (!ball) continue
    let last = -1
    for (const [t, x, y, r] of ball) {
      assert.ok(last < t && t >= 0 && t <= 1, id)
      assert.ok([x, y, r].every(Number.isFinite) && r > 0, id)
      assert.deepEqual(position(ball, t), [x, y, r], id)
      last = t
    }
    assert.deepEqual(position(ball, 1), ball.at(-1).slice(1), id)
  }
})

// Compare pixels within the same render run. No platform-specific snapshots.
function thumbnail() {
  const ctx = createCanvas(144, 96).getContext('2d')
  return (image, shot, local, explained = false, clean = false) => {
    ctx.clearRect(0, 0, 144, 96)
    paint(ctx, image, shot, local, explained, clean)
    return hash('sha256', ctx.getImageData(0, 0, 144, 96).data)
  }
}

test('every story renders distinct photos and a visible review annotation', async () => {
  const sheets = new Map()
  const decisions = new Set()
  const frame = thumbnail()
  for (const id of lineup) {
    const photos = new Set()
    let annotated = false
    for (const shot of story(id)) {
      const {sheet, cell, grid = 2} = shot
      if (!sheets.has(sheet)) sheets.set(sheet, await loadSheet(sheet))
      const image = sheets.get(sheet)
      assert.ok(image.width > 0 && image.width * 2 === image.height * 3, sheet)
      assert.ok(Number.isInteger(cell) && cell >= 0 && cell < grid * grid, id)
      // Changing the camera or moving the ball alone must not count as a new photo.
      photos.add(frame(image, {cell, grid, zoom:[1, 1]}, 0))
      if (shot.board) {
        const decision = frame(image, shot, 1)
        assert.notEqual(decision, frame(image, shot, 0), id)
        assert.notEqual(decision, frame(image, shot, 1, true), id)
        assert.equal(decision, frame(image, shot, 1, true, true), id)
        assert.ok(!decisions.has(decision), 'Duplicate decision frame in ' + id)
        decisions.add(decision)
        annotated = true
      } else if (shot.rings?.length && frame(image, shot, 1) !== frame(image, shot, 1, true)) annotated = true
    }
    assert.ok(photos.size >= 2, id)
    assert.ok(annotated, id)
  }
  assert.equal(decisions.size, 126)
})

test('the strike-zone photos distinguish a clipped corner, an outside miss and a low pitch', () => {
  for (const id of ['zone-1', 'zone-2', 'zone-3']) {
    const {zone:[left, top, width, height], ball} = story(id).at(-1)
    const [x, y, r] = position(ball, 1)
    const right = left + width
    if (id === 'zone-3') {
      assert.ok(left < x && x < right && y - r > top + height)
    } else {
      assert.ok(top < y && y < top + height && x > right)
      if (id === 'zone-1') assert.ok(x - r < right)
      else assert.ok(x - r > right)
    }
  }
})

test('throws at first freeze in the glove, short of it, or above the normal reach', () => {
  const [caught, late, high] = ['first-1', 'first-2', 'first-3'].map(id => story(id).at(-1))
  const [gx, gy, reach] = caught.rings[0]
  const [x, y, r] = position(caught.ball, 1)
  assert.ok(Math.hypot(gx - x, gy - y) + r < reach)
  const [shortX, , shortR] = position(late.ball, 1)
  assert.ok(shortX + shortR <= gx - reach)
  const [, highY, highR] = position(high.ball, 1)
  assert.ok(highY + highR < gy - reach)
})

test('the time plays reverse the home touch and third-out tag', () => {
  const finish = id => story(id).filter(shot=>shot.step===0).slice(-2).map(({sheet, cell}) => [sheet, cell])
  const home = ['bases', 2], tag = ['tag', 1]
  assert.deepEqual(finish('time-1'), [home, tag])
  assert.deepEqual(finish('time-2'), [tag, home])
})

test('the corner replay reveals the ring on contact and clean frames keep the ball without guides', async () => {
  const shot = story('zone-1').at(-1)
  const image = await loadSheet(shot.sheet)
  const frame = thumbnail()
  const contact = shot.rings[0][3]
  assert.ok(contact > 0)
  assert.equal(frame(image, shot, contact - .01), frame(image, shot, contact - .01, true))
  assert.notEqual(frame(image, shot, contact), frame(image, shot, contact, true))
  const clean = frame(image, shot, 1, true, true)
  assert.equal(clean, frame(image, {...shot, zone:undefined}, 1))
  assert.notEqual(clean, frame(image, shot, 1))
  assert.notEqual(clean, frame(image, {...shot, ball:undefined}, 1, true, true))
})

test('the checked swings and bunt attempts never show a bat hitting the pitch',async()=>{
  const {pitchPose}=await import('../src/academy/board.js')
  for(const topic of ['check','bunt']) for(let v=0;v<3;v++) for(let i=0;i<=150;i++) {
    const {x,y,r,handle:[a,b],tip:[c,d]}=pitchPose(topic,v,i/150)
    const dx=c-a,dy=d-b
    const u=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)))
    const gap=Math.hypot(x-a-u*dx,y-b-u*dy)-r-15.5
    assert.ok(gap>1,topic+' '+v+' at '+i+': '+gap)
  }
})
