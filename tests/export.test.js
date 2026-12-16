import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync, readFileSync, existsSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createCanvas, loadImage} from '@napi-rs/canvas'
import {story} from '../src/film/story.js'
import {paint} from '../src/film/render.js'
import {credit} from '../src/film/credit.js'

const cli = fileURLToPath(new URL('../scripts/export-frames.js', import.meta.url))

test('export keeps both clean images at each cut on a six-second timeline', async t => {
  const cwd = mkdtempSync(join(tmpdir(), 'safe-frames-'))
  t.after(() => rmSync(cwd, {recursive:true, force:true}))
  const output = join(cwd, 'test-results', 'frames')
  const run = (...ids) => execFileSync(process.execPath, [cli, ...ids], {cwd, stdio:'pipe'})

  assert.throws(() => run('zone-1', '../invalid'), /Unknown play ID/)
  assert.equal(existsSync(output), false)
  run('zone-1', 'check-3')

  const {credit: attribution, width, height, plays} = JSON.parse(readFileSync(join(output, 'manifest.json')))
  assert.equal(attribution, credit)
  assert.deepEqual([width, height], [768, 512])
  assert.deepEqual(plays.map(play => play.id), ['zone-1', 'check-3'])
  const gallery = readFileSync(join(output, 'index.html'), 'utf8')
  assert.ok(gallery.replace(/<[^>]+>/g, '').includes(credit))
  for (const play of plays) await verifyPlay(play, gallery, output, width, height)
})

async function verifyPlay({id, shots, firstFrame, lastFrame, durationSeconds}, gallery, output, width, height) {
  assert.equal(durationSeconds, 6)
  assert.equal(firstFrame, shots[0].startFrame)
  assert.equal(lastFrame, shots.at(-1).endFrame)
  assert.equal(shots[0].startSeconds, 0)
  assert.equal(shots.at(-1).endSeconds, 6)
  assert.equal(new Set(shots.flatMap(s => [s.startFrame, s.endFrame])).size, shots.length * 2)

  assert.ok(gallery.includes(`id="${id}"`))
  const sequence = story(id)
  assert.equal(shots.length, sequence.length)
  for (const [index, shot] of sequence.entries()) {
    const record = shots[index]
    assert.equal(record.startSeconds, Math.round(shot.at * 6000) / 1000)
    if (index) assert.equal(shots[index - 1].endSeconds, record.startSeconds)
    if (shot.caption) assert.equal(record.label, shot.caption)
    const image = await loadImage(fileURLToPath(new URL(`../src/film/${shot.sheet}.webp`, import.meta.url)))
    for (const [local, frame] of [record.startFrame, record.endFrame].entries()) {
      assert.ok(gallery.includes(`href="${frame}"`))
      const expected = createCanvas(width, height)
      paint(expected.getContext('2d'), image, shot, local, false, true)
      const png = readFileSync(join(output, frame))
      assert.ok(png.includes(credit), frame)
      const decoded = await loadImage(png)
      assert.deepEqual([decoded.width, decoded.height], [width, height])
      const saved = createCanvas(width, height)
      saved.getContext('2d').drawImage(decoded, 0, 0)
      assert.ok(saved.data().equals(expected.data()), frame)
    }
  }
}
